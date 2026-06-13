'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  onboardingStep1Schema,
  type OnboardingStep1,
} from '@/lib/validators/profile.schemas'
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Region = { id: string; province: string; locality: string }

export default function Paso1Page() {
  const router = useRouter()
  const setStep1 = useOnboardingStore((s) => s.setStep1)
  const existing = useOnboardingStore((s) => s.step1)
  const [regions, setRegions] = useState<Region[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingStep1>({
    resolver: zodResolver(onboardingStep1Schema),
    defaultValues: existing,
  })

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('regions')
      .select('*')
      .order('locality')
      .then(({ data }) => setRegions(data ?? []))
  }, [])

  function onSubmit(data: OnboardingStep1) {
    setStep1(data)
    router.push('/onboarding/paso-2')
  }

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-sm">
        <p className="mb-2 text-sm text-raices-cacao/60">Paso 1 de 3</p>
        <h2 className="mb-6 font-heading text-2xl">Contanos quién sos</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="full_name">Nombre y apellido</Label>
            <Input id="full_name" {...register('full_name')} />
            {errors.full_name && (
              <p className="mt-1 text-sm text-raices-terracotta">
                {errors.full_name.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="region_id">Localidad</Label>
            <select
              id="region_id"
              {...register('region_id')}
              className="h-11 w-full rounded-lg border border-raices-wheat bg-white px-3 text-raices-cacao"
            >
              <option value="">Elegí tu localidad</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.locality}, {r.province}
                </option>
              ))}
            </select>
            {errors.region_id && (
              <p className="mt-1 text-sm text-raices-terracotta">
                {errors.region_id.message}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" className="w-full">
            Siguiente
          </Button>
        </form>
      </div>
    </main>
  )
}
