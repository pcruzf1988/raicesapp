import { z } from 'zod'

export const onboardingStep1Schema = z.object({
  full_name: z.string().min(2, 'Nombre demasiado corto'),
  region_id: z.uuid('Elegí una localidad'),
  photo_url: z.url().optional(),
})

const phoneRegex = /^\+?\d{8,15}$/
export const onboardingStep2Schema = z.object({
  phone: z.string().regex(phoneRegex, 'Teléfono inválido'),
  cooperative: z.string().optional(),
})

export const onboardingStep3Schema = z.object({
  bio: z.string().max(200, 'Máximo 200 caracteres').optional(),
  badge_ids: z.array(z.uuid()).default([]),
})

export type OnboardingStep1 = z.infer<typeof onboardingStep1Schema>
export type OnboardingStep2 = z.infer<typeof onboardingStep2Schema>
export type OnboardingStep3 = z.infer<typeof onboardingStep3Schema>
