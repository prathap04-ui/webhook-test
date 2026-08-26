import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

// ============================================================
// ARTISAN
// ============================================================

export const ArtisanSchema = z.object({
  id: z.string().default(() => uuidv4()),
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase, hyphen-separated"),
  bio: z.string().nullable().default(null),
  photoUrl: z.string().url().nullable().default(null),
  location: z.string().nullable().default(null),

  // GST / business details
  gstNumber: z
    .string()
    .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/, "invalid GST number")
    .nullable()
    .default(null),
  legalName: z.string().nullable().default(null),
  panNumber: z
    .string()
    .regex(/^[A-Z]{5}\d{4}[A-Z]{1}$/, "invalid PAN number")
    .nullable()
    .default(null),
  gstRegistered: z.boolean().default(false),

  // contact
  email: z.string().email().nullable().default(null),
  phone: z.string().nullable().default(null),

  // payout details — placeholder, extend later
  bankAccountNumber: z.string().nullable().default(null),
  bankIfsc: z.string().nullable().default(null),

  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const ArtisanCreateSchema = ArtisanSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Artisan = z.infer<typeof ArtisanSchema>;
export type ArtisanCreate = z.infer<typeof ArtisanCreateSchema>;

