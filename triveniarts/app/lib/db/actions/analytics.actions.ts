"use server"

import { prisma } from "../prisma"

function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * Today's actual collected revenue and order count. "Revenue" now means
 * money actually captured — token advances and balance payments — not the
 * estimated order value, since most orders sit at an unfinished, negotiated
 * price for most of their lifecycle. Excludes CANCELLED and REFUNDED orders.
 */
export async function getTodaySalesStats() {
  const since = startOfToday()

  const [paymentSum, orderCount] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        createdAt: { gte: since },
        status: "CAPTURED",
      },
      _sum: { amount: true },
    }),
    prisma.order.count({
      where: {
        createdAt: { gte: since },
        status: { notIn: ["CANCELLED", "REFUNDED"] },
      },
    }),
  ])

  return {
    totalSales: paymentSum._sum.amount ?? 0, // in paise — actual captured payments only
    orderCount,
  }
}

/** Count of active products at or below the given stock threshold. */
export async function getLowStockCount(threshold = 5) {
  return prisma.product.count({
    where: { isActive: true, stock: { lte: threshold } },
  })
}

/**
 * Conversion rate = distinct sessions that placed an order today ÷ distinct
 * sessions seen today, based on PageView. This is a proxy, not a true
 * session-to-purchase funnel (PageView isn't joined to Order by session id
 * anywhere else in the schema), so it's approximated here as:
 * orders placed today ÷ distinct browsing sessions today.
 * Returns null when there's no traffic data yet, rather than a misleading 0%.
 */
export async function getConversionRateToday() {
  const since = startOfToday()

  const [distinctSessions, ordersToday] = await Promise.all([
    prisma.pageView.findMany({
      where: { createdAt: { gte: since } },
      distinct: ["sessionId"],
      select: { sessionId: true },
    }),
    prisma.order.count({
      where: { createdAt: { gte: since }, status: { notIn: ["CANCELLED", "REFUNDED"] } },
    }),
  ])

  const sessionCount = distinctSessions.length
  if (sessionCount === 0) return null

  return {
    rate: ordersToday / sessionCount,
    sessionCount,
    orderCount: ordersToday,
  }
}

/** Aggregates every admin dashboard stat card in one call. */
export async function getAdminDashboardStats() {
  const [sales, lowStock, conversion] = await Promise.all([
    getTodaySalesStats(),
    getLowStockCount(5),
    getConversionRateToday(),
  ])

  return {
    todaySales: sales.totalSales,
    todayOrders: sales.orderCount,
    lowStockCount: lowStock,
    conversion, // { rate, sessionCount, orderCount } | null
  }
}