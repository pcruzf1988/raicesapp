'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export default function RecuperarPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle'
  )

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('sending')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/api/auth/callback?next=/productor`,
    })
    setStatus(error ? 'error' : 'sent')
  }

  if (status === 'sent') {
    return (
      <p className="text-center text-raices-cacao">
        Te mandamos un email para recuperar tu cuenta. Revisalo.
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-center font-heading text-2xl">Recuperar cuenta</h2>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        disabled={status === 'sending'}
        className="w-full"
      >
        {status === 'sending' ? 'Enviando…' : 'Enviar email de recuperación'}
      </Button>
      {status === 'error' && (
        <p className="text-sm text-raices-terracotta">
          No pudimos enviar el email. Revisá la dirección.
        </p>
      )}
    </form>
  )
}
