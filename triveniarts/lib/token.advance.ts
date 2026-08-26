/**
 * Token advance calculation for artisan-made bronze idols.
 *
 * Every order is a commitment to have a piece hand-cast or sourced by the
 * artisan — the customer doesn't pay full price upfront, because the final
 * price is negotiated directly with the artisan once they've seen exactly
 * what's wanted. Instead they pay a token advance that:
 *
 *   1. Is large enough to represent genuine commitment (so the artisan
 *      isn't starting work on a whim), and
 *   2. Never feels disproportionate to the item's value — this is the hard
 *      guarantee, enforced as a clamp to a percentage band of listed price.
 *
 * The advance scales with weight and height because those are real proxies
 * for the artisan's up-front cost: metal (bronze/panchaloha) is priced by
 * weight, and height roughly tracks mould/casting complexity. But it's
 * always clamped into [MIN_ADVANCE_PERCENT, MAX_ADVANCE_PERCENT] of the
 * item's price, so a heavy piece never demands an advance that reads as
 * "you're basically paying for the whole thing," and a small piece's
 * advance never feels trivial either.
 *
 * All rate constants below are starting assumptions for a bronze/panchaloha
 * idol business — tune WEIGHT_RATE_PAISE_PER_KG and HEIGHT_RATE_PAISE_PER_INCH
 * against your actual material costs before relying on this for real orders.
 */

// Percentage-of-price band the final advance is always clamped into.
const MIN_ADVANCE_PERCENT = 0.10 // 10% floor — even a cheap small piece needs real commitment
const MAX_ADVANCE_PERCENT = 0.18 // 18% ceiling — never feels like paying for the item itself

// Raw (pre-clamp) formula inputs, in paise.
const BASE_COMMITMENT_FEE_PAISE = 40_00 // ~₹400 flat, every order
const WEIGHT_RATE_PAISE_PER_KG = 450_00 // ~₹450/kg — proxy for metal cost committed
const HEIGHT_RATE_PAISE_PER_INCH = 60_00 // ~₹60/inch — proxy for mould/casting complexity

// Round the final advance to the nearest ₹50 so it reads as a deliberate,
// clean figure rather than an opaque algorithm's raw output.
const ROUNDING_UNIT_PAISE = 50_00

export type TokenAdvanceLineInput = {
  /** Listed price for one unit, in paise. */
  price: number
  weightKg: number
  heightInches: number
  quantity: number
}

export type TokenAdvanceLineResult = {
  /** Advance for a single unit, in paise. */
  perUnitAdvance: number
  /** perUnitAdvance * quantity. */
  lineAdvance: number
  /** What percentage of this line's price the advance works out to, for display. */
  percentOfPrice: number
}

/**
 * Computes the token advance for a single product line (one unit's price,
 * weight, height). Exported separately from the order-level function so the
 * product detail page can show "Token advance: ₹X" before checkout too.
 */
export function calculateTokenAdvance(
  price: number,
  weightKg: number,
  heightInches: number
): { advance: number; percentOfPrice: number } {
  const raw =
    BASE_COMMITMENT_FEE_PAISE + weightKg * WEIGHT_RATE_PAISE_PER_KG + heightInches * HEIGHT_RATE_PAISE_PER_INCH

  const min = price * MIN_ADVANCE_PERCENT
  const max = price * MAX_ADVANCE_PERCENT
  const clamped = Math.min(Math.max(raw, min), max)

  const rounded = Math.round(clamped / ROUNDING_UNIT_PAISE) * ROUNDING_UNIT_PAISE

  return {
    advance: rounded,
    percentOfPrice: price > 0 ? (rounded / price) * 100 : 0,
  }
}

/**
 * Computes the token advance across every line in an order and sums them —
 * this is the amount actually charged at checkout. Each unit in a line is
 * treated as its own commitment (quantity multiplies the per-unit advance),
 * since each unit is a separate piece the artisan has to cast.
 */
export function calculateOrderTokenAdvance(lines: TokenAdvanceLineInput[]): {
  lines: TokenAdvanceLineResult[]
  totalAdvance: number
} {
  const results = lines.map((line) => {
    const { advance, percentOfPrice } = calculateTokenAdvance(line.price, line.weightKg, line.heightInches)
    return {
      perUnitAdvance: advance,
      lineAdvance: advance * line.quantity,
      percentOfPrice,
    }
  })

  return {
    lines: results,
    totalAdvance: results.reduce((sum, r) => sum + r.lineAdvance, 0),
  }
}