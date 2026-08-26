import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ["@paprflare/db", "@paprflare/core", "@paprflare/ui"],
};

export default nextConfig;
