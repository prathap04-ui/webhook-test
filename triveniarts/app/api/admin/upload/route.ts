import { NextRequest, NextResponse } from "next/server"
import { PutObjectCommand } from "@aws-sdk/client-s3"
import { randomUUID } from "crypto"
import { requireUserId } from "@/app/lib/auth/helpers"
import { requireAdmin } from "@/app/lib/adminhelper"
import { getPublicUrl, s3, S3_BUCKET } from "@/app/lib/s3"
import { handleApiError } from "@/app/lib/apiError"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
])

/**
 * Accepts multipart/form-data with one or more "files" entries, uploads
 * each to MinIO/S3, and returns their public URLs. Used by the product
 * editor's image picker — the client never sees storage credentials.
 */
export async function POST(request: NextRequest) {
  try {
  /*   const userId = await requireUserId()
    await requireAdmin(userId) */

    const formData = await request.formData()
    const files = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File)

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 })
    }
    if (files.length > 4) {
      return NextResponse.json(
        { error: "Maximum 4 images per upload" },
        { status: 400 }
      )
    }

    const uploaded: string[] = []

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          {
            error: `Unsupported file type: ${file.type}. Use JPEG, PNG, WebP, or AVIF.`,
          },
          { status: 400 }
        )
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `${file.name} exceeds the 5MB limit` },
          { status: 400 }
        )
      }

      const extension = file.type.split("/")[1]
      const key = `products/${randomUUID()}.${extension}`
      const buffer = Buffer.from(await file.arrayBuffer())

      await s3.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET,
          Key: key,
          Body: buffer,
          ContentType: file.type,
        })
      )

      uploaded.push(getPublicUrl(key))
    }

    return NextResponse.json({ urls: uploaded }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
