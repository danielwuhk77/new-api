import { createFileRoute } from '@tanstack/react-router'
import { ModelMatrix } from '@/features/model-matrix'

export const Route = createFileRoute('/_authenticated/model-matrix/')({
  component: ModelMatrix,
})
