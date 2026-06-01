import { apiClient } from './client'
import type {
  ApiResponse,
  CreateTestPayload,
  Question,
  BulkQuestionPayload,
  Subject,
  SubTopic,
  Test,
  Topic,
  UpdateTestPayload,
  User,
} from '@/types'

export async function login(userId: string, password: string) {
  const { data } = await apiClient.post<
    ApiResponse<{ token: string; user: User }>
  >('/auth/login', { userId, password })
  return data
}

export async function getSubjects() {
  const { data } = await apiClient.get<ApiResponse<Subject[]>>('/subjects')
  return data.data
}

export async function getTopicsBySubject(subjectId: string) {
  const { data } = await apiClient.get<ApiResponse<Topic[]>>(
    `/topics/subject/${subjectId}`,
  )
  return data.data
}

export async function getSubTopicsByTopic(topicId: string) {
  const { data } = await apiClient.get<ApiResponse<SubTopic[]>>(
    `/sub-topics/topic/${topicId}`,
  )
  return data.data
}

export async function getSubTopicsByTopics(topicIds: string[]) {
  const { data } = await apiClient.post<ApiResponse<SubTopic[]>>(
    '/sub-topics/multi-topics',
    { topicIds },
  )
  return data.data
}

export async function getTests() {
  const { data } = await apiClient.get<ApiResponse<Test[]>>('/tests')
  return data.data
}

export async function getTestById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Test>>(`/tests/${id}`)
  return data.data
}

export async function createTest(payload: CreateTestPayload) {
  const { data } = await apiClient.post<ApiResponse<Test>>('/tests', payload)
  return data.data
}

export async function updateTest(id: string, payload: UpdateTestPayload) {
  const { data } = await apiClient.put<ApiResponse<Test>>(
    `/tests/${id}`,
    payload,
  )
  return data.data
}

export async function deleteTest(id: string) {
  const { data } = await apiClient.delete<ApiResponse<null>>(`/tests/${id}`)
  return data
}

export async function bulkCreateQuestions(questions: BulkQuestionPayload[]) {
  const { data } = await apiClient.post<ApiResponse<Question[]>>(
    '/questions/bulk',
    { questions },
  )
  return data.data
}

export async function fetchQuestionsBulk(questionIds: string[]) {
  const { data } = await apiClient.post<ApiResponse<Question[]>>(
    '/questions/fetchBulk',
    { question_ids: questionIds },
  )
  return data.data
}

export async function publishTest(id: string) {
  return updateTest(id, { status: 'live' })
}
