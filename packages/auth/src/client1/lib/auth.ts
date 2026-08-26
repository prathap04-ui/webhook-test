import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { prisma } from "@client1/db";
import { config } from "@paprflare/core/client1"; // your zod-validated env package
import { sendVerificationEmail } from "../actions/email";

export const ROLES = ["user", "artisan", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: config.env.auth.secret,
  baseURL: config.env.auth.baseURL,

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({ to: user.email, verifyUrl: url });
    },
  },

  socialProviders: {
    google: {
      clientId: config.env.auth.googleClientId,
      clientSecret: config.env.auth.googleClientSecret,
      // social sign-ins are treated as pre-verified by the provider
      mapProfileToUser: (profile) => ({
        name: profile.name,
        emailVerified: profile.email_verified ?? true,
      }),
    },
  },

  user: {
    additionalFields: {
      role: {
        type: ROLES as unknown as string[],
        required: false,
        defaultValue: "user",
        input: false, // never trust client-supplied role — server/admin sets it only
      },
      artisanProfileId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },

  plugins: [
    admin({
      // users with these roles get access to admin-only server APIs
      // (listUsers, setRole, banUser, impersonateUser, etc.)
      adminRoles: ["admin"],
      defaultRole: "user",
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
