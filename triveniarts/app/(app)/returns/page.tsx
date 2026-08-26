import { SimplePage } from "@/components/simple-page"
export default function ReturnsPage() {
  return (
    <SimplePage
      eyebrow="Our promise"
      title="Made to last. If not, made right."
      body="If your piece arrives damaged or you change your mind, contact us within seven days of delivery. We will arrange a secure return for unused pieces in their original packaging and help with repairs whenever possible."
      links={[{ href: "/contact", label: "Contact care" }]}
    />
  )
}
