-- Add WarrantyClaim table for Electronic Warranty Lookup & 1-to-1 Exchange Portal (/bao-hanh)

CREATE TABLE "WarrantyClaim" (
    "id" TEXT NOT NULL,
    "claimCode" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "productNameVi" TEXT NOT NULL,
    "customerId" TEXT,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vehicleInfo" TEXT NOT NULL,
    "issueType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "photoUrl" TEXT,
    "preferredBranch" TEXT,
    "status" TEXT NOT NULL DEFAULT 'received',
    "adminResponse" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WarrantyClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WarrantyClaim_claimCode_key" ON "WarrantyClaim"("claimCode");
CREATE INDEX "WarrantyClaim_orderCode_idx" ON "WarrantyClaim"("orderCode");
CREATE INDEX "WarrantyClaim_phone_idx" ON "WarrantyClaim"("phone");
CREATE INDEX "WarrantyClaim_status_createdAt_idx" ON "WarrantyClaim"("status", "createdAt");
