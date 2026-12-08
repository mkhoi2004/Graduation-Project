import { getSession } from '@/lib/auth-session'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export interface AiKnowledgeItem {
  id: number
  category: string
  triggerKeywords: string
  patientQuery: string
  followUpQuestion?: string | null
  recommendedService?: string | null
  estimatedPrice?: string | null
  clinicalAdvice: string
  urgencyLevel?: string | null
  createdAt?: string
}

async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getSession()
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (session?.accessToken) {
    headers.set('Authorization', `${session.tokenType} ${session.accessToken}`)
  }

  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error((data as { message?: string }).message || 'Không thể thực hiện thao tác quản trị.')
  }
  return data as T
}

export const fetchAiKnowledge = () => adminRequest<AiKnowledgeItem[]>('/ai-assistant/knowledge')

export const createAiKnowledge = (payload: {
  category: string
  triggerKeywords: string
  patientQuery: string
  followUpQuestion?: string
  recommendedService?: string
  estimatedPrice?: string
  clinicalAdvice: string
  urgencyLevel?: 'Thường' | 'Ưu tiên'
}) =>
  adminRequest<AiKnowledgeItem>('/ai-assistant/knowledge', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const syncAiTraining = () =>
  adminRequest<{ message?: string; totalKnowledge?: number; totalServices?: number }>(
    '/ai-assistant/sync-training',
    { method: 'POST' },
  )
