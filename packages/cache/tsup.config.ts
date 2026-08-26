import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    client1: "src/client1/index.ts",
  },

  format: ["esm", "cjs"],

  dts: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",

  external: ["zod", "ioredis", "@client1/db", "@paprflare/core"],
});
