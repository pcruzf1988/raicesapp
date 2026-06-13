import { describe, it, expect } from 'vitest'
import { registerSchema, loginSchema } from '@/lib/validators/auth.schemas'

describe('registerSchema', () => {
  it('accepts valid email and 8+ char password', () => {
    const result = registerSchema.safeParse({
      email: 'maria@example.com',
      password: 'secret123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects passwords shorter than 8 chars', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.com',
      password: 'short',
    })
    expect(result.success).toBe(false)
  })

  it('rejects malformed emails', () => {
    const result = registerSchema.safeParse({
      email: 'not-an-email',
      password: 'secret123',
    })
    expect(result.success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('accepts any non-empty password', () => {
    const result = loginSchema.safeParse({
      email: 'a@b.com',
      password: '1',
    })
    expect(result.success).toBe(true)
  })

  it('rejects an empty password', () => {
    const result = loginSchema.safeParse({
      email: 'a@b.com',
      password: '',
    })
    expect(result.success).toBe(false)
  })
})
