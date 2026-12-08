-- Add Loyalty redeemedPoints, wishlistIds on CustomerUser, and RestockAlert table

ALTER TABLE "CustomerUser" ADD COLUMN "redeemedPoints" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "CustomerUser" ADD COLUMN "wishlistIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE TABLE "RestockAlert" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "productNameVi" TEXT NOT NULL,
    "customerId" TEXT,
    "customerName" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "note" TEXT,
    "status" TEXT NOT NULL DEFAULT 'waiting',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RestockAlert_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RestockAlert_productId_status_idx" ON "RestockAlert"("productId", "status");
CREATE INDEX "RestockAlert_createdAt_idx" ON "RestockAlert"("createdAt");
