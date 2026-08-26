"use server"

import { z } from "zod"
import { prisma } from "../prisma";

const trackPageViewSchema = z.object({
  sessionId: z.string().min(1).max(100),
  path: z.string().min(1).max(500),
})

export async function trackPageView(userId: string | null, input: unknown) {
  const { sessionId, path } = trackPageViewSchema.parse(input)

  return prisma.pageView.create({
    data: { sessionId, path, userId },
  })
}
