import { useCallback, useEffect, useState } from 'react'
import { useAuthStore } from '@/stores/auth-store'

function storageKey(userId: number) {
  return `dimatrix:onboarding:done:${userId}`
}

export function useOnboarding() {
  const user = useAuthStore((s) => s.auth.user)
  const [showWizard, setShowWizard] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    const done = localStorage.getItem(storageKey(user.id))
    if (!done) setShowWizard(true)
  }, [user?.id])

  const dismiss = useCallback(() => {
    if (!user?.id) return
    localStorage.setItem(storageKey(user.id), '1')
    setShowWizard(false)
  }, [user?.id])

  return { showWizard, dismiss }
}
