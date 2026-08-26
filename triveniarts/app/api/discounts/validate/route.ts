import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { getCachedDiscountByCode } from "@/app/lib/cache/discount.cache"
import { applyDiscountSchema } from "@/app/lib/zod"
/**
 * Lightweight pre-checkout check so the UI can show "code applied" / "code
 * expired" before the user submits the order. The real, authoritative
 * validation (min order amount, usage cap, date window) happens again inside
 * createOrder's transaction — this endpoint must not be trusted as the sole
 * gate against abuse.
 */
export async function POST(request: NextRequest) {
  try {
    await requireUserId()
    const body = await request.json()
    const { code } = applyDiscountSchema.parse(body)

    const discount = await getCachedDiscountByCode(code)

    if (!discount || !discount.isActive) {
      return NextResponse.json(
        { valid: false, reason: "Code not found" },
        { status: 200 }
      )
    }

    const now = new Date()
    if (discount.startsAt && new Date(discount.startsAt) > now) {
      return NextResponse.json({ valid: false, reason: "Code not yet active" })
    }
    if (discount.expiresAt && new Date(discount.expiresAt) < now) {
      return NextResponse.json({ valid: false, reason: "Code expired" })
    }
    if (discount.maxUses && discount.usedCount >= discount.maxUses) {
      return NextResponse.json({
        valid: false,
        reason: "Code usage limit reached",
      })
    }

    return NextResponse.json({
      valid: true,
      type: discount.type,
      value: discount.value,
      minOrderAmount: discount.minOrderAmount,
    })
  } catch (error) {
    return handleApiError(error)
  }
}
