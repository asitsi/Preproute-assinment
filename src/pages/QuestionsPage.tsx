import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  bulkCreateQuestions,
  fetchQuestionsBulk,
  getSubjects,
  getSubTopicsByTopics,
  getTestById,
  getTopicsBySubject,
  updateTest,
} from '@/api'
import { resolveSubjectId, resolveSubjectName } from '@/utils/resolveIds'
import { useTestWizardStore } from '@/store/testWizardStore'
import { CreationBreadcrumbs } from '@/components/test-creation/CreationBreadcrumbs'
import { TestSummaryCard } from '@/components/test-creation/TestSummaryCard'
import { EditTestModal } from '@/components/test-creation/EditTestModal'
import { RichTextToolbar } from '@/components/test-creation/RichTextToolbar'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { DIFFICULTIES, generateLocalId } from '@/utils/format'
import type { CorrectOption, QuestionDraft, SubTopic, Topic } from '@/types'

const questionSchema = z.object({
  question: z.string().min(1, 'Question text is required'),
  option1: z.string().min(1, 'Required'),
  option2: z.string().min(1, 'Required'),
  option3: z.string().min(1, 'Required'),
  option4: z.string().min(1, 'Required'),
  correct_option: z.enum(['option1', 'option2', 'option3', 'option4']),
  explanation: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  topic: z.string().optional(),
  sub_topic: z.string().optional(),
})

type QuestionFormValues = z.infer<typeof questionSchema>

const emptyDefaults: QuestionFormValues = {
  question: '',
  option1: '',
  option2: '',
  option3: '',
  option4: '',
  correct_option: 'option1',
  explanation: '',
  difficulty: 'easy',
  topic: '',
  sub_topic: '',
}

export function QuestionsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    currentTest,
    subjectName,
    subjectId,
    questionSlots,
    activeQuestionIndex,
    setTest,
    setMeta,
    initSlots,
    resizeSlots,
    setQuestionSlot,
    setActiveQuestionIndex,
    getFilledQuestions,
  } = useTestWizardStore()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: emptyDefaults,
  })

  const correctOption = watch('correct_option')
  const total = currentTest?.total_questions ?? 50

  useEffect(() => {
    if (!id) return
    const load = async () => {
      setLoading(true)
      try {
        const test =
          currentTest?.id === id ? currentTest : await getTestById(id)
        setTest(test)

        let resolvedSubjectId = subjectId
        let resolvedSubjectName = subjectName
        if (!resolvedSubjectId) {
          const subjects = await getSubjects()
          resolvedSubjectId = resolveSubjectId(subjects, test.subject)
          resolvedSubjectName = resolveSubjectName(subjects, test.subject)
          setMeta({
            subjectId: resolvedSubjectId,
            subjectName: resolvedSubjectName,
            topicIds: [],
            subTopicIds: [],
          })
        }

        if (resolvedSubjectId) {
          const topicList = await getTopicsBySubject(resolvedSubjectId)
          setTopics(topicList)
          if (topicList.length > 0) {
            const st = await getSubTopicsByTopics(topicList.map((t) => t.id))
            setSubTopics(st)
          }
        }

        let drafts: QuestionDraft[] = []
        if (test.questions && test.questions.length > 0) {
          const existing = await fetchQuestionsBulk(test.questions)
          drafts = existing.map((q, i) => ({
            localId: q.id,
            id: q.id,
            type: 'mcq' as const,
            question: q.question,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            correct_option: q.correct_option,
            explanation: q.explanation ?? undefined,
            difficulty: q.difficulty ?? undefined,
            topic: q.topic ?? undefined,
            sub_topic: q.sub_topic ?? undefined,
            subject: q.subject ?? resolvedSubjectName,
            slotIndex: i,
          }))
        }

        if (questionSlots.length !== test.total_questions) {
          initSlots(test.total_questions, drafts)
        }
      } catch {
        alert('Failed to load test')
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [
    id,
    currentTest,
    subjectId,
    subjectName,
    setTest,
    setMeta,
    initSlots,
    questionSlots.length,
    navigate,
  ])

  useEffect(() => {
    const slot = questionSlots[activeQuestionIndex]
    if (slot) {
      reset({
        question: slot.question,
        option1: slot.option1,
        option2: slot.option2,
        option3: slot.option3,
        option4: slot.option4,
        correct_option: slot.correct_option,
        explanation: slot.explanation ?? '',
        difficulty: slot.difficulty ?? 'easy',
        topic: slot.topic ?? '',
        sub_topic: slot.sub_topic ?? '',
      })
    } else {
      reset(emptyDefaults)
    }
  }, [activeQuestionIndex, questionSlots, reset])

  const saveCurrentSlot = (values: QuestionFormValues) => {
    const existing = questionSlots[activeQuestionIndex]
    const draft: QuestionDraft = {
      localId: existing?.localId ?? generateLocalId(),
      id: existing?.id,
      type: 'mcq',
      question: values.question,
      option1: values.option1,
      option2: values.option2,
      option3: values.option3,
      option4: values.option4,
      correct_option: values.correct_option as CorrectOption,
      explanation: values.explanation,
      difficulty: values.difficulty,
      topic: values.topic || undefined,
      sub_topic: values.sub_topic || undefined,
      subject: subjectName || currentTest?.subject || '',
    }
    setQuestionSlot(activeQuestionIndex, draft)
    return draft
  }

  const onSaveSlot = handleSubmit((values) => {
    saveCurrentSlot(values)
  })

  const saveCurrentIfFilled = async () => {
    await handleSubmit((values) => {
      if (values.question.trim()) saveCurrentSlot(values)
    })()
  }

  const goToQuestion = async (nextIndex: number) => {
    await saveCurrentIfFilled()
    setActiveQuestionIndex(nextIndex)
  }

  const handleAddMcq = async () => {
    await saveCurrentIfFilled()
    const nextIndex = activeQuestionIndex + 1
    if (nextIndex < total) {
      setActiveQuestionIndex(nextIndex)
      return
    }
    if (!id || !currentTest) return
    const newTotal = total + 1
    try {
      const updated = await updateTest(id, {
        total_questions: newTotal,
        total_marks: (currentTest.correct_marks ?? 5) * newTotal,
      })
      setTest(updated)
      resizeSlots(newTotal)
      setActiveQuestionIndex(nextIndex)
    } catch {
      alert('Could not add another question slot. Try editing the test settings.')
    }
  }

  const clearCurrent = () => {
    setQuestionSlot(activeQuestionIndex, null)
    reset(emptyDefaults)
  }

  const handleNext = async () => {
    if (!id || !currentTest) return
    const values = await new Promise<QuestionFormValues | null>((resolve) => {
      handleSubmit(
        (v) => resolve(v),
        () => resolve(null),
      )()
    })
    if (!values) return

    saveCurrentSlot(values)
    const filled = getFilledQuestions()
    if (filled.length === 0) {
      alert('Please add at least one question.')
      return
    }

    setSaving(true)
    try {
      const newQuestions = filled.filter((q) => !q.id)
      let allIds = filled.filter((q) => q.id).map((q) => q.id!)

      if (newQuestions.length > 0) {
        const created = await bulkCreateQuestions(
          newQuestions.map((q) => ({
            type: 'mcq',
            question: q.question,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            correct_option: q.correct_option,
            explanation: q.explanation,
            difficulty: q.difficulty,
            topic: q.topic,
            sub_topic: q.sub_topic,
            test_id: id,
            subject: q.subject,
          })),
        )
        allIds = [...allIds, ...created.map((c) => c.id)]
      }

      const totalMarks = (currentTest.correct_marks ?? 5) * allIds.length
      await updateTest(id, {
        questions: allIds,
        total_questions: allIds.length,
        total_marks: totalMarks,
      })
      navigate(`/tests/${id}/preview`)
    } catch {
      alert('Failed to save questions.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !currentTest) return <LoadingSpinner />

  const optionKeys = ['option1', 'option2', 'option3', 'option4'] as const

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <CreationBreadcrumbs
        test={currentTest}
        action={
          <Button size="sm" onClick={() => navigate(`/tests/${id}/preview`)}>
            Publish
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        <TestSummaryCard test={currentTest} onEdit={() => setEditOpen(true)} />

        <div className="mt-6 rounded-lg border border-[#e8ecf1] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ecf1] px-5 py-4">
            <h2 className="text-lg font-semibold text-[#1e293b]">
              Question {activeQuestionIndex + 1}/{total}
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddMcq}
                className="flex items-center gap-1 rounded-lg border border-[#4b8bf4] px-3 py-1.5 text-sm font-medium text-[#4b8bf4] hover:bg-[#ebf3ff]"
              >
                <Plus size={14} />
                MCQ
              </button>
              <button
                type="button"
                className="rounded-lg border border-[#e8ecf1] px-3 py-1.5 text-sm text-[#64748b]"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={clearCurrent}
                className="flex items-center gap-1 text-sm text-red-500 hover:underline"
              >
                <Trash2 size={14} />
                Delete All Edits
              </button>
            </div>
          </div>

          <form onSubmit={onSaveSlot} className="p-5">
            <div className="rounded-lg border border-[#e8ecf1]">
              <RichTextToolbar />
              <textarea
                placeholder="Type here"
                className="min-h-[120px] w-full resize-y border-0 px-4 py-3 text-sm outline-none"
                {...register('question')}
              />
              {errors.question && (
                <p className="px-4 pb-2 text-xs text-red-500">
                  {errors.question.message}
                </p>
              )}
            </div>

            <p className="mt-6 mb-3 text-sm font-semibold text-[#334155]">
              Type the options below.
            </p>
            <div className="space-y-3">
              {optionKeys.map((key) => (
                <div key={key} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="correct_option"
                    value={key}
                    checked={correctOption === key}
                    onChange={() => setValue('correct_option', key)}
                    className="h-4 w-4 shrink-0 text-[#4b8bf4]"
                  />
                  <input
                    placeholder="Type Option here"
                    className="h-10 flex-1 rounded-lg border border-[#e8ecf1] px-3 text-sm outline-none focus:border-[#4b8bf4]"
                    {...register(key)}
                  />
                  <button
                    type="button"
                    onClick={() => setValue(key, '')}
                    className="text-[#94a3b8] hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-6 mb-3 text-sm font-semibold text-[#334155]">
              Add Solution
            </p>
            <div className="rounded-lg border border-[#e8ecf1]">
              <textarea
                placeholder="Type here"
                className="min-h-[80px] w-full resize-y border-0 px-4 py-3 text-sm outline-none"
                {...register('explanation')}
              />
            </div>

            <div className="mt-6 flex justify-center gap-4">
              <button
                type="button"
                disabled={activeQuestionIndex === 0}
                onClick={() => goToQuestion(activeQuestionIndex - 1)}
                className="rounded-full border border-[#e8ecf1] p-2 disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                disabled={activeQuestionIndex >= total - 1}
                onClick={() => goToQuestion(activeQuestionIndex + 1)}
                className="rounded-full border border-[#e8ecf1] p-2 disabled:opacity-40"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="mt-8">
              <p className="mb-4 text-sm font-semibold text-[#334155]">
                Question settings
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Level of Difficulty"
                  placeholder="Select from Drop-down"
                  options={DIFFICULTIES.map((d) => ({
                    value: d.value,
                    label: d.label,
                  }))}
                  {...register('difficulty')}
                />
                <Select
                  label="Topic"
                  placeholder="Select from Drop-down"
                  options={topics.map((t) => ({
                    value: t.name,
                    label: t.name,
                  }))}
                  {...register('topic')}
                />
                <Select
                  label="Sub-topic"
                  placeholder="Select from Drop-down"
                  options={subTopics.map((s) => ({
                    value: s.name,
                    label: s.name,
                  }))}
                  {...register('sub_topic')}
                />
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-[#e8ecf1] bg-white px-6 py-4">
        <Button
          variant="outline"
          className="border-red-200 text-red-500 hover:bg-red-50"
          onClick={() => navigate('/dashboard')}
        >
          Exit Test Creation
        </Button>
        <Button loading={saving} onClick={handleNext}>
          Next
        </Button>
      </div>

      <EditTestModal
        test={currentTest}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={(t) => {
          setTest(t)
          resizeSlots(t.total_questions)
        }}
      />
    </div>
  )
}
