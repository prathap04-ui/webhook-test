import { SimplePage } from "@/components/simple-page"
export default function AboutPage() {
  return (
    <SimplePage
      eyebrow="Our story"
      title="A living tradition, held in your hands."
      body="Since 1987, Triveni Arts has worked with master artisans across Tamil Nadu to preserve the lost-wax tradition of South Indian bronze. We choose slowly, document every piece, and believe an object becomes more beautiful when it is lived with."
      links={[
        { href: "/products", label: "Explore the collection" },
        { href: "/contact", label: "Visit the atelier" },
      ]}
    />
  )
}
