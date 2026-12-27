import { prisma } from "@/lib/prisma";

export interface StoreSettings {
  businessName: string;
  announcementBar: string;
  instagramUrl: string;
  whatsappNumber: string;
  supportEmail: string;
  pinterestUrl: string;
  youtubeUrl: string;
  dispatchTimeline: string;
  deliveryTimeline: string;
  flatShippingPaise: number;
  freeShippingThresholdPaise: number;
  codEnabled: boolean;
  codFeePaise: number;
  codMinOrderPaise: number;
  codMaxOrderPaise: number;
  razorpayEnabled: boolean;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  businessName: "Sneha's Craft House",
  announcementBar: "PAN India Delivery • Cash on Delivery Available • Free Shipping Above ₹999",
  instagramUrl: "",
  whatsappNumber: "919241772268",
  supportEmail: "hello@snehascrafthouse.in",
  pinterestUrl: "",
  youtubeUrl: "",
  dispatchTimeline: "2–4 business days",
  deliveryTimeline: "5–8 business days across India",
  flatShippingPaise: 7900, // ₹79
  freeShippingThresholdPaise: 99900, // ₹999
  codEnabled: true,
  codFeePaise: 4900, // ₹49
  codMinOrderPaise: 29900, // ₹299
  codMaxOrderPaise: 500000, // ₹5,000
  razorpayEnabled: false,
};

function parseBoolean(val: string | undefined, fallback: boolean): boolean {
  if (val === undefined) return fallback;
  return val === "true";
}

function parseIntSafe(val: string | undefined, fallback: number): number {
  if (val === undefined) return fallback;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    const rows = await prisma.storeSetting.findMany();
    const map = new Map(rows.map((row) => [row.key, row.value]));

    return {
      businessName: map.get("businessName") ?? DEFAULT_SETTINGS.businessName,
      announcementBar: map.get("announcementBar") ?? DEFAULT_SETTINGS.announcementBar,
      instagramUrl: map.get("instagramUrl") ?? DEFAULT_SETTINGS.instagramUrl,
      whatsappNumber: map.get("whatsappNumber") ?? DEFAULT_SETTINGS.whatsappNumber,
      supportEmail: map.get("supportEmail") ?? DEFAULT_SETTINGS.supportEmail,
      pinterestUrl: map.get("pinterestUrl") ?? DEFAULT_SETTINGS.pinterestUrl,
      youtubeUrl: map.get("youtubeUrl") ?? DEFAULT_SETTINGS.youtubeUrl,
      dispatchTimeline: map.get("dispatchTimeline") ?? DEFAULT_SETTINGS.dispatchTimeline,
      deliveryTimeline: map.get("deliveryTimeline") ?? DEFAULT_SETTINGS.deliveryTimeline,
      flatShippingPaise: parseIntSafe(
        map.get("flatShippingPaise"),
        DEFAULT_SETTINGS.flatShippingPaise
      ),
      freeShippingThresholdPaise: parseIntSafe(
        map.get("freeShippingThresholdPaise"),
        DEFAULT_SETTINGS.freeShippingThresholdPaise
      ),
      codEnabled: parseBoolean(map.get("codEnabled"), DEFAULT_SETTINGS.codEnabled),
      codFeePaise: parseIntSafe(map.get("codFeePaise"), DEFAULT_SETTINGS.codFeePaise),
      codMinOrderPaise: parseIntSafe(
        map.get("codMinOrderPaise"),
        DEFAULT_SETTINGS.codMinOrderPaise
      ),
      codMaxOrderPaise: parseIntSafe(
        map.get("codMaxOrderPaise"),
        DEFAULT_SETTINGS.codMaxOrderPaise
      ),
      razorpayEnabled:
        process.env.RAZORPAY_ENABLED === "true" &&
        parseBoolean(map.get("razorpayEnabled"), DEFAULT_SETTINGS.razorpayEnabled),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function calculateOrderTotals(
  subtotalPaise: number,
  paymentMethod: "COD" | "RAZORPAY",
  settings: StoreSettings
) {
  const shippingPaise =
    subtotalPaise >= settings.freeShippingThresholdPaise ? 0 : settings.flatShippingPaise;
  const codFeePaise = paymentMethod === "COD" ? settings.codFeePaise : 0;
  const totalPaise = subtotalPaise + shippingPaise + codFeePaise;
  return { subtotalPaise, shippingPaise, codFeePaise, totalPaise };
}
