-- CreateEnum
CREATE TYPE "ArtisanApplicationStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateTable
CREATE TABLE "artisan_applications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "ArtisanApplicationStatus" NOT NULL DEFAULT 'pending',
    "businessName" TEXT NOT NULL,
    "bio" TEXT,
    "location" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "gstNumber" TEXT,
    "legalName" TEXT,
    "panNumber" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "artisan_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "artisan_applications_userId_idx" ON "artisan_applications"("userId");

-- CreateIndex
CREATE INDEX "artisan_applications_status_idx" ON "artisan_applications"("status");

-- AddForeignKey
ALTER TABLE "artisan_applications" ADD CONSTRAINT "artisan_applications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "artisan_applications" ADD CONSTRAINT "artisan_applications_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
