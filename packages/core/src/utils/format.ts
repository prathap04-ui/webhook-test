/**
 * Formats a price stored in paise (smallest unit) as an INR currency
 * string, e.g. 1850000 -> "₹18,500.00".
 */
export function formatINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}
