import { z } from "zod";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export const phoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s-]/g, "").replace(/^\+91/, ""))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Enter a valid 10-digit Indian mobile number.",
  });

export const pincodeSchema = z
  .string()
  .trim()
  .refine((val) => /^[1-9]\d{5}$/.test(val), {
    message: "Enter a valid 6-digit Indian pincode.",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(25),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(100),
  customerPhone: phoneSchema,
  customerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .or(z.literal(""))
    .optional()
    .default(""),
  shippingAddress: z.string().trim().min(10, "Enter your complete delivery address.").max(300),
  landmark: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2, "Enter your city.").max(80),
  state: z.string().trim().min(2, "Select your state.").max(80),
  pincode: pincodeSchema,
  giftNote: z.string().trim().max(250).optional().default(""),
  paymentMethod: z.enum(["COD", "RAZORPAY"]).default("COD"),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  website: z.string().max(0).optional(), // honeypot
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty.").max(30),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(5, "Enter your order number.").max(40),
  customerPhone: phoneSchema,
});

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .or(z.literal(""))
    .optional()
    .default(""),
  phone: phoneSchema,
  topic: z.enum(["ORDER_HELP", "CUSTOM_BOUQUET", "BULK_EVENT", "DAMAGED_ITEM", "GENERAL"]),
  orderNumber: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(4, "Enter a brief subject.").max(140),
  message: z.string().trim().min(10, "Tell us a little more so we can help.").max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export const productVariantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2, "SKU is required.").max(60),
  label: z.string().trim().min(1, "Variant label is required.").max(100),
  colorName: z.string().trim().max(40).optional().default(""),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color.")
    .optional()
    .default("#B86B4B"),
  wrapStyle: z.string().trim().max(60).optional().default(""),
  priceRupees: z.coerce.number().min(1, "Price must be at least ₹1.").max(200000),
  stockQty: z.coerce.number().int().min(0, "Stock cannot be negative.").max(100000),
  isActive: z.boolean().optional().default(true),
});

export const productInputSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(140),
  slug: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(3000),
  flowerType: z.string().trim().max(80).optional().default(""),
  occasionTags: z.array(z.string().trim().max(40)).max(12).optional().default([]),
  careInstructions: z.string().trim().max(600).optional().default(""),
  dispatchDays: z.string().trim().max(60).optional().default("2–4 business days"),
  basePriceRupees: z.coerce.number().min(1).max(200000),
  compareAtPriceRupees: z.coerce.number().min(0).max(200000).nullable().optional(),
  categoryId: z.string().min(1, "Select a category."),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).optional().default(3),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  imageUrls: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        altText: z.string().trim().max(180).optional().default(""),
      })
    )
    .max(10)
    .optional()
    .default([]),
  variants: z.array(productVariantInputSchema).min(1, "Add at least one variant.").max(30),
});

export const stockAdjustSchema = z.object({
  variantId: z.string().min(1),
  delta: z.number().int().refine((n) => n !== 0, "Adjustment cannot be zero."),
  reason: z.enum(["RESTOCK", "ADJUSTMENT", "CANCEL_RESTORE", "RTO_RESTORE"]),
  note: z.string().trim().max(200).optional().default(""),
});

export const orderStatusUpdateSchema = z.object({
  orderStatus: z.enum([
    "NEW",
    "COD_CONFIRMED",
    "PACKING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "RTO",
  ]),
  paymentStatus: z
    .enum(["PENDING", "COD_PENDING", "PAID", "FAILED", "REFUNDED"])
    .optional(),
  courierName: z.string().trim().max(80).optional().default(""),
  trackingNumber: z.string().trim().max(80).optional().default(""),
  trackingUrl: z.string().trim().max(300).optional().default(""),
  adminNotes: z.string().trim().max(1000).optional().default(""),
});

export const ticketUpdateSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).optional(),
  replyBody: z.string().trim().max(2000).optional(),
  isInternalNote: z.boolean().optional().default(false),
});

export const settingsUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(100),
  announcementBar: z.string().trim().max(200),
  instagramUrl: z.string().trim().max(300).optional().default(""),
  whatsappNumber: z.string().trim().max(20).optional().default(""),
  supportEmail: z.string().trim().max(120).optional().default(""),
  pinterestUrl: z.string().trim().max(300).optional().default(""),
  youtubeUrl: z.string().trim().max(300).optional().default(""),
  dispatchTimeline: z.string().trim().min(2).max(80),
  deliveryTimeline: z.string().trim().min(2).max(100),
  flatShippingRupees: z.coerce.number().min(0).max(2000),
  freeShippingThresholdRupees: z.coerce.number().min(0).max(50000),
  codEnabled: z.boolean(),
  codFeeRupees: z.coerce.number().min(0).max(500),
  codMinOrderRupees: z.coerce.number().min(0).max(10000),
  codMaxOrderRupees: z.coerce.number().min(0).max(100000),
  razorpayEnabled: z.boolean(),
});
