-- Incremental D1 migration: add UploadedImage table for live Admin photo uploads (safe to re-run)
CREATE TABLE IF NOT EXISTS "UploadedImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mimeType" TEXT NOT NULL,
    "dataBase64" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
