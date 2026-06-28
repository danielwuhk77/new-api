export type ModelMatrixEntry = {
  model_name: string
  channel_types: string[]
}

export type ModelMatrixResponse = {
  success: boolean
  message?: string
  data?: ModelMatrixEntry[]
}
