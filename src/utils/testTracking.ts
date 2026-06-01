import type { Test } from '@/types'

export type TrackingFilter = 'all' | 'live' | 'draft' | 'in_progress'

export function getQuestionCount(test: Test): number {
  return test.questions?.length ?? 0
}

export function getProgressPercent(test: Test): number {
  if (!test.total_questions) return 0
  return Math.min(
    100,
    Math.round((getQuestionCount(test) / test.total_questions) * 100),
  )
}

export function isInProgress(test: Test): boolean {
  const status = test.status ?? 'draft'
  if (status === 'live') return false
  const count = getQuestionCount(test)
  return count > 0 && count < test.total_questions
}

export function matchesTrackingFilter(
  test: Test,
  filter: TrackingFilter,
): boolean {
  const status = test.status ?? 'draft'
  switch (filter) {
    case 'live':
      return status === 'live'
    case 'draft':
      return status !== 'live' && !isInProgress(test)
    case 'in_progress':
      return isInProgress(test)
    default:
      return true
  }
}
