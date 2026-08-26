/**
 * Seeds the database with random but realistic data for local development:
 * a handful of categories, a catalogue of bronze/panchaloha deity idols with
 * correctly-shaped GST fields, and a few fake users (no auth — Better Auth
 * isn't wired up yet, so these are bare rows for FK-testing purposes only).
 *
 * Run with: npx tsx prisma/seed.ts
 * (or wire into package.json: "prisma": { "seed": "tsx prisma/seed.ts" })
 */

import { prisma } from "@/app/lib/db/prisma"
import { faker } from "@faker-js/faker"

// ============================================================================
// REFERENCE DATA
// ============================================================================

// Real deity names and forms commonly cast as bronze/panchaloha idols in
// South Indian temple-art tradition — used so seeded product names read as
// plausible catalogue entries rather than faker gibberish.
const DEITIES = [
  {
    name: "Nataraja",
    detail: "The cosmic dance of Shiva, temple bronze finish",
  },
  { name: "Saraswati Veena", detail: "Goddess of wisdom, seated with veena" },
  { name: "Ganesha Modak", detail: "Remover of obstacles, holding modak" },
  { name: "Lakshmi Standing", detail: "Goddess of prosperity on lotus base" },
  {
    name: "Krishna Venugopala",
    detail: "Krishna playing the flute, Chola style",
  },
  { name: "Hanuman Anjaneya", detail: "Devotee in prayer pose, temple finish" },
  {
    name: "Durga Mahishasuramardini",
    detail: "Slayer of Mahishasura, eight-armed form",
  },
  {
    name: "Vishnu Standing",
    detail: "Four-armed Vishnu with conch and discus",
  },
  { name: "Parvati Devi", detail: "Consort of Shiva, seated form" },
  { name: "Murugan Vel", detail: "Six-faced Murugan with vel spear" },
  { name: "Shiva Linga", detail: "Abstract form of Shiva on yoni base" },
  { name: "Radha Krishna", detail: "Divine couple, dual figure casting" },
  { name: "Annapurna Devi", detail: "Goddess of nourishment with ladle" },
  { name: "Balaji Venkateswara", detail: "Tirupati form, ornate temple crown" },
  { name: "Kali Mata", detail: "Fierce protective form, garlanded" },
]

const MATERIALS = [
  { type: "Panchaloha bronze", hsnCode: "970300" }, // hand-sculpted original — Ch. 97
  { type: "Bronze", hsnCode: "830629" }, // mass-produced statuette — Ch. 83
  { type: "Brass", hsnCode: "830629" },
  { type: "Ashtadhatu (eight-metal alloy)", hsnCode: "970300" },
  { type: "Bell metal", hsnCode: "830629" },
]

const TAGS = [
  "Bestseller",
  "New Arrival",
  "Limited Edition",
  "Temple Collection",
  "Handpicked",
]

const CATEGORIES = [
  { slug: "shiva-forms", name: "Shiva Forms" },
  { slug: "goddess-idols", name: "Goddess Idols" },
  { slug: "vishnu-avatars", name: "Vishnu & Avatars" },
  { slug: "ganesha-murugan", name: "Ganesha & Murugan" },
  { slug: "temple-collection", name: "Temple Collection" },
]

// Placeholder product photography — swap for real uploads before going live.
const IMAGE_POOL = [
  "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800",
  "https://images.unsplash.com/photo-1620503374956-c942862f0372?w=800",
  "https://images.unsplash.com/photo-1609619385076-36a873425636?w=800",
  "https://images.unsplash.com/photo-1621274790572-7c320d24fdcf?w=800",
  "https://images.unsplash.com/photo-1591462068224-3cf3c8115e34?w=800",
]

// ============================================================================
// HELPERS
// ============================================================================

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function randomPriceInPaise(): number {
  // ₹8,000 – ₹95,000, rounded to the nearest ₹100 for realistic pricing.
  const rupees =
    Math.round(faker.number.int({ min: 8000, max: 95000 }) / 100) * 100
  return rupees * 100
}

function randomImages(): string[] {
  const count = faker.number.int({ min: 2, max: 4 })
  return faker.helpers.arrayElements(IMAGE_POOL, count)
}

// ============================================================================
// SEED FUNCTIONS
// ============================================================================

async function seedCategories() {
  const categories = await Promise.all(
    CATEGORIES.map((cat) =>
      prisma.category.upsert({
        where: { slug: cat.slug },
        create: cat,
        update: {},
      })
    )
  )
  console.log(`Seeded ${categories.length} categories`)
  return categories
}

async function seedProducts(categories: { id: string }[], count: number) {
  const products = []

  for (let i = 0; i < count; i++) {
    const deity = randomItem(DEITIES)
    const material = randomItem(MATERIALS)
    const heightInches = faker.number.float({
      min: 6,
      max: 36,
      fractionDigits: 1,
    })
    // Rough density-based weight so height/weight stay physically plausible
    // rather than fully independent random numbers.
    const weightKg = Number(
      (heightInches * faker.number.float({ min: 0.15, max: 0.35 })).toFixed(1)
    )
    const price = randomPriceInPaise()
    const hasDiscount = faker.datatype.boolean({ probability: 0.3 })

    const slugBase = slugify(`${deity.name}-${heightInches}in-${i}`)
    const sku = `${deity.name.slice(0, 3).toUpperCase()}-${Math.round(heightInches)}-${faker.string.alphanumeric(4).toUpperCase()}`

    const product = await prisma.product.create({
      data: {
        slug: slugBase,
        name: `${deity.name} Idol`,
        detail: deity.detail,
        price,
        oldPrice: hasDiscount
          ? Math.round(price * faker.number.float({ min: 1.1, max: 1.4 }))
          : null,
        tag: randomItem(TAGS),
        images: randomImages(),
        description: faker.lorem.paragraphs(2, "\n\n"),
        heightInches,
        weightKg,
        materialType: material.type,
        hsnCode: material.hsnCode,
        gstRate: 5.0,
        sku,
        stock: faker.number.int({ min: 0, max: 40 }),
        isActive: faker.datatype.boolean({ probability: 0.9 }), // ~10% inactive, to exercise that path
        categoryId: randomItem(categories).id,
      },
    })

    products.push(product)
  }

  console.log(`Seeded ${products.length} products`)
  return products
}

async function seedUsers(count: number) {
  // Bare rows only — no password/session, since Better Auth isn't wired up
  // yet. These exist purely so FK-dependent tables (Cart, Address, etc.)
  // have something to reference during development.
  const users = []

  for (let i = 0; i < count; i++) {
    const user = await prisma.user.create({
      data: {
        id: faker.string.uuid(),
        email: faker.internet.email().toLowerCase(),
        name: faker.person.fullName(),
        role: "ADMIN",
      },
    })
    users.push(user)
  }

  console.log(`Seeded ${users.length} users`)
  return users
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2)
  const productCount =
    Number(args.find((a) => a.startsWith("--products="))?.split("=")[1]) || 40
  const userCount =
    Number(args.find((a) => a.startsWith("--users="))?.split("=")[1]) || 5

  console.log("Seeding database...")

  const categories = await seedCategories()
  await seedProducts(categories, productCount)
  await seedUsers(userCount)

  console.log("Seed complete.")
}

main()
  .catch((err) => {
    console.error("Seed failed:", err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
