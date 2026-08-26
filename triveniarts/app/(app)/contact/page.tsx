import { SimplePage } from "@/components/simple-page"
export default function ContactPage() {
  return (
    <SimplePage
      eyebrow="Visit us"
      title="Come sit with the objects."
      body="Our atelier gallery is open Tuesday through Sunday, 11am to 7pm. Write to care@triveniarts.in for private appointments, sourcing questions, or help choosing a meaningful gift."
      links={[
        { href: "mailto:care@triveniarts.in", label: "Email the atelier" },
        { href: "/faq", label: "Read FAQs" },
      ]}
    />
  )
}
