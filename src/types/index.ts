export interface ApiResponse<T> {
  status: 'success' | 'error'
  message: string
  data: T
}

export interface User {
  id: string
  userId: string
  name: string
  role: string
}

export interface Subject {
  id: string
  name: string
}

export interface Topic {
  id: string
  name: string
  subject_id: string
}

export interface SubTopic {
  id: string
  name: string
  topic_id: string
}

export type TestType = 'chapterwise' | 'mock' | 'pyq'
export type TestStatus = 'draft' | 'live'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type CorrectOption = 'option1' | 'option2' | 'option3' | 'option4'

export interface Test {
  id: string
  name: string
  type: TestType
  subject: string
  topics: string[]
  sub_topics: string[]
  questions: string[] | null
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: Difficulty
  total_marks: number
  total_time: number
  total_questions: number
  status: TestStatus | null
  created_at: string
  updated_at: string | null
}

export interface CreateTestPayload {
  name: string
  type: TestType
  subject: string
  topics: string[]
  sub_topics: string[]
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: Difficulty
  total_time: number
  total_marks: number
  total_questions: number
  status?: TestStatus | null
}

export interface UpdateTestPayload {
  name?: string
  type?: TestType
  subject?: string
  topics?: string[]
  sub_topics?: string[]
  correct_marks?: number
  wrong_marks?: number
  unattempt_marks?: number
  difficulty?: Difficulty
  total_time?: number
  total_marks?: number
  total_questions?: number
  questions?: string[]
  status?: TestStatus
}

export interface Question {
  id: string
  type: string
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  explanation: string | null
  difficulty: Difficulty | null
  media_url: string | null
  test_id: string
  subject: string | null
  topic: string | null
  sub_topic: string | null
}

export interface QuestionDraft {
  localId: string
  id?: string
  slotIndex?: number
  type: 'mcq'
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  explanation?: string
  difficulty?: Difficulty
  topic?: string
  sub_topic?: string
  media_url?: string
  subject: string
}

export interface BulkQuestionPayload {
  type: 'mcq'
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  explanation?: string
  difficulty?: Difficulty
  topic?: string
  sub_topic?: string
  media_url?: string
  test_id: string
  subject: string
}
