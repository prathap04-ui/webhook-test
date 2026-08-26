/*
  Warnings:

  - A unique constraint covering the columns `[artisanProfileId]` on the table `user` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "session" ADD COLUMN     "impersonatedBy" TEXT;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "artisanProfileId" TEXT,
ADD COLUMN     "banExpires" TIMESTAMP(3),
ADD COLUMN     "banReason" TEXT,
ADD COLUMN     "banned" BOOLEAN DEFAULT false,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'user';

-- CreateIndex
CREATE UNIQUE INDEX "user_artisanProfileId_key" ON "user"("artisanProfileId");

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_artisanProfileId_fkey" FOREIGN KEY ("artisanProfileId") REFERENCES "artisans"("id") ON DELETE SET NULL ON UPDATE CASCADE;
