import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

// Analytics-only record of a sent order. Anonymous insert is allowed by RLS;
// bounds here mirror the table CHECK constraints to reject junk early.
const inquirySchema = z.object({
  producer_id: z.uuid(),
  items_count: z.number().int().min(1).max(100),
  total_amount: z.number().min(0).max(10_000_000).nullable(),
  buyer_locality: z.string().max(80).nullable().optional(),
  buyer_province: z.string().max(80).nullable().optional(),
})

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = inquirySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const supabase = await createClient()
  const { error } = await supabase.from('inquiries').insert({
    producer_id: parsed.data.producer_id,
    items_count: parsed.data.items_count,
    total_amount: parsed.data.total_amount,
    buyer_locality: parsed.data.buyer_locality ?? null,
    buyer_province: parsed.data.buyer_province ?? null,
    device_type: null,
    referrer: request.headers.get('referer'),
  })

  if (error) return NextResponse.json({ ok: false }, { status: 500 })
  return NextResponse.json({ ok: true })
}
