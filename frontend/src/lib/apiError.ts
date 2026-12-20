type ApiErrorBody = {
  message?: string
  errors?: string[]
}

type ApiErrorLike = {
  response?: {
    status?: number
    data?: ApiErrorBody
  }
}

function asApiError(err: unknown): ApiErrorLike | null {
  if (!err || typeof err !== 'object') return null
  return err as ApiErrorLike
}

export function getApiStatus(err: unknown): number | undefined {
  return asApiError(err)?.response?.status
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  const data = asApiError(err)?.response?.data
  if (data?.message) return data.message
  if (data?.errors?.length) return data.errors.join(' ')
  return fallback
}
