import { createClient } from '@/lib/supabase/client'
import type {
  OnboardingStep1,
  OnboardingStep2,
  OnboardingStep3,
} from '@/lib/validators/profile.schemas'

type BuildArgs = {
  id: string
  step1: OnboardingStep1
  step2: OnboardingStep2
  step3: OnboardingStep3
}

export function buildProfileUpsertPayload(args: BuildArgs) {
  return {
    profile: {
      id: args.id,
      full_name: args.step1.full_name,
      region_id: args.step1.region_id,
      photo_url: args.step1.photo_url ?? null,
      phone: args.step2.phone,
      cooperative: args.step2.cooperative ?? null,
      bio: args.step3.bio ?? null,
      onboarding_completed: true,
    },
    badge_ids: args.step3.badge_ids,
  }
}

export const profileService = {
  async completeOnboarding(args: BuildArgs) {
    const supabase = createClient()
    const { profile, badge_ids } = buildProfileUpsertPayload(args)

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'id' })

    if (profileError) return { ok: false as const, error: profileError.message }

    if (badge_ids.length > 0) {
      const rows = badge_ids.map((badge_id) => ({
        producer_id: args.id,
        badge_id,
      }))
      // ON CONFLICT DO NOTHING: only needs INSERT privilege (producer_badges
      // has no UPDATE grant/policy by design — the verified flag is admin-only).
      const { error: badgeError } = await supabase
        .from('producer_badges')
        .upsert(rows, {
          onConflict: 'producer_id,badge_id',
          ignoreDuplicates: true,
        })
      if (badgeError) return { ok: false as const, error: badgeError.message }
    }

    return { ok: true as const }
  },

  async getMyProfile() {
    const supabase = createClient()
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) return null
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()
    return profile
  },
}
