import { z } from "zod";

// ============================================================
// BASE ERROR CLASS
// ============================================================

export class APIError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(params: {
    code: string;
    message: string;
    status: number;
    details?: unknown;
  }) {
    super(params.message);
    this.name = "APIError";
    this.code = params.code;
    this.status = params.status;
    this.details = params.details;

    // maintain proper stack trace (V8 only, e.g. Node.js)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }

    // fix prototype chain when targeting ES5 or using certain bundlers
    Object.setPrototypeOf(this, APIError.prototype);
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      status: this.status,
      details: this.details,
    };
  }
}

// ============================================================
// ERROR CODE CATALOG (zod-defined, single source of truth)
// ============================================================

export const ErrorCode = z.enum([
  // ---- Auth ----
  "UNAUTHORIZED",
  "INVALID_CREDENTIALS",
  "SESSION_EXPIRED",
  "EMAIL_NOT_VERIFIED",
  "FORBIDDEN",
  "ACCOUNT_LOCKED",
  "INVALID_TOKEN",

  // ---- Validation / request ----
  "VALIDATION_ERROR",
  "INVALID_INPUT",
  "MISSING_FIELD",
  "BAD_REQUEST",

  // ---- Product / catalog ----
  "PRODUCT_NOT_FOUND",
  "PRODUCT_OUT_OF_STOCK",
  "PRODUCT_UNAVAILABLE",
  "INVALID_PRODUCT_CATEGORY",
  "DUPLICATE_SLUG",

  // ---- Cart ----
  "CART_NOT_FOUND",
  "CART_ITEM_NOT_FOUND",
  "CART_EMPTY",
  "CART_QUANTITY_EXCEEDS_STOCK",
  "CART_ITEM_LIMIT_REACHED",

  // ---- Wishlist ----
  "WISHLIST_NOT_FOUND",
  "WISHLIST_ITEM_NOT_FOUND",
  "WISHLIST_ITEM_ALREADY_EXISTS",

  // ---- Order ----
  "ORDER_NOT_FOUND",
  "ORDER_ALREADY_CANCELLED",
  "ORDER_ALREADY_DELIVERED",
  "ORDER_CANNOT_BE_CANCELLED",
  "ORDER_STATUS_TRANSITION_INVALID",
  "EMPTY_ORDER_ITEMS",
  "SHIPPING_ADDRESS_INVALID",
  "PINCODE_NOT_SERVICEABLE",

  // ---- Payment ----
  "PAYMENT_FAILED",
  "PAYMENT_PENDING",
  "PAYMENT_ALREADY_COMPLETED",
  "PAYMENT_REFUND_FAILED",
  "PAYMENT_GATEWAY_ERROR",
  "PAYMENT_AMOUNT_MISMATCH",

  // ---- Artisan ----
  "ARTISAN_NOT_FOUND",
  "ARTISAN_ALREADY_EXISTS",
  "INVALID_GST_NUMBER",
  "INVALID_PAN_NUMBER",
  "DUPLICATE_GST_NUMBER",

  // ---- User ----
  "USER_NOT_FOUND",
  "USER_ALREADY_EXISTS",
  "EMAIL_ALREADY_IN_USE",

  // ---- Rate limiting / infra ----
  "RATE_LIMITED",
  "TOO_MANY_REQUESTS",
  "SERVICE_UNAVAILABLE",
  "DATABASE_ERROR",
  "INTERNAL_SERVER_ERROR",
  "NOT_FOUND",
  "CONFLICT",
  "TIMEOUT",
]);

export type ErrorCodeType = z.infer<typeof ErrorCode>;

// ============================================================
// STATUS CODE MAP (derives HTTP status per error code)
// ============================================================

const ErrorStatusMap: Record<ErrorCodeType, number> = {
  // Auth — 401/403
  UNAUTHORIZED: 401,
  INVALID_CREDENTIALS: 401,
  SESSION_EXPIRED: 401,
  EMAIL_NOT_VERIFIED: 403,
  FORBIDDEN: 403,
  ACCOUNT_LOCKED: 403,
  INVALID_TOKEN: 401,

  // Validation — 400
  VALIDATION_ERROR: 400,
  INVALID_INPUT: 400,
  MISSING_FIELD: 400,
  BAD_REQUEST: 400,

  // Product — 404/400/409
  PRODUCT_NOT_FOUND: 404,
  PRODUCT_OUT_OF_STOCK: 409,
  PRODUCT_UNAVAILABLE: 409,
  INVALID_PRODUCT_CATEGORY: 400,
  DUPLICATE_SLUG: 409,

  // Cart — 404/400/409
  CART_NOT_FOUND: 404,
  CART_ITEM_NOT_FOUND: 404,
  CART_EMPTY: 400,
  CART_QUANTITY_EXCEEDS_STOCK: 409,
  CART_ITEM_LIMIT_REACHED: 409,

  // Wishlist — 404/409
  WISHLIST_NOT_FOUND: 404,
  WISHLIST_ITEM_NOT_FOUND: 404,
  WISHLIST_ITEM_ALREADY_EXISTS: 409,

  // Order — 404/400/409
  ORDER_NOT_FOUND: 404,
  ORDER_ALREADY_CANCELLED: 409,
  ORDER_ALREADY_DELIVERED: 409,
  ORDER_CANNOT_BE_CANCELLED: 409,
  ORDER_STATUS_TRANSITION_INVALID: 409,
  EMPTY_ORDER_ITEMS: 400,
  SHIPPING_ADDRESS_INVALID: 400,
  PINCODE_NOT_SERVICEABLE: 422,

  // Payment — 402/409/502
  PAYMENT_FAILED: 402,
  PAYMENT_PENDING: 402,
  PAYMENT_ALREADY_COMPLETED: 409,
  PAYMENT_REFUND_FAILED: 502,
  PAYMENT_GATEWAY_ERROR: 502,
  PAYMENT_AMOUNT_MISMATCH: 409,

  // Artisan — 404/409/400
  ARTISAN_NOT_FOUND: 404,
  ARTISAN_ALREADY_EXISTS: 409,
  INVALID_GST_NUMBER: 400,
  INVALID_PAN_NUMBER: 400,
  DUPLICATE_GST_NUMBER: 409,

  // User — 404/409
  USER_NOT_FOUND: 404,
  USER_ALREADY_EXISTS: 409,
  EMAIL_ALREADY_IN_USE: 409,

  // Infra — 429/503/500/404/409/408
  RATE_LIMITED: 429,
  TOO_MANY_REQUESTS: 429,
  SERVICE_UNAVAILABLE: 503,
  DATABASE_ERROR: 500,
  INTERNAL_SERVER_ERROR: 500,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TIMEOUT: 408,
};

// ============================================================
// FACTORY — construct an APIError from just a code
// ============================================================

export function createAPIError(
  code: ErrorCodeType,
  message?: string,
  details?: unknown,
): APIError {
  return new APIError({
    code,
    message: message ?? code.replace(/_/g, " ").toLowerCase(),
    status: ErrorStatusMap[code],
    details,
  });
}

// ============================================================
// OPTIONAL: zod schema for error response payloads
// (useful for validating error shapes coming back from an API)
// ============================================================

export const ErrorResponseSchema = z.object({
  name: z.string(),
  code: ErrorCode,
  message: z.string(),
  status: z.number().int(),
  details: z.unknown().optional(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
