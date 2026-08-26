import { prisma } from "../lib/prisma";
import { createAPIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import { ArtisanCreateSchema } from "@paprflare/core/client1";
import type { Artisan } from "@paprflare/core/client1";

export async function getAllArtisans(): Promise<Artisan[]> {
  try {
    const artisans = await prisma.artisan.findMany({
      orderBy: { createdAt: "desc" },
    });

    return artisans;
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to fetch artisans",
    });
  }
}

export async function getArtisan(id: string): Promise<Artisan> {
  const artisan = await prisma.artisan
    .findUnique({ where: { id } })
    .catch((error) => {
      throw mapPrismaError(error, {
        fallbackMessage: "Failed to fetch artisan",
      });
    });

  if (!artisan) {
    throw createAPIError("ARTISAN_NOT_FOUND", "Artisan does not exist");
  }

  return artisan;
}

export async function getArtisanBySlug(slug: string): Promise<Artisan> {
  const artisan = await prisma.artisan
    .findUnique({ where: { slug } })
    .catch((error) => {
      throw mapPrismaError(error, {
        fallbackMessage: "Failed to fetch artisan",
      });
    });

  if (!artisan) {
    throw createAPIError("ARTISAN_NOT_FOUND", "Artisan does not exist");
  }

  return artisan;
}

export async function createArtisan(input: unknown): Promise<Artisan> {
  const parsed = ArtisanCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Invalid artisan input",
      parsed.error.flatten(),
    );
  }

  try {
    return await prisma.artisan.create({ data: parsed.data });
  } catch (error) {
    const mapped = mapPrismaError(error, {
      fallbackMessage: "Failed to create artisan",
    });
    // disambiguate which unique field collided (gstNumber vs slug)
    if (mapped.code === "CONFLICT" && parsed.data.gstNumber) {
      throw createAPIError(
        "DUPLICATE_GST_NUMBER",
        "An artisan with this GST number already exists",
      );
    }
    throw mapped;
  }
}

export async function updateArtisan(
  id: string,
  input: unknown,
): Promise<Artisan> {
  const parsed = ArtisanCreateSchema.partial().safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Invalid artisan input",
      parsed.error.flatten(),
    );
  }

  try {
    return await prisma.artisan.update({ where: { id }, data: parsed.data });
  } catch (error) {
    const mapped = mapPrismaError(error, {
      fallbackMessage: "Failed to update artisan",
    });
    if (mapped.code === "NOT_FOUND") {
      throw createAPIError("ARTISAN_NOT_FOUND", "Artisan does not exist");
    }
    throw mapped;
  }
}

export async function deleteArtisan(id: string): Promise<void> {
  try {
    await prisma.artisan.delete({ where: { id } });
  } catch (error) {
    const mapped = mapPrismaError(error, {
      fallbackMessage: "Failed to delete artisan",
    });
    if (mapped.code === "NOT_FOUND") {
      throw createAPIError("ARTISAN_NOT_FOUND", "Artisan does not exist");
    }
    throw mapped;
  }
}
