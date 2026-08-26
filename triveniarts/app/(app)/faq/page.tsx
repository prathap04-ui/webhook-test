import { SimplePage } from "@/components/simple-page"
export default function FAQPage() {
  return (
    <SimplePage
      eyebrow="Questions, answered"
      title="The considered details."
      body="Every piece is packaged with a certificate of authenticity and insured for its journey. We offer complimentary shipping across India above ₹5,000, seven-day returns on unused pieces, and lifetime care guidance from our atelier."
      links={[
        { href: "/shipping-policy", label: "Shipping policy" },
        { href: "/returns", label: "Returns policy" },
        { href: "/contact", label: "Ask a question" },
      ]}
    />
  )
}
