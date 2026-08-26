import { SimplePage } from "@/components/simple-page"
export default function AdminSettingsPage() {
  return (
    <SimplePage
      eyebrow="Admin · settings"
      title="Set your studio rules."
      body="Configure shipping thresholds, tax defaults, invoice numbering, catalog visibility and notification preferences from this operational settings surface."
      links={[{ href: "/admin", label: "Back to admin" }]}
    />
  )
}
