import { describe, it, expect } from 'vitest'
import { buildProfileUpsertPayload } from '@/lib/services/profile.service'

describe('buildProfileUpsertPayload', () => {
  it('flattens step1, step2, step3 inputs into a single payload', () => {
    const payload = buildProfileUpsertPayload({
      id: 'user-1',
      step1: { full_name: 'María Q', region_id: 'r-1', photo_url: undefined },
      step2: { phone: '+5491111', cooperative: 'Coop Tilcara' },
      step3: { bio: 'Productora de la quebrada', badge_ids: ['b-1', 'b-2'] },
    })
    expect(payload.profile).toMatchObject({
      id: 'user-1',
      full_name: 'María Q',
      region_id: 'r-1',
      phone: '+5491111',
      cooperative: 'Coop Tilcara',
      bio: 'Productora de la quebrada',
      onboarding_completed: true,
    })
    expect(payload.badge_ids).toEqual(['b-1', 'b-2'])
  })

  it('coerces optional fields to null when absent', () => {
    const payload = buildProfileUpsertPayload({
      id: 'user-2',
      step1: { full_name: 'Juan P', region_id: 'r-2', photo_url: undefined },
      step2: { phone: '+5492222', cooperative: undefined },
      step3: { bio: undefined, badge_ids: [] },
    })
    expect(payload.profile.cooperative).toBeNull()
    expect(payload.profile.bio).toBeNull()
    expect(payload.profile.photo_url).toBeNull()
    expect(payload.badge_ids).toEqual([])
  })
})
