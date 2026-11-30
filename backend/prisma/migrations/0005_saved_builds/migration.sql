-- Add SavedBuild table for interactive Night Garage Configurator (/build-xe)

CREATE TABLE "SavedBuild" (
    "id" TEXT NOT NULL,
    "shareCode" TEXT NOT NULL,
    "customerId" TEXT,
    "title" TEXT NOT NULL,
    "vehicleMake" TEXT NOT NULL,
    "vehicleModel" TEXT NOT NULL,
    "vehicleYear" TEXT NOT NULL,
    "drivingStyle" TEXT NOT NULL,
    "slotItemsJson" JSONB NOT NULL,
    "subtotalVnd" INTEGER NOT NULL,
    "discountPct" INTEGER NOT NULL DEFAULT 0,
    "totalVnd" INTEGER NOT NULL,
    "totalWatts" INTEGER NOT NULL DEFAULT 0,
    "totalLumens" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedBuild_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SavedBuild_shareCode_key" ON "SavedBuild"("shareCode");
CREATE INDEX "SavedBuild_customerId_idx" ON "SavedBuild"("customerId");
CREATE INDEX "SavedBuild_createdAt_idx" ON "SavedBuild"("createdAt");
