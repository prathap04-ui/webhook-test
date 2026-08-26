import { Prisma } from "@/generated/prisma/client";
import { APIError, createAPIError } from "@paprflare/core";

/**
 * Maps a Prisma error to a typed APIError. Falls back to a generic
 * DATABASE_ERROR for anything unrecognized. Call this from the catch
 * block of any db-package action instead of hand-rolling DATABASE_ERROR
 * everywhere — it preserves the specific meaning (duplicate, not found,
 * bad reference) instead of flattening everything to one code.
 *
 * Usage:
 *   } catch (error) {
 *     if (error instanceof APIError) throw error;
 *     throw mapPrismaError(error, { fallbackMessage: "Failed to create product" });
 *   }
 */
export function mapPrismaError(
  error: unknown,
  opts: { fallbackMessage: string } = {
    fallbackMessage: "Database operation failed",
  },
): APIError {
  if (error instanceof APIError) return error;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002": {
        // unique constraint violation
        const target = (error.meta?.target as string[] | undefined)?.join(", ");
        return createAPIError(
          "CONFLICT",
          target
            ? `A record with this ${target} already exists`
            : "Duplicate record",
          { fields: error.meta?.target },
        );
      }
      case "P2025": {
        // record required but not found (e.g. update/delete on missing row)
        return createAPIError("NOT_FOUND", "Record not found", error.meta);
      }
      case "P2003": {
        // foreign key constraint failure (e.g. artisanId points nowhere)
        return createAPIError(
          "BAD_REQUEST",
          "Referenced record does not exist",
          { field: error.meta?.field_name },
        );
      }
      case "P2014": {
        // required relation violation (deleting a record others depend on)
        return createAPIError(
          "CONFLICT",
          "This record is still referenced by other data and cannot be deleted",
          error.meta,
        );
      }
      default:
        return createAPIError(
          "DATABASE_ERROR",
          `${opts.fallbackMessage} (${error.code})`,
          error.meta,
        );
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return createAPIError(
      "VALIDATION_ERROR",
      "Invalid data shape provided to the database",
    );
  }

  console.error(opts.fallbackMessage, error);
  return createAPIError(
    "DATABASE_ERROR",
    opts.fallbackMessage,
    error instanceof Error ? error.message : undefined,
  );
}
