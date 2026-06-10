'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  onboardingStep2Schema,
  type OnboardingStep2,
} from '@/lib/validators/profile.schemas'
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Paso2Page() {
  const router = useRouter()
  const setStep2 = useOnboardingStore((s) => s.setStep2)
  const existing = useOnboardingStore((s) => s.step2)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingStep2>({
    resolver: zodResolver(onboardingStep2Schema),
    defaultValues: existing,
  })

  function onSubmit(data: OnboardingStep2) {
    setStep2(data)
    router.push('/onboarding/paso-3')
  }

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-sm">
        <p className="mb-2 text-sm text-raices-cacao/60">Paso 2 de 3</p>
        <h2 className="mb-6 font-heading text-2xl">¿Cómo te contactamos?</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="phone">WhatsApp</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+54 9 388 ..."
              {...register('phone')}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-raices-terracotta">
                {errors.phone.message}
              </p>
            )}
            <p className="mt-1 text-xs text-raices-cacao/60">
              Los consumidores te van a contactar por acá. Incluí código de país
              y área.
            </p>
          </div>
          <div>
            <Label htmlFor="cooperative">
              Cooperativa o comunidad (opcional)
            </Label>
            <Input id="cooperative" {...register('cooperative')} />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => router.push('/onboarding/paso-1')}
            >
              Volver
            </Button>
            <Button type="submit" size="lg" className="flex-1">
              Siguiente
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
