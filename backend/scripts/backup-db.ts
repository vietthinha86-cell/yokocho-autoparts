import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { loadProjectEnv } from "../src/envLoader.ts";

loadProjectEnv(true);

const MAX_RETENTION = Math.max(1, Number(process.env.BACKUP_RETENTION_COUNT ?? 14));

async function runBackup(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("DATABASE_URL chưa được thiết lập. Không thể chạy backup PostgreSQL.");
    process.exitCode = 1;
    return;
  }

  const backupDir = path.resolve(import.meta.dirname, "../backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const prisma = new PrismaClient();
  try {
    const [
      products,
      fitments,
      combos,
      orders,
      reviews,
      customers,
      vouchers,
      bookings,
      inventoryLogs,
    ] = await Promise.all([
      prisma.product.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.vehicleFitment.findMany(),
      prisma.vehicleBuildCombo.findMany(),
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.productReview.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.customerUser.findMany({
        select: {
          id: true,
          fullName: true,
          phone: true,
          email: true,
          shippingAddress: true,
          garageVehiclesJson: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.voucher.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.installationBooking.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.dailyInventoryLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
    ]);

    const now = new Date();
    const stamp = now
      .toISOString()
      .replace(/[:.]/g, "-")
      .replace("T", "_")
      .slice(0, 19);
    const filename = `yokocho-backup-${stamp}.json`;
    const filePath = path.join(backupDir, filename);

    const payload = {
      schemaVersion: "0004_vouchers_bookings",
      exportedAt: now.toISOString(),
      counts: {
        products: products.length,
        fitments: fitments.length,
        combos: combos.length,
        orders: orders.length,
        reviews: reviews.length,
        customers: customers.length,
        vouchers: vouchers.length,
        bookings: bookings.length,
        inventoryLogs: inventoryLogs.length,
      },
      data: {
        products,
        fitments,
        combos,
        orders,
        reviews,
        customers,
        vouchers,
        bookings,
        inventoryLogs,
      },
    };

    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");

    // Prune older snapshots beyond MAX_RETENTION
    const existing = fs
      .readdirSync(backupDir)
      .filter((f) => f.startsWith("yokocho-backup-") && f.endsWith(".json"))
      .sort()
      .reverse();
    for (const stale of existing.slice(MAX_RETENTION)) {
      fs.rmSync(path.join(backupDir, stale), { force: true });
    }

    const sizeKb = Math.max(1, Math.round(fs.statSync(filePath).size / 1024));
    console.log(
      `==> Backup PostgreSQL OK: ${filename} (${sizeKb} KB) | orders=${orders.length}, bookings=${bookings.length}, vouchers=${vouchers.length}, products=${products.length}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

runBackup().catch((err) => {
  console.error("Backup thất bại:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
