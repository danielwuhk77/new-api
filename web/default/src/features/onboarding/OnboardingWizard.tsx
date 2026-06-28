import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, ChevronRight, Copy, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createApiKey, fetchTokenKey } from '@/features/keys/api'
import { getUserModelMatrix } from '@/features/model-matrix/api'

const STEPS = ['topup', 'create-key', 'choose-model', 'first-request'] as const
type Step = (typeof STEPS)[number]

function StepIndicator({
  current,
  total,
}: {
  current: number
  total: number
}) {
  return (
    <div className='flex items-center gap-1.5'>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-1.5 rounded-full transition-all',
            i < current
              ? 'w-4 bg-primary'
              : i === current
                ? 'w-6 bg-primary'
                : 'w-4 bg-muted'
          )}
        />
      ))}
    </div>
  )
}

function StepTopUp({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation()
  return (
    <div className='space-y-4'>
      <p className='text-sm text-muted-foreground'>
        {t(
          'Add credits to your account to start making API calls. You can top up from the Wallet page.'
        )}
      </p>
      <div className='flex gap-2'>
        <Button asChild variant='outline' className='flex-1'>
          <a href='/wallet'>{t('Go to Wallet')}</a>
        </Button>
        <Button onClick={onNext} className='flex-1'>
          {t('Already topped up')}
          <ChevronRight className='ml-1 h-4 w-4' />
        </Button>
      </div>
    </div>
  )
}

function StepCreateKey({ onNext }: { onNext: (key: string) => void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [createdKey, setCreatedKey] = useState('')

  async function handleCreate() {
    if (!name.trim()) return
    setIsCreating(true)
    try {
      const res = await createApiKey({
        name: name.trim(),
        remain_quota: 0,
        expired_time: -1,
        unlimited_quota: true,
        model_limits_enabled: false,
        model_limits: '',
        allow_ips: '',
        group: '',
        cross_group_retry: true,
      })
      if (res.success && res.data?.id) {
        const keyRes = await fetchTokenKey(res.data.id)
        const rawKey = keyRes.data ?? ''
        setCreatedKey(rawKey)
        onNext(rawKey)
      } else {
        toast.error(res.message || t('Failed to create key'))
      }
    } catch {
      toast.error(t('Failed to create key'))
    } finally {
      setIsCreating(false)
    }
  }

  if (createdKey) {
    return (
      <div className='space-y-3'>
        <div className='flex items-center gap-2 text-sm text-green-600'>
          <CheckCircle2 className='h-4 w-4' />
          {t('API key created!')}
        </div>
        <div className='flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2'>
          <code className='flex-1 truncate text-xs'>{createdKey}</code>
          <Button
            variant='ghost'
            size='icon'
            className='h-6 w-6'
            onClick={() => {
              navigator.clipboard.writeText(createdKey)
              toast.success(t('Copied'))
            }}
          >
            <Copy className='h-3.5 w-3.5' />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-3'>
      <p className='text-sm text-muted-foreground'>
        {t('Give your API key a name so you can identify it later.')}
      </p>
      <div className='space-y-1.5'>
        <Label htmlFor='onboarding-key-name'>{t('Key name')}</Label>
        <Input
          id='onboarding-key-name'
          placeholder={t('e.g. My first key')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
      </div>
      <Button onClick={handleCreate} disabled={!name.trim() || isCreating} className='w-full'>
        {isCreating ? t('Creating...') : t('Create key')}
      </Button>
    </div>
  )
}

function StepChooseModel({
  onNext,
}: {
  onNext: (model: string) => void
}) {
  const { t } = useTranslation()
  const { data } = useQuery({
    queryKey: ['user-model-matrix'],
    queryFn: getUserModelMatrix,
    staleTime: 60_000,
  })
  const [selected, setSelected] = useState('')
  const models = (data?.data ?? []).slice(0, 12)

  return (
    <div className='space-y-3'>
      <p className='text-sm text-muted-foreground'>
        {t('Pick a model to try in your first request.')}
      </p>
      <div className='grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto'>
        {models.map((m) => (
          <button
            key={m.model_name}
            onClick={() => setSelected(m.model_name)}
            className={cn(
              'truncate rounded-md border px-3 py-2 text-left text-xs transition-colors hover:bg-muted',
              selected === m.model_name && 'border-primary bg-primary/5 font-medium'
            )}
          >
            {m.model_name}
          </button>
        ))}
        {models.length === 0 && (
          <p className='col-span-2 text-center text-xs text-muted-foreground py-4'>
            {t('No models available')}
          </p>
        )}
      </div>
      <Button
        onClick={() => onNext(selected || 'gpt-4o')}
        className='w-full'
      >
        {selected ? t('Use {{model}}', { model: selected }) : t('Skip')}
        <ChevronRight className='ml-1 h-4 w-4' />
      </Button>
    </div>
  )
}

function StepFirstRequest({
  apiKey,
  model,
  onDone,
}: {
  apiKey: string
  model: string
  onDone: () => void
}) {
  const { t } = useTranslation()
  const snippet = `curl https://\${YOUR_DOMAIN}/v1/chat/completions \\
  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${model || 'gpt-4o'}",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`

  return (
    <div className='space-y-3'>
      <p className='text-sm text-muted-foreground'>
        {t("You're all set! Copy this snippet to make your first request.")}
      </p>
      <div className='relative rounded-md border bg-muted/50'>
        <pre className='overflow-x-auto p-3 text-xs leading-relaxed'>{snippet}</pre>
        <Button
          variant='ghost'
          size='icon'
          className='absolute right-2 top-2 h-6 w-6'
          onClick={() => {
            navigator.clipboard.writeText(snippet)
            toast.success(t('Copied'))
          }}
        >
          <Copy className='h-3.5 w-3.5' />
        </Button>
      </div>
      <Button onClick={onDone} className='w-full'>
        <CheckCircle2 className='mr-1.5 h-4 w-4' />
        {t('Get started')}
      </Button>
    </div>
  )
}

const STEP_TITLES: Record<Step, string> = {
  'topup': 'Step 1: Add credits',
  'create-key': 'Step 2: Create an API key',
  'choose-model': 'Step 3: Choose a model',
  'first-request': 'Step 4: Make your first request',
}

export function OnboardingWizard({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.auth.user)
  const [stepIndex, setStepIndex] = useState(0)
  const [createdKey, setCreatedKey] = useState('')
  const [chosenModel, setChosenModel] = useState('')

  const step = STEPS[stepIndex]

  function next() {
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onDismiss()}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <div className='flex items-start justify-between'>
            <div className='space-y-1'>
              <p className='text-xs text-muted-foreground'>
                {t('Welcome, {{name}}!', { name: user?.username ?? '' })}
              </p>
              <DialogTitle className='text-base'>
                {t(STEP_TITLES[step])}
              </DialogTitle>
            </div>
          </div>
          <StepIndicator current={stepIndex} total={STEPS.length} />
        </DialogHeader>

        <div className='pt-1'>
          {step === 'topup' && <StepTopUp onNext={next} />}
          {step === 'create-key' && (
            <StepCreateKey
              onNext={(key) => {
                setCreatedKey(key)
                next()
              }}
            />
          )}
          {step === 'choose-model' && (
            <StepChooseModel
              onNext={(model) => {
                setChosenModel(model)
                next()
              }}
            />
          )}
          {step === 'first-request' && (
            <StepFirstRequest
              apiKey={createdKey}
              model={chosenModel}
              onDone={onDismiss}
            />
          )}
        </div>

        <div className='flex justify-center pt-1'>
          <button
            onClick={onDismiss}
            className='text-xs text-muted-foreground underline-offset-2 hover:underline'
          >
            {t('Skip for now')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
