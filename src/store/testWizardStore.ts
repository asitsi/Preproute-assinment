import { create } from 'zustand'
import type { QuestionDraft, Test } from '@/types'

interface TestWizardState {
  currentTest: Test | null
  subjectName: string
  subjectId: string
  topicIds: string[]
  subTopicIds: string[]
  questionSlots: Array<QuestionDraft | null>
  activeQuestionIndex: number
  setTest: (test: Test) => void
  setMeta: (meta: {
    subjectName: string
    subjectId: string
    topicIds: string[]
    subTopicIds: string[]
  }) => void
  initSlots: (count: number, existing?: QuestionDraft[]) => void
  resizeSlots: (count: number) => void
  setQuestionSlot: (index: number, question: QuestionDraft | null) => void
  setActiveQuestionIndex: (index: number) => void
  getFilledQuestions: () => QuestionDraft[]
  reset: () => void
}

export const useTestWizardStore = create<TestWizardState>((set, get) => ({
  currentTest: null,
  subjectName: '',
  subjectId: '',
  topicIds: [],
  subTopicIds: [],
  questionSlots: [],
  activeQuestionIndex: 0,
  setTest: (test) => set({ currentTest: test }),
  setMeta: (meta) => set(meta),
  initSlots: (count, existing = []) => {
    const slots: Array<QuestionDraft | null> = Array.from(
      { length: count },
      () => null,
    )
    existing.forEach((q, i) => {
      if (i < count) slots[i] = q
    })
    set({ questionSlots: slots })
  },
  resizeSlots: (count) =>
    set((state) => {
      const slots = [...state.questionSlots]
      while (slots.length < count) slots.push(null)
      return { questionSlots: slots.slice(0, count) }
    }),
  setQuestionSlot: (index, question) =>
    set((state) => {
      const slots = [...state.questionSlots]
      while (slots.length <= index) slots.push(null)
      slots[index] = question
      return { questionSlots: slots }
    }),
  setActiveQuestionIndex: (index) => set({ activeQuestionIndex: index }),
  getFilledQuestions: () =>
    get().questionSlots.filter(
      (q): q is QuestionDraft => q !== null && q.question.trim() !== '',
    ),
  reset: () =>
    set({
      currentTest: null,
      subjectName: '',
      subjectId: '',
      topicIds: [],
      subTopicIds: [],
      questionSlots: [],
      activeQuestionIndex: 0,
    }),
}))
