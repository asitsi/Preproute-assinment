export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatStatus(status: string | null): string {
  if (!status) return 'Draft'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function generateLocalId(): string {
  return `local-${crypto.randomUUID()}`
}

export const TEST_TYPES = [
  { value: 'chapterwise', label: 'Chapter Wise' },
  { value: 'pyq', label: 'PYQ' },
  { value: 'mock', label: 'Mock Test' },
] as const

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Difficult' },
] as const

export function getTestTypeLabel(type: string): string {
  return TEST_TYPES.find((t) => t.value === type)?.label ?? type
}

export const CORRECT_OPTIONS = [
  { value: 'option1', label: 'Option A' },
  { value: 'option2', label: 'Option B' },
  { value: 'option3', label: 'Option C' },
  { value: 'option4', label: 'Option D' },
] as const
