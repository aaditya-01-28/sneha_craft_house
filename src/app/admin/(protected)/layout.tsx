import React from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin-shell";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();
  return <AdminShell adminName={session.name}>{children}</AdminShell>;
}
