import React from "react";
import { getStoreSettings } from "@/lib/settings";
import { AdminSettingsClient } from "@/components/admin-settings-client";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();
  return <AdminSettingsClient initial={settings} />;
}
