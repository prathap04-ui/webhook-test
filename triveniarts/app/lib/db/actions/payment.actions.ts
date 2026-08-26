import { PaymentStatus, Prisma } from "@/generated/prisma/client"
import { prisma as db } from "../prisma"

export async function getPaymentByOrderId(orderId: string) {
  return db.payment.findUnique({ where: { orderId } })
}

export async function createPayment(data: {
  orderId: string
  provider: string
  providerPaymentId?: string
  method?: string
  amount: number
  currency?: string
  status?: PaymentStatus
  rawResponse?: Prisma.InputJsonValue
}) {
  return db.payment.create({ data })
}

/**
 * Applies a gateway webhook result to the Payment row and mirrors the
 * status onto the parent Order in one transaction, so the two never
 * disagree (e.g. Payment=CAPTURED but Order still PENDING).
 */
export async function recordPaymentResult(
  orderId: string,
  result: {
    status: PaymentStatus
    providerPaymentId?: string
    rawResponse?: Prisma.InputJsonValue
  }
) {
  return db.$transaction(async (tx) => {
    const payment = await tx.payment.update({
      where: { orderId },
      data: {
        status: result.status,
        providerPaymentId: result.providerPaymentId,
        rawResponse: result.rawResponse,
      },
    })

    const orderStatus =
      result.status === "CAPTURED"
        ? "PAID"
        : result.status === "FAILED"
          ? undefined // leave order status alone; let the caller decide (retry vs cancel)
          : undefined

    await tx.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: result.status,
        ...(orderStatus && { status: orderStatus }),
      },
    })

    return payment
  })
}
