import { S3Client } from "@aws-sdk/client-s3"

/**
 * Points at MinIO by default (see docker-compose.yml). In production, point
 * S3_ENDPOINT at your real S3/R2 endpoint — the SDK calls are identical.
 */
export const s3 = new S3Client({
  region: process.env.S3_REGION || "ap-south-1",
  endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
  forcePathStyle: true, // required for MinIO — it doesn't support virtual-hosted-style URLs
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || "minioadmin",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "minioadmin",
  },
})

export const S3_BUCKET = process.env.S3_BUCKET || "product-images"

/**
 * Public URL for an object. In dev this goes through MinIO's own port; in
 * production point PUBLIC_S3_URL at your CDN/bucket public domain instead.
 */
export function getPublicUrl(key: string) {
  const base =
    process.env.PUBLIC_S3_URL ||
    `${process.env.S3_ENDPOINT || "http://localhost:9000"}/${S3_BUCKET}`
  return `${base}/${key}`
}
