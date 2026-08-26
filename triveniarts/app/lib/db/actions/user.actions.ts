import { Prisma } from "../../generated/prisma";
import { db } from "../db";

export async function getUserById(id: string) {
  return db.user.findUnique({ where: { id } });
}

export async function getUserByEmail(email: string) {
  return db.user.findUnique({ where: { email } });
}

export async function updateUser(id: string, data: Prisma.UserUpdateInput) {
  return db.user.update({ where: { id }, data });
}

export async function deleteUser(id: string) {
  return db.user.delete({ where: { id } });
}

/** Full profile for account pages: recent orders, address count, wishlist count. */
export async function getUserProfileSummary(id: string) {
  const [user, orderCount, addressCount, wishlistCount] = await Promise.all([
    db.user.findUnique({ where: { id } }),
    db.order.count({ where: { userId: id } }),
    db.address.count({ where: { userId: id } }),
    db.wishlistItem.count({ where: { userId: id } }),
  ]);

  if (!user) return null;

  return { user, orderCount, addressCount, wishlistCount };
}
