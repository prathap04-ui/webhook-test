export type TokenAdvanceLine = {
  perUnitAdvance: number
  lineAdvance: number
  percentOfPrice: number
}

export type ArtisanContact = {
  id: string
  name: string
  phone: string
  email: string
}

export type TokenAdvanceDisclosure = {
  totalAdvance: number
  lines: TokenAdvanceLine[]
  artisan: ArtisanContact | null
}

export type CheckoutLineInput = {
  productId: string
  quantity: number
}

/** Fetches the token advance disclosure — call before showing the payment dialog. */
export async function fetchTokenAdvancePreview(
  items: CheckoutLineInput[]
): Promise<TokenAdvanceDisclosure> {
  const res = await fetch("/api/orders/token-advance-preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || "Failed to calculate token advance")
  }
  return res.json()
}

export type CreateOrderPayload = {
  shippingAddressId: string
  billingAddressId?: string
  discountCode?: string
  notes?: string
  items: CheckoutLineInput[]
}

/** Places the order — charges nothing itself; payment confirmation is a separate step. */
export async function createOrderRequest(payload: CreateOrderPayload) {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || "Failed to place order")
  }
  return res.json()
}

/** Confirms the token advance payment gateway result, moving the order to TOKEN_PAID. */
export async function confirmTokenPaymentRequest(
  orderId: string,
  payment: { provider: string; providerPaymentId: string; method?: string }
) {
  const res = await fetch(`/api/orders/${orderId}/confirm-token-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || "Failed to confirm payment")
  }
  return res.json()
}
