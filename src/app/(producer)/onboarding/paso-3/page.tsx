'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  onboardingStep3Schema,
  type OnboardingStep3,
} from '@/lib/validators/profile.schemas'

// The form only edits `bio`; badge_ids is managed separately in local state.
const bioSchema = onboardingStep3Schema.pick({ bio: true })
type BioForm = z.infer<typeof bioSchema>
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { profileService } from '@/lib/services/profile.service'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

type Badge = { id: string; name: string; description: string; color: string }

export default function Paso3Page() {
  const router = useRouter()
  const { step1, step2, setStep3, reset } = useOnboardingStore()
  const [badges, setBadges] = useState<Badge[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BioForm>({
    resolver: zodResolver(bioSchema),
  })

  useEffect(() => {
    // Don't bounce to paso-1 while finalizing: completeOnboarding calls reset(),
    // which clears step1/step2 and would otherwise re-trigger this guard.
    if (submitting) return
    if (!step1 || !step2) {
      router.replace('/onboarding/paso-1')
      return
    }
    const supabase = createClient()
    // Only self-claimable badges are offered here. Verification-required badges
    // (Agroecológico, Sin agroquímicos) are granted by an admin workflow, so RLS
    // blocks producers from inserting them.
    supabase
      .from('badges')
      .select('id, name, description, color')
      .eq('requires_verification', false)
      .then(({ data }) => setBadges(data ?? []))
  }, [step1, step2, router, submitting])

  function toggleBadge(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function onSubmit(data: BioForm) {
    if (!step1 || !step2) return
    setSubmitting(true)
    setServerError(null)

    const step3: OnboardingStep3 = { bio: data.bio, badge_ids: selected }
    setStep3(step3)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setServerError('Sesión expirada. Volvé a ingresar.')
      setSubmitting(false)
      return
    }

    const result = await profileService.completeOnboarding({
      id: user.id,
      step1,
      step2,
      step3,
    })

    if (result.ok) {
      reset()
      router.replace('/productor')
    } else {
      setServerError(result.error)
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-sm">
        <p className="mb-2 text-sm text-raices-cacao/60">Paso 3 de 3</p>
        <h2 className="mb-6 font-heading text-2xl">Tu historia</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="bio">
              Contanos sobre lo que producís (opcional)
            </Label>
            <textarea
              id="bio"
              {...register('bio')}
              rows={4}
              maxLength={200}
              className="w-full rounded-lg border border-raices-wheat bg-white p-3 text-sm text-raices-cacao focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-raices-terracotta/50"
            />
            {errors.bio && (
              <p className="mt-1 text-sm text-raices-terracotta">
                {errors.bio.message}
              </p>
            )}
          </div>

          <div>
            <Label>¿Qué avales te corresponden?</Label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {badges.map((b) => {
                const active = selected.includes(b.id)
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleBadge(b.id)}
                    className={`rounded-lg border p-3 text-left text-sm transition ${
                      active
                        ? 'border-raices-terracotta bg-raices-cream-soft'
                        : 'border-raices-wheat bg-white'
                    }`}
                  >
                    <span className="font-medium" style={{ color: b.color }}>
                      {b.name}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-raices-cacao/60">
              Los avales que requieren verificación (Agroecológico, Sin
              agroquímicos) los otorga el equipo de Raíces tras revisar tu
              producción.
            </p>
          </div>

          {serverError && (
            <p className="text-sm text-raices-terracotta">{serverError}</p>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => router.push('/onboarding/paso-2')}
              disabled={submitting}
            >
              Volver
            </Button>
            <Button
              type="submit"
              size="lg"
              className="flex-1"
              disabled={submitting}
            >
              {submitting ? 'Guardando…' : 'Finalizar'}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
