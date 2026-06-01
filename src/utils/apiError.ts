import { isAxiosError } from 'axios'

interface ApiErrorBody {
  message?: string
  errors?: Array<{ msg?: string; path?: string }>
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined
    if (data?.errors?.length) {
      const detail = data.errors
        .map((e) => e.msg)
        .filter(Boolean)
        .join(' ')
      if (detail) return detail
    }
    if (data?.message && data.message !== 'Validation failed') {
      return data.message
    }
    if (data?.errors?.length) {
      return data.errors.map((e) => e.msg).filter(Boolean).join(' ') || fallback
    }
    if (data?.message) return data.message
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}
