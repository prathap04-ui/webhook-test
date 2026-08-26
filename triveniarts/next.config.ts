import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      // MinIO (local/dev) — matches the S3_ENDPOINT / PUBLIC_S3_URL used in
      // src/lib/s3.ts and docker-compose.yml. If you move to real S3 or a
      // CDN in production, add that hostname here too (or replace this
      // entry) rather than relying on localhost in prod.
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
        pathname: "/product-images/**",
      },
    ],
    // Required as of Next.js 16 — an explicit allowlist of quality values
    // the optimizer will serve. Requests for any other quality get clamped
    // to the nearest allowed value (or a 400 if hit directly via the image
    // API). 75 is next/image's default when no `quality` prop is passed.
    qualities: [25, 50, 75, 100],
  },
}

export default nextConfig
