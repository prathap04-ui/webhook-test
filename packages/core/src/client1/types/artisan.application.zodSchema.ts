import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const ArtisanApplicationStatus = z.enum([
  "pending",
  "approved",
  "rejected",
]);

export const ArtisanApplicationSchema = z.object({
  id: z.string().default(() => uuidv4()),
  userId: z.string(),
  status: ArtisanApplicationStatus.default("pending"),

  businessName: z.string().min(1).max(200),
  bio: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
  phone: z.string().min(1),
  email: z.string().email(),

  gstNumber: z
    .string()
    .regex(
      /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/,
      "invalid GST number",
    )
    .nullable()
    .default(null),
  legalName: z.string().nullable().default(null),
  panNumber: z
    .string()
    .regex(/^[A-Z]{5}\d{4}[A-Z]{1}$/, "invalid PAN number")
    .nullable()
    .default(null),

  reviewedById: z.string().nullable().default(null),
  reviewedAt: z.date().nullable().default(null),
  rejectionReason: z.string().nullable().default(null),

  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

// what the applicant actually submits — everything else is server-set
export const ArtisanApplicationCreateSchema = ArtisanApplicationSchema.pick({
  businessName: true,
  bio: true,
  location: true,
  phone: true,
  email: true,
  gstNumber: true,
  legalName: true,
  panNumber: true,
});

export type ArtisanApplication = z.infer<typeof ArtisanApplicationSchema>;
export type ArtisanApplicationCreate = z.infer<
  typeof ArtisanApplicationCreateSchema
>;
export type ArtisanApplicationStatusType = z.infer<
  typeof ArtisanApplicationStatus
>;
