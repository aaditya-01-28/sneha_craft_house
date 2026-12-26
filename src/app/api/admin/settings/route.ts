import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { settingsUpdateSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your settings.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;
  const pairs: Array<[string, string]> = [
    ["businessName", d.businessName],
    ["announcementBar", d.announcementBar],
    ["instagramUrl", d.instagramUrl],
    ["whatsappNumber", d.whatsappNumber],
    ["supportEmail", d.supportEmail],
    ["pinterestUrl", d.pinterestUrl],
    ["youtubeUrl", d.youtubeUrl],
    ["dispatchTimeline", d.dispatchTimeline],
    ["deliveryTimeline", d.deliveryTimeline],
    ["flatShippingPaise", String(Math.round(d.flatShippingRupees * 100))],
    ["freeShippingThresholdPaise", String(Math.round(d.freeShippingThresholdRupees * 100))],
    ["codEnabled", String(d.codEnabled)],
    ["codFeePaise", String(Math.round(d.codFeeRupees * 100))],
    ["codMinOrderPaise", String(Math.round(d.codMinOrderRupees * 100))],
    ["codMaxOrderPaise", String(Math.round(d.codMaxOrderRupees * 100))],
    ["razorpayEnabled", String(d.razorpayEnabled)],
  ];

  await prisma.$transaction([
    ...pairs.map(([key, value]) =>
      prisma.storeSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    ),
    prisma.auditLog.create({
      data: {
        adminUserId: auth.session.sub,
        action: "SETTINGS_UPDATE",
        entityType: "StoreSetting",
        entityId: "global",
        summary: "Updated store shipping, COD, and social settings",
      },
    }),
  ]);

  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}
