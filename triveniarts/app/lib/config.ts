import { z } from "zod";
import { configDotenv } from "dotenv"

configDotenv({
    path: ".env"
})

const configObject = {
    env: {
        valkey: {
            host: process.env.VALKEY_HOST,
            port: parseInt(process.env.VALKEY_PORT!),
            password: process.env.VALKEY_PASSWORD,
        },
        postgres: {
            url: process.env.DATABASE_URL,
        },
        inngest: {
            eventKey: process.env.INNGEST_EVENT_KEY,
            signingKey: process.env.INNGEST_SIGNING_KEY,
            baseUrl: process.env.INNGEST_BASE_URL
        }
    }
}

export const config = z.object({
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
        })
    })
}).parse(configObject)