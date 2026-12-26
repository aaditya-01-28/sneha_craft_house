import { readFileSync, writeFileSync } from "fs";
import { PrismaClient } from "@prisma/client";

// Strip UTF-8 BOM from schema.sql if PowerShell 5.1 added one
const schemaPath = "prisma/d1/schema.sql";
const rawSchema = readFileSync(schemaPath, "utf8").replace(/^\uFEFF/, "");
writeFileSync(schemaPath, rawSchema, "utf8");

function sqlVal(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") return String(v);
  if (v instanceof Date) return `'${v.toISOString()}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

function insertRows(table, rows, columns) {
  if (!rows.length) return [];
  const colList = columns.map((c) => `"${c}"`).join(", ");
  return rows.map((row) => {
    const vals = columns.map((c) => sqlVal(row[c])).join(", ");
    return `INSERT OR IGNORE INTO "${table}" (${colList}) VALUES (${vals});`;
  });
}

const prisma = new PrismaClient();

async function main() {
  const [adminUsers, settings, categories, products, images, variants, tickets] =
    await Promise.all([
      prisma.user.findMany({ where: { role: "ADMIN" } }),
      prisma.storeSetting.findMany(),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
      prisma.productImage.findMany({ where: { product: { isActive: true } }, orderBy: { sortOrder: "asc" } }),
      prisma.productVariant.findMany({ where: { product: { isActive: true } }, orderBy: { createdAt: "asc" } }),
      prisma.supportTicket.findMany({ where: { ticketNumber: "TKT-DEMO1" } }),
    ]);

  const lines = [
    "-- Catalog & Settings seed data for Sneha's Craft House (Cloudflare D1)",
    "-- Contains NO passwords or secrets. Safe to commit.",
    "-- Idempotent: safe to re-run (uses INSERT OR IGNORE)",
    "",
    ...insertRows("StoreSetting", settings, ["key", "value", "updatedAt"]),
    "",
    ...insertRows("Category", categories, [
      "id",
      "name",
      "slug",
      "description",
      "imageUrl",
      "sortOrder",
      "isActive",
      "createdAt",
      "updatedAt",
    ]),
    "",
    ...insertRows("Product", products, [
      "id",
      "title",
      "slug",
      "description",
      "flowerType",
      "occasionTags",
      "careInstructions",
      "dispatchDays",
      "basePricePaise",
      "compareAtPricePaise",
      "isFeatured",
      "isActive",
      "lowStockThreshold",
      "categoryId",
      "metaTitle",
      "metaDescription",
      "createdAt",
      "updatedAt",
    ]),
    "",
    ...insertRows("ProductImage", images, [
      "id",
      "productId",
      "url",
      "altText",
      "sortOrder",
      "isPrimary",
      "createdAt",
    ]),
    "",
    ...insertRows("ProductVariant", variants, [
      "id",
      "productId",
      "sku",
      "label",
      "colorName",
      "colorHex",
      "wrapStyle",
      "pricePaise",
      "stockQty",
      "isActive",
      "createdAt",
      "updatedAt",
    ]),
    "",
    ...insertRows("SupportTicket", tickets, [
      "id",
      "ticketNumber",
      "name",
      "email",
      "phone",
      "topic",
      "orderNumber",
      "subject",
      "message",
      "status",
      "priority",
      "createdAt",
      "updatedAt",
    ]),
    "",
  ];

  writeFileSync("prisma/d1/seed.sql", lines.join("\n"), "utf8");
  console.log(
    `Exported D1 seed.sql (no secrets): ${settings.length} settings, ${categories.length} categories, ${products.length} products, ${images.length} images, ${variants.length} variants, ${tickets.length} demo ticket.`
  );
  // Write local-only admin seed SQL (gitignored via .gitignore)
  if (adminUsers.length > 0) {
    const adminLines = [
      "-- Local-only admin user seed (DO NOT COMMIT)",
      ...insertRows("User", adminUsers, [
        "id",
        "name",
        "email",
        "phone",
        "passwordHash",
        "role",
        "createdAt",
        "updatedAt",
      ]),
      "",
    ];
    writeFileSync("prisma/d1/seed-admin.local.sql", adminLines.join("\n"), "utf8");
    console.log("Exported gitignored prisma/d1/seed-admin.local.sql for one-time D1 import.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
