/**
 * GST calculation for India — determines whether a sale is intra-state
 * (CGST + SGST, split evenly) or inter-state (IGST, full rate) based on
 * comparing the seller's registered state against the buyer's shipping
 * state, and computes the tax amount per line item.
 *
 * Reference: CGST Rule 46 requires HSN code, taxable value, and the tax
 * breakup (CGST/SGST or IGST) on every line of a GST invoice.
 */

export type GstLineInput = {
  /** Price for this line, in paise, EXCLUSIVE of GST. */
  taxableValue: number
  /** GST percentage for this line's HSN code, e.g. 5 for 5%. */
  gstRate: number
}

export type GstLineResult = {
  taxableValue: number
  gstRate: number
  gstAmount: number // total tax in paise for this line
  cgstAmount: number // half of gstAmount if intra-state, else 0
  sgstAmount: number // half of gstAmount if intra-state, else 0
  igstAmount: number // full gstAmount if inter-state, else 0
}

/**
 * true when the sale is inter-state (IGST applies) — i.e. the buyer's
 * delivery state differs from the seller's registered state.
 */
export function isInterStateSupply(
  sellerStateCode: string,
  buyerStateCode: string
): boolean {
  return sellerStateCode !== buyerStateCode
}

/**
 * Computes the GST breakup for a single order line. Rounds to the nearest
 * paisa on the total, then splits evenly for CGST/SGST — matches how most
 * billing software handles the half-rupee rounding edge case.
 */
export function calculateLineGst(
  input: GstLineInput,
  isInterState: boolean
): GstLineResult {
  const gstAmount = Math.round((input.taxableValue * input.gstRate) / 100)

  if (isInterState) {
    return {
      taxableValue: input.taxableValue,
      gstRate: input.gstRate,
      gstAmount,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: gstAmount,
    }
  }

  const half = Math.round(gstAmount / 2)
  return {
    taxableValue: input.taxableValue,
    gstRate: input.gstRate,
    gstAmount: half * 2, // keep the total consistent with the halves actually charged
    cgstAmount: half,
    sgstAmount: half,
    igstAmount: 0,
  }
}

/**
 * Computes GST for every line in an order and returns the order-level
 * totals alongside the per-line breakdown — used by createOrder() to
 * populate both OrderItem's *Snapshot fields and Order's cgst/sgst/igst
 * totals in one pass.
 */
export function calculateOrderGst(
  lines: GstLineInput[],
  isInterState: boolean
): {
  lines: GstLineResult[]
  totalGst: number
  totalCgst: number
  totalSgst: number
  totalIgst: number
} {
  const results = lines.map((line) => calculateLineGst(line, isInterState))

  return {
    lines: results,
    totalGst: results.reduce((sum, r) => sum + r.gstAmount, 0),
    totalCgst: results.reduce((sum, r) => sum + r.cgstAmount, 0),
    totalSgst: results.reduce((sum, r) => sum + r.sgstAmount, 0),
    totalIgst: results.reduce((sum, r) => sum + r.igstAmount, 0),
  }
}
