type InquiryPayload = {
  producer_id: string
  items_count: number
  total_amount: number | null
  buyer_locality: string | null
  buyer_province: string | null
}

// Fire-and-forget: a failed analytics write must never block sending the order.
export async function recordInquiry(payload: InquiryPayload): Promise<void> {
  try {
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    })
  } catch {
    // ignored on purpose
  }
}
