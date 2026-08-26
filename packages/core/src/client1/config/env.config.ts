import { z } from "zod";
import { configDotenv } from "dotenv";
import { findUpSync } from "find-up";

const envPath = findUpSync(".env");

configDotenv({
  path: envPath,
});

const configObject = {
  env: {
    valkey: {
      host: process.env.CLIENT1_VALKEY_HOST,
      port: parseInt(process.env.CLIENT1_VALKEY_PORT!),
      password: process.env.CLIENT1_VALKEY_PASSWORD,
    },
    postgres: {
      url: process.env.CLIENT1_DATABASE_URL,
    },
    inngest: {
      eventKey: process.env.CLIENT1_INNGEST_EVENT_KEY,
      signingKey: process.env.CLIENT1_INNGEST_SIGNING_KEY,
      baseUrl: process.env.CLIENT1_INNGEST_BASE_URL,
    },
    auth: {
      secret: process.env.CLIENT1_BETTER_AUTH_SECRET,
      baseURL: process.env.CLIENT1_BETTER_AUTH_URL,
      // NEW
      googleClientId: process.env.CLIENT1_GOOGLE_CLIENT_ID,
      googleClientSecret: process.env.CLIENT1_GOOGLE_CLIENT_SECRET,
    },
    // NEW
    smtp: {
      host: process.env.CLIENT1_SMTP_HOST,
      port: process.env.CLIENT1_SMTP_PORT,
      user: process.env.CLIENT1_SMTP_USER,
      password: process.env.CLIENT1_SMTP_PASSWORD,
      fromAddress: process.env.CLIENT1_SMTP_FROM_ADDRESS,
    },
  },
};

const result = z
  .object({
    env: z.object({
      valkey: z.object({
        host: z.string(),
        port: z.number(),
        password: z.string(),
      }),
      postgres: z.object({
        url: z.string(),
      }),
      inngest: z.object({
        eventKey: z.string(),
        signingKey: z.string(),
        baseUrl: z.string(),
      }),
      auth: z.object({
        secret: z.string().min(1),
        baseURL: z.string().url(),
        googleClientId: z.string().min(1),
        googleClientSecret: z.string().min(1),
      }),
      smtp: z.object({
        host: z.string().min(1),
        port: z.coerce.number().int().positive(),
        user: z.string().min(1),
        password: z.string().min(1),
        fromAddress: z.string().email(),
      }),
    }),
  })
  .safeParse(configObject);

if (!result.success) {
  console.error(
    "❌ Invalid environment variables:",
    result.error.flatten().fieldErrors,
  );
  throw new Error("Invalid environment variables — check .env file");
}

export const config = result.data;
