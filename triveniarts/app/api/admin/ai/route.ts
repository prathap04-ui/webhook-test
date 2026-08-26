import { generateText } from "ai"
import { NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"

export async function POST(request: Request) {
  const {
    type,
    productName,
    category,
    existingDescription,
    ownerNotes,
    seoContext,
  } = await request.json()
  if (!productName)
    return NextResponse.json(
      { error: "Choose a product first" },
      { status: 400 }
    )
  const facts = `Product: ${productName}\nCategory: ${category}\nExisting description: ${existingDescription || "None"}\nOwner notes: ${ownerNotes || "None provided"}\nVerified specs: ${seoContext || "None"}`
  const prompt =
    type === "seo"
      ? `You are an SEO editor for a premium Indian heritage art store. Using only the facts below, create a proper SEO pack. Return exactly these labeled fields: Meta title (55-60 characters), Meta description (145-160 characters), URL slug, Primary keyword, Secondary keywords (5 comma-separated), Image alt text, Open Graph title, Open Graph description, and 3 internal linking suggestions. Never invent provenance, age, certification, or materials.\n\n${facts}`
      : type === "title"
        ? `You are a luxury ecommerce copy editor. Improve the existing product title using the owner notes. Return a refined product title, a short subtitle, and one sentence explaining the edit. Keep factual claims grounded in the supplied facts.\n\n${facts}`
        : `You are a luxury ecommerce copy editor. Improve the existing product description using the owner's notes. Return a polished 100-140 word description with a refined tone, plus 3 short bullet highlights. Preserve only supported facts; do not invent provenance, age, certification, ritual powers, or dimensions.\n\n${facts}`
  try {
    const { text } = await generateText({
      model: groq("openai/gpt-oss-120b"),
      prompt,
    })
    return NextResponse.json({ text })
  } catch {
    return NextResponse.json(
      {
        error: "AI generation is unavailable. Check the AI Gateway connection.",
      },
      { status: 503 }
    )
  }
}
