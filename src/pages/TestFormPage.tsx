import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createTest,
  getSubjects,
  getSubTopicsByTopics,
  getTestById,
  getTopicsBySubject,
  updateTest,
} from '@/api'
import { useTestWizardStore } from '@/store/testWizardStore'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { TestTypeTabs } from '@/components/TestTypeTabs'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { DIFFICULTIES, getTestTypeLabel } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/apiError'
import {
  resolveSubjectId,
  resolveSubjectName,
  resolveSubTopicIds,
  resolveTopicIds,
} from '@/utils/resolveIds'
import type { Subject, SubTopic, TestType, Topic } from '@/types'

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
  total_time: z.number({ error: 'Required' }).min(1, 'Duration is required'),
  total_marks: z.number({ error: 'Required' }).min(1, 'Total marks is required'),
  total_questions: z
    .number({ error: 'Required' })
    .min(1, 'Number of questions is required'),
})

type TestFormValues = z.infer<typeof testSchema>

export function TestFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { setTest, setMeta, reset } = useTestWizardStore()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [pageLoading, setPageLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset: resetForm,
    formState: { errors },
  } = useForm<TestFormValues>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      type: 'chapterwise',
      difficulty: 'easy',
      correct_marks: 5,
      wrong_marks: -1,
      unattempt_marks: 0,
      total_time: 60,
      total_marks: 250,
      total_questions: 50,
      topic: '',
      sub_topic: '',
    },
  })

  const selectedSubject = watch('subject')
  const selectedTopic = watch('topic')
  const testType = watch('type')
  const difficulty = watch('difficulty')
  const testName = watch('name')

  useEffect(() => {
    if (submitError) setSubmitError(null)
  }, [testName, selectedSubject, submitError])

  useEffect(() => {
    getSubjects().then(setSubjects).catch(console.error)
    if (!isEdit) reset()
  }, [isEdit, reset])

  useEffect(() => {
    if (!selectedSubject) {
      setTopics([])
      setSubTopics([])
      return
    }
    const subjectId = resolveSubjectId(subjects, selectedSubject)
    getTopicsBySubject(subjectId)
      .then(setTopics)
      .catch(() => setTopics([]))
  }, [selectedSubject, subjects])

  useEffect(() => {
    if (!selectedTopic) {
      setSubTopics([])
      return
    }
    getSubTopicsByTopics([selectedTopic])
      .then(setSubTopics)
      .catch(() => setSubTopics([]))
  }, [selectedTopic])

  useEffect(() => {
    if (!isEdit || !id || subjects.length === 0) return
    setPageLoading(true)
    getTestById(id)
      .then(async (test) => {
        const subjectId = resolveSubjectId(subjects, test.subject)
        const topicList = await getTopicsBySubject(subjectId)
        setTopics(topicList)
        const topicIds = resolveTopicIds(topicList, test.topics)
        let subTopicList: SubTopic[] = []
        if (topicIds.length > 0) {
          subTopicList = await getSubTopicsByTopics(topicIds)
          setSubTopics(subTopicList)
        }
        const subTopicIds = resolveSubTopicIds(subTopicList, test.sub_topics)
        resetForm({
          name: test.name,
          type: test.type as TestType,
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
        setTest(test)
        setMeta({
          subjectName: test.subject,
          subjectId,
          topicIds,
          subTopicIds,
        })
      })
      .catch(() => alert('Failed to load test'))
      .finally(() => setPageLoading(false))
  }, [id, isEdit, subjects, resetForm, setTest, setMeta])

  const buildPayload = (values: TestFormValues, asDraft: boolean) => {
    const subjectId = resolveSubjectId(subjects, values.subject)
    return {
      name: values.name,
      type: values.type,
      subject: subjectId,
      topics: [values.topic],
      sub_topics: values.sub_topic ? [values.sub_topic] : [],
      correct_marks: values.correct_marks,
      wrong_marks: values.wrong_marks,
      unattempt_marks: values.unattempt_marks,
      difficulty: values.difficulty,
      total_time: values.total_time,
      total_marks: values.total_marks,
      total_questions: values.total_questions,
      ...(asDraft ? { status: 'draft' as const } : {}),
    }
  }

  const saveTest = async (values: TestFormValues, asDraft: boolean) => {
    setSubmitting(true)
    setSubmitError(null)
    const subjectName = resolveSubjectName(subjects, values.subject)
    const payload = buildPayload(values, asDraft)

    try {
      const test =
        isEdit && id ? await updateTest(id, payload) : await createTest(payload)
      setTest(test)
      setMeta({
        subjectName,
        subjectId: payload.subject,
        topicIds: payload.topics,
        subTopicIds: payload.sub_topics,
      })
      if (asDraft) {
        navigate('/dashboard')
      } else {
        navigate(`/tests/${test.id}/questions`)
      }
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Failed to save test. Please check your inputs.',
      )
      setSubmitError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (pageLoading) return <LoadingSpinner />

  const typeLabel = getTestTypeLabel(testType)

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Test Creation' },
          { label: isEdit ? 'Edit Test' : 'Create Test' },
          { label: typeLabel },
        ]}
      />

      <TestTypeTabs
        value={testType}
        onChange={(t) => setValue('type', t, { shouldValidate: true })}
      />

      <div className="rounded-xl border border-[#e8ecf1] bg-white p-6 sm:p-8">
        <form>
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
                      name="difficulty"
                      value={d.value}
                      checked={difficulty === d.value}
                      onChange={() =>
                        setValue('difficulty', d.value, { shouldValidate: true })
                      }
                      className="h-4 w-4 border-[#cbd5e0] text-[#4b8bf4] focus:ring-[#4b8bf4]"
                    />
                    {d.label}
                  </label>
                ))}
              </div>
              {errors.difficulty && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.difficulty.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              <span className="mb-3 block text-sm font-semibold text-[#4a5568]">
                Marking Scheme:
              </span>
              <div className="flex flex-wrap gap-4">
                <div className="min-w-[100px] flex-1">
                  <label className="mb-1.5 block text-xs font-medium text-[#64748b]">
                    Wrong Answer
                  </label>
                  <input
                    type="number"
                    className="h-10 w-full rounded-md border border-[#d1d5db] px-2 text-sm outline-none focus:border-[#4b8bf4] focus:ring-1 focus:ring-[#4b8bf4]"
                    {...register('wrong_marks', { valueAsNumber: true })}
                  />
                </div>
                <div className="min-w-[100px] flex-1">
                  <label className="mb-1.5 block text-xs font-medium text-[#64748b]">
                    Unattempted
                  </label>
                  <input
                    type="number"
                    className="h-10 w-full rounded-md border border-[#d1d5db] px-2 text-sm outline-none focus:border-[#4b8bf4] focus:ring-1 focus:ring-[#4b8bf4]"
                    {...register('unattempt_marks', { valueAsNumber: true })}
                  />
                </div>
                <div className="min-w-[100px] flex-1">
                  <label className="mb-1.5 block text-xs font-medium text-[#64748b]">
                    Correct Answer
                  </label>
                  <input
                    type="number"
                    className="h-10 w-full rounded-md border border-[#d1d5db] px-2 text-sm outline-none focus:border-[#4b8bf4] focus:ring-1 focus:ring-[#4b8bf4]"
                    {...register('correct_marks', { valueAsNumber: true })}
                  />
                </div>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:content-end">
              <Input
                label="No of Questions"
                type="number"
                placeholder="Ex:250 Marks"
                error={errors.total_questions?.message}
                required
                {...register('total_questions', { valueAsNumber: true })}
              />
              <Input
                label="Total Marks"
                type="number"
                placeholder="Ex:250 Marks"
                error={errors.total_marks?.message}
                required
                {...register('total_marks', { valueAsNumber: true })}
              />
            </div>
          </div>

          {submitError && (
            <div
              className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {submitError}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-[#e8ecf1] pt-6">
            <button
              type="button"
              className="mr-auto text-sm font-medium text-[#4b8bf4] hover:underline"
              onClick={handleSubmit((v: TestFormValues) => saveTest(v, true))}
              disabled={submitting}
            >
              Save as Draft
            </button>
            <Button
              type="button"
              variant="soft"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
            <Button
              type="button"
              loading={submitting}
              onClick={handleSubmit((v: TestFormValues) => saveTest(v, false))}
            >
              Next
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
