'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { authService } from '@/lib/services/auth.service'

export function GoogleButton({
  label = 'Continuar con Google',
}: {
  label?: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setLoading(true)
    setError(null)
    const result = await authService.signInWithGoogle()
    if (!result.ok) {
      setError(result.error)
      setLoading(false)
    }
    // On success the browser is redirected by Supabase; nothing to handle here.
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={handleClick}
        disabled={loading}
        className="w-full"
      >
        <span className="font-heading">G</span>
        {loading ? 'Conectando…' : label}
      </Button>
      {error && <p className="text-sm text-raices-terracotta">{error}</p>}
    </div>
  )
}
