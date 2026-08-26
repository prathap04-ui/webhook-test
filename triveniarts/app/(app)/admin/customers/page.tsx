import { SimplePage } from "@/components/simple-page"
export default function AdminCustomersPage() {
  return (
    <SimplePage
      eyebrow="Admin · customers"
      title="Know your collectors."
      body="A focused customer directory for lifetime value, repeat purchase behavior, addresses and service history. Add Better Auth and Neon persistence to make this workspace live."
      links={[{ href: "/admin", label: "Back to admin" }]}
    />
  )
}
