import { SimplePage } from "@/components/simple-page"
export default function ShippingPage() {
  return (
    <SimplePage
      eyebrow="Sent with care"
      title="A safe journey home."
      body="Orders are wrapped in archival tissue, placed in a fitted protective box, and shipped with insurance and tracking. Pan-India delivery is complimentary above ₹5,000. Most orders arrive within 4–7 working days."
      links={[{ href: "/products", label: "Continue shopping" }]}
    />
  )
}
