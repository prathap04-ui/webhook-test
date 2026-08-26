import { prisma } from "@/src/lib/prisma";
import { createAPIError, APIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import { ArtisanApplicationCreateSchema } from "@paprflare/core/client1";
import type { ArtisanApplication } from "@paprflare/core/client1";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ============================================================
// APPLY (user submits an application)
// ============================================================

export async function applyAsArtisan(
  userId: string,
  input: unknown,
): Promise<ArtisanApplication> {
  const parsed = ArtisanApplicationCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Invalid artisan application",
      parsed.error.flatten(),
    );
  }

  try {
    const existingPending = await prisma.artisanApplication.findFirst({
      where: { userId, status: "pending" },
    });

    if (existingPending) {
      throw createAPIError(
        "CONFLICT",
        "You already have a pending artisan application",
      );
    }

    return await prisma.artisanApplication.create({
      data: { userId, ...parsed.data },
    });
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to submit artisan application",
    });
  }
}

// ============================================================
// LIST PENDING (admin review queue)
// ============================================================

export async function getPendingApplications(): Promise<ArtisanApplication[]> {
  try {
    return await prisma.artisanApplication.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to fetch applications",
    });
  }
}

export async function getApplication(id: string): Promise<ArtisanApplication> {
  const application = await prisma.artisanApplication.findUnique({
    where: { id },
  });

  if (!application) {
    throw createAPIError("NOT_FOUND", "Application does not exist");
  }

  return application;
}

export async function getUserApplications(
  userId: string,
): Promise<ArtisanApplication[]> {
  try {
    return await prisma.artisanApplication.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to fetch your applications",
    });
  }
}

// ============================================================
// APPROVE (admin) — creates the Artisan profile, links + promotes the user
// ============================================================

export async function approveApplication(
  reviewerId: string,
  applicationId: string,
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const application = await tx.artisanApplication.findUnique({
        where: { id: applicationId },
      });

      if (!application) {
        throw createAPIError("NOT_FOUND", "Application does not exist");
      }

      if (application.status !== "pending") {
        throw createAPIError(
          "CONFLICT",
          `Application has already been ${application.status}`,
        );
      }

      // build a unique slug from the business name
      const baseSlug = slugify(application.businessName);
      let slug = baseSlug;
      let suffix = 1;
      while (await tx.artisan.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${suffix++}`;
      }

      const artisan = await tx.artisan.create({
        data: {
          name: application.businessName,
          slug,
          bio: application.bio,
          location: application.location,
          email: application.email,
          phone: application.phone,
          gstNumber: application.gstNumber,
          legalName: application.legalName,
          panNumber: application.panNumber,
          gstRegistered: Boolean(application.gstNumber),
        },
      });

      await tx.user.update({
        where: { id: application.userId },
        data: {
          role: "artisan",
          artisanProfileId: artisan.id,
        },
      });

      const updatedApplication = await tx.artisanApplication.update({
        where: { id: applicationId },
        data: {
          status: "approved",
          reviewedById: reviewerId,
          reviewedAt: new Date(),
        },
      });

      return { application: updatedApplication, artisan };
    });
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to approve application",
    });
  }
}

// ============================================================
// REJECT (admin)
// ============================================================

export async function rejectApplication(
  reviewerId: string,
  applicationId: string,
  reason?: string,
) {
  try {
    const application = await prisma.artisanApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw createAPIError("NOT_FOUND", "Application does not exist");
    }

    if (application.status !== "pending") {
      throw createAPIError(
        "CONFLICT",
        `Application has already been ${application.status}`,
      );
    }

    return await prisma.artisanApplication.update({
      where: { id: applicationId },
      data: {
        status: "rejected",
        reviewedById: reviewerId,
        reviewedAt: new Date(),
        rejectionReason: reason ?? null,
      },
    });
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to reject application",
    });
  }
}
