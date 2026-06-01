import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import {
  getSubjects,
  getSubTopicsByTopics,
  getTopicsBySubject,
  updateTest,
} from '@/api'
import { TestTypeTabs } from '@/components/TestTypeTabs'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { DIFFICULTIES } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/apiError'
import {
  resolveSubjectId,
  resolveSubjectName,
  resolveSubTopicIds,
  resolveTopicIds,
} from '@/utils/resolveIds'
import { useTestWizardStore } from '@/store/testWizardStore'
import type { Subject, SubTopic, Test, TestType, Topic } from '@/types'

const testSchema = z.object({
  name: z.string().min(1, 'Test name is required'),
  type: z.enum(['chapterwise', 'mock', 'pyq']),
  subject: z.string().min(1, 'Subject is required'),
  topic: z.string().min(1, 'Topic is required'),
  sub_topic: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  correct_marks: z.number({ error: 'Required' }),
  wrong_marks: z.number({ error: 'Required' }),
  unattempt_marks: z.number({ error: 'Required' }),
  total_time: z.number({ error: 'Required' }).min(1),
  total_marks: z.number({ error: 'Required' }).min(1),
  total_questions: z.number({ error: 'Required' }).min(1),
})

type TestFormValues = z.infer<typeof testSchema>

interface EditTestModalProps {
  test: Test
  open: boolean
  onClose: () => void
  onSaved: (test: Test) => void
}

export function EditTestModal({
  test,
  open,
  onClose,
  onSaved,
}: EditTestModalProps) {
  const { setTest, setMeta } = useTestWizardStore()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TestFormValues>({
    resolver: zodResolver(testSchema),
  })

  const selectedSubject = watch('subject')
  const selectedTopic = watch('topic')
  const testType = watch('type')
  const difficulty = watch('difficulty')

  useEffect(() => {
    if (!open) return
    getSubjects()
      .then(async (subs) => {
        setSubjects(subs)
        const subjectId = resolveSubjectId(subs, test.subject)
        const topicList = await getTopicsBySubject(subjectId)
        setTopics(topicList)
        const topicIds = resolveTopicIds(topicList, test.topics)
        let subTopicList: SubTopic[] = []
        if (topicIds.length > 0) {
          subTopicList = await getSubTopicsByTopics(topicIds)
          setSubTopics(subTopicList)
        }
        const subTopicIds = resolveSubTopicIds(subTopicList, test.sub_topics)
        reset({
          name: test.name,
          type: test.type,
          subject: subjectId,
          topic: topicIds[0] ?? '',
          sub_topic: subTopicIds[0] ?? '',
          difficulty: test.difficulty,
          correct_marks: test.correct_marks,
          wrong_marks: test.wrong_marks,
          unattempt_marks: test.unattempt_marks,
          total_time: test.total_time,
          total_marks: test.total_marks,
          total_questions: test.total_questions,
        })
      })
      .catch(console.error)
  }, [open, test, reset])

  useEffect(() => {
    if (!selectedSubject || !open) return
    getTopicsBySubject(selectedSubject)
      .then(setTopics)
      .catch(() => setTopics([]))
  }, [selectedSubject, open])

  useEffect(() => {
    if (!selectedTopic || !open) return
    getSubTopicsByTopics([selectedTopic])
      .then(setSubTopics)
      .catch(() => setSubTopics([]))
  }, [selectedTopic, open])

  const onSubmit = async (values: TestFormValues) => {
    setSaving(true)
    setSaveError(null)
    try {
      const payload = {
        name: values.name,
        type: values.type as TestType,
        subject: values.subject,
        topics: [values.topic],
        sub_topics: values.sub_topic ? [values.sub_topic] : [],
        correct_marks: values.correct_marks,
        wrong_marks: values.wrong_marks,
        unattempt_marks: values.unattempt_marks,
        difficulty: values.difficulty,
        total_time: values.total_time,
        total_marks: values.total_marks,
        total_questions: values.total_questions,
      }
      const updated = await updateTest(test.id, payload)
      const subjectName = resolveSubjectName(subjects, values.subject)
      setTest(updated)
      setMeta({
        subjectName,
        subjectId: values.subject,
        topicIds: payload.topics,
        subTopicIds: payload.sub_topics,
      })
      onSaved(updated)
      onClose()
    } catch (err) {
      setSaveError(getApiErrorMessage(err, 'Failed to update test.'))
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl"
        role="dialog"
        aria-modal
        aria-labelledby="edit-test-title"
      >
        <div className="flex items-center justify-between border-b border-[#e8ecf1] px-6 py-4">
          <h2 id="edit-test-title" className="text-lg font-semibold text-[#1e293b]">
            Edit Test creation
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#94a3b8] hover:bg-[#f8fafc]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <TestTypeTabs
            value={testType}
            onChange={(t) => setValue('type', t, { shouldValidate: true })}
          />

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <Select
                label="Subject"
                placeholder="Choose from Drop-down"
                options={subjects.map((s) => ({ value: s.id, label: s.name }))}
                error={errors.subject?.message}
                required
                {...register('subject', {
                  onChange: () => {
                    setValue('topic', '')
                    setValue('sub_topic', '')
                  },
                })}
              />
              <Input
                label="Name of Test"
                placeholder="Enter name of Test"
                error={errors.name?.message}
                required
                {...register('name')}
              />
              <Select
                label="Topic"
                placeholder="Choose from Drop-down"
                options={topics.map((t) => ({ value: t.id, label: t.name }))}
                error={errors.topic?.message}
                required
                disabled={!selectedSubject}
                {...register('topic', {
                  onChange: () => setValue('sub_topic', ''),
                })}
              />
              <Select
                label="Sub Topic"
                placeholder="Choose from Drop-down"
                options={subTopics.map((s) => ({ value: s.id, label: s.name }))}
                disabled={!selectedTopic}
                {...register('sub_topic')}
              />
              <Input
                label="Duration (Minutes)"
                type="number"
                placeholder="Enter the time"
                error={errors.total_time?.message}
                required
                {...register('total_time', { valueAsNumber: true })}
              />
              <div>
                <span className="mb-3 block text-sm font-semibold text-[#4a5568]">
                  Test Difficulty Level
                </span>
                <div className="flex flex-wrap gap-6 pt-1">
                  {DIFFICULTIES.map((d) => (
                    <label
                      key={d.value}
                      className="flex cursor-pointer items-center gap-2 text-sm text-[#4a5568]"
                    >
                      <input
                        type="radio"
                        name="modal-difficulty"
                        value={d.value}
                        checked={difficulty === d.value}
                        onChange={() =>
                          setValue('difficulty', d.value, { shouldValidate: true })
                        }
                        className="h-4 w-4 text-[#4b8bf4]"
                      />
                      {d.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <span className="mb-3 block text-sm font-semibold text-[#4a5568]">
                Marking Scheme:
              </span>
              <div className="grid gap-4 sm:grid-cols-5">
                <Input
                  label="Wrong Answer"
                  type="number"
                  {...register('wrong_marks', { valueAsNumber: true })}
                />
                <Input
                  label="Unattempted"
                  type="number"
                  {...register('unattempt_marks', { valueAsNumber: true })}
                />
                <Input
                  label="Correct Answer"
                  type="number"
                  {...register('correct_marks', { valueAsNumber: true })}
                />
                <Input
                  label="No of Questions"
                  type="number"
                  placeholder="Ex: 50"
                  {...register('total_questions', { valueAsNumber: true })}
                />
                <Input
                  label="Total Marks"
                  type="number"
                  placeholder="Ex: 250"
                  {...register('total_marks', { valueAsNumber: true })}
                />
              </div>
            </div>

            {saveError && (
              <p className="mt-6 text-sm text-red-600" role="alert">
                {saveError}
              </p>
            )}

            <div className="mt-8 flex justify-end gap-3">
              <Button type="button" variant="soft" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
