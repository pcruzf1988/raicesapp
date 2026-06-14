type InquiryPayload = {
  producer_id: string
  items_count: number
  total_amount: number | null
  buyer_locality: string | null
  buyer_province: string | null
}

// Records the order for analytics. Awaited before navigating to WhatsApp so the
// request is actually dispatched (a non-awaited fetch is dropped once the page
// starts navigating away). Errors are swallowed — analytics must never block
// the order from being sent.
export async function recordInquiry(payload: InquiryPayload): Promise<void> {
  try {
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    // ignored on purpose
  }
}
