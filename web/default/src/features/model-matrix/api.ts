import { api } from '@/lib/api'
import type { ModelMatrixResponse } from './types'

export async function getUserModelMatrix(): Promise<ModelMatrixResponse> {
  const res = await api.get('/api/user/models/matrix')
  return res.data
}
