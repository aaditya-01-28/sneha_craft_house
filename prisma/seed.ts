import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@snehascrafthouse.in";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe@2026!";
  const adminName = process.env.ADMIN_NAME || "Sneha";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  const defaultSettings: Array<[string, string]> = [
    ["businessName", "Sneha's Craft House"],
    [
      "announcementBar",
      "PAN India Delivery • Cash on Delivery Available • Free Shipping Above ₹999",
    ],
    ["instagramUrl", ""],
    ["whatsappNumber", ""],
    ["supportEmail", "hello@snehascrafthouse.in"],
    ["pinterestUrl", ""],
    ["youtubeUrl", ""],
    ["dispatchTimeline", "2–4 business days"],
    ["deliveryTimeline", "5–8 business days across India"],
    ["flatShippingPaise", "7900"],
    ["freeShippingThresholdPaise", "99900"],
    ["codEnabled", "true"],
    ["codFeePaise", "4900"],
    ["codMinOrderPaise", "29900"],
    ["codMaxOrderPaise", "500000"],
    ["razorpayEnabled", "false"],
  ];

  for (const [key, value] of defaultSettings) {
    await prisma.storeSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  const categoriesData = [
    {
      name: "Bouquets",
      slug: "bouquets",
      description: "Everlasting velvet chenille flower bouquets wrapped and ribbon-tied for gifting.",
      sortOrder: 1,
    },
    {
      name: "Flower Pots",
      slug: "flower-pots",
      description: "Mini potted pipe cleaner tulips, daisies, and sunflowers for desks and shelves.",
      sortOrder: 2,
    },
    {
      name: "Flower Stems",
      slug: "flower-stems",
      description: "Individual handcrafted stems to mix, match, and style in your own vase.",
      sortOrder: 3,
    },
    {
      name: "Flower Lamps",
      slug: "flower-lamps",
      description: "Warm ambient floral lamps crafted with glowing LED petals and sturdy bases.",
      sortOrder: 4,
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      description: "Artisanal botanical frames, table centerpieces, and everlasting shelf accents.",
      sortOrder: 5,
    },
    {
      name: "Kitchen",
      slug: "kitchen",
      description: "Handcrafted floral kitchen accents, fridge magnets, coasters & cute charms.",
      sortOrder: 6,
    },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  const productsData = [
    {
      title: "Blush Tulip Keepsake Bouquet",
      slug: "blush-tulip-keepsake-bouquet",
      description:
        "A soft hand-twisted bouquet of velvety pipe cleaner tulips arranged with eucalyptus-style chenille leaves, wrapped in crisp kraft & cream paper with a satin ribbon. Zero wilting, zero watering — built to brighten desks and gift boxes for years.",
      flowerType: "Tulip",
      occasionTags: JSON.stringify(["Birthday", "Anniversary", "Gift"]),
      basePricePaise: 69900,
      compareAtPricePaise: 84900,
      isFeatured: true,
      categorySlug: "bouquets",
      images: [
        { url: "placeholder:bouquet", altText: "Blush Tulip Keepsake Bouquet" },
      ],
      variants: [
        {
          sku: "SCH-BQ-TLP-5P",
          label: "Blush Pink / 5 Stems",
          colorName: "Blush Pink",
          colorHex: "#D9A894",
          wrapStyle: "Kraft Paper",
          pricePaise: 69900,
          stockQty: 12,
        },
        {
          sku: "SCH-BQ-TLP-9P",
          label: "Blush Pink / 9 Stems",
          colorName: "Blush Pink",
          colorHex: "#D9A894",
          wrapStyle: "Cream Korean Wrap",
          pricePaise: 114900,
          stockQty: 6,
        },
        {
          sku: "SCH-BQ-TLP-5T",
          label: "Terracotta Rose / 5 Stems",
          colorName: "Terracotta",
          colorHex: "#B86B4B",
          wrapStyle: "Kraft Paper",
          pricePaise: 69900,
          stockQty: 8,
        },
      ],
    },
    {
      title: "Golden Sunflower Smile Bouquet",
      slug: "golden-sunflower-smile-bouquet",
      description:
        "Hand-curled sunflower petals paired with tiny cream daisies and sage foliage. A cheerful gift for graduations, best friends, and warm housewarmings.",
      flowerType: "Sunflower",
      occasionTags: JSON.stringify(["Graduation", "Friendship", "Birthday"]),
      basePricePaise: 79900,
      compareAtPricePaise: 99900,
      isFeatured: true,
      categorySlug: "bouquets",
      images: [
        { url: "placeholder:bouquet-sun", altText: "Golden Sunflower Smile Bouquet" },
      ],
      variants: [
        {
          sku: "SCH-BQ-SUN-3",
          label: "3 Sunflowers + Daisies",
          colorName: "Marigold",
          colorHex: "#C98A3C",
          wrapStyle: "Cream Wrap",
          pricePaise: 79900,
          stockQty: 10,
        },
        {
          sku: "SCH-BQ-SUN-5",
          label: "5 Sunflowers + Fairy Lights",
          colorName: "Marigold",
          colorHex: "#C98A3C",
          wrapStyle: "Scalloped Ivory Wrap",
          pricePaise: 129900,
          stockQty: 4,
        },
      ],
    },
    {
      title: "Desk Daisy Ceramic-Style Pot",
      slug: "desk-daisy-mini-pot",
      description:
        "A charming compact pot holding handcrafted white-and-buttercup daisies with soft green leaves. Perfectly sized for work desks, study corners, and bedside shelves.",
      flowerType: "Daisy",
      occasionTags: JSON.stringify(["Desk Decor", "Housewarming", "Thank You"]),
      basePricePaise: 44900,
      compareAtPricePaise: 54900,
      isFeatured: true,
      categorySlug: "flower-pots",
      images: [
        { url: "placeholder:pot", altText: "Desk Daisy Mini Pot" },
      ],
      variants: [
        {
          sku: "SCH-PT-DSY-IV",
          label: "Ivory Daisy / Terracotta Pot",
          colorName: "Ivory",
          colorHex: "#EAE2D3",
          wrapStyle: "Mini Pot",
          pricePaise: 44900,
          stockQty: 14,
        },
        {
          sku: "SCH-PT-DSY-SG",
          label: "Sage Tulip / Terracotta Pot",
          colorName: "Sage",
          colorHex: "#6E8068",
          wrapStyle: "Mini Pot",
          pricePaise: 47900,
          stockQty: 2, // triggers low-stock alert in admin
        },
      ],
    },
    {
      title: "Single Twisted Velvet Rose Stem",
      slug: "single-twisted-velvet-rose-stem",
      description:
        "Build your own bouquet or fill a slim bud vase with our individually crafted velvet rose stems. Bendable inner wire lets you shape the exact height and tilt.",
      flowerType: "Rose",
      occasionTags: JSON.stringify(["DIY Bouquet", "Date Night", "Gift Add-On"]),
      basePricePaise: 14900,
      compareAtPricePaise: null,
      isFeatured: false,
      categorySlug: "flower-stems",
      images: [
        { url: "placeholder:stem", altText: "Single Twisted Velvet Rose Stem" },
      ],
      variants: [
        {
          sku: "SCH-ST-RSE-TR",
          label: "Terracotta Red",
          colorName: "Terracotta Red",
          colorHex: "#9E4738",
          wrapStyle: "Single Stem",
          pricePaise: 14900,
          stockQty: 30,
        },
        {
          sku: "SCH-ST-RSE-PK",
          label: "Dusty Blush",
          colorName: "Dusty Blush",
          colorHex: "#D4A194",
          wrapStyle: "Single Stem",
          pricePaise: 14900,
          stockQty: 24,
        },
        {
          sku: "SCH-ST-RSE-CR",
          label: "Warm Cream",
          colorName: "Warm Cream",
          colorHex: "#E8DFCF",
          wrapStyle: "Single Stem",
          pricePaise: 14900,
          stockQty: 18,
        },
      ],
    },
    {
      title: "Glowing Tulip Night Flower Lamp",
      slug: "glowing-tulip-night-flower-lamp",
      description:
        "A dreamy handcrafted flower lamp pairing translucent-effect velvet petals with warm-white LED lights inside a wooden-finish base. Creates a cozy evening glow for bedrooms and gifting.",
      flowerType: "Tulip",
      occasionTags: JSON.stringify(["Birthday", "Bedroom Decor", "Anniversary"]),
      basePricePaise: 99900,
      compareAtPricePaise: 129900,
      isFeatured: true,
      categorySlug: "flower-lamps",
      images: [
        { url: "placeholder:lamp", altText: "Glowing Tulip Night Flower Lamp" },
      ],
      variants: [
        {
          sku: "SCH-LP-TLP-PK",
          label: "Blush Pink (Warm LED)",
          colorName: "Blush Pink",
          colorHex: "#D9A894",
          wrapStyle: "Glass Dome + Wood Base",
          pricePaise: 99900,
          stockQty: 7,
        },
        {
          sku: "SCH-LP-TLP-SG",
          label: "Sage & Cream (Warm LED)",
          colorName: "Sage",
          colorHex: "#6E8068",
          wrapStyle: "Glass Dome + Wood Base",
          pricePaise: 99900,
          stockQty: 3,
        },
      ],
    },
    {
      title: "Botanical Table Centerpiece Ring",
      slug: "botanical-table-centerpiece",
      description:
        "An evergreen floral wreath centerpiece crafted from mixed chenille blossoms and sage leaves. Brings tactile warmth to coffee tables, entryway consoles, and dining settings.",
      flowerType: "Mixed Botanicals",
      occasionTags: JSON.stringify(["Housewarming", "Home Decor", "Festive"]),
      basePricePaise: 89900,
      compareAtPricePaise: 109900,
      isFeatured: false,
      categorySlug: "home-decor",
      images: [
        { url: "placeholder:decor", altText: "Botanical Table Centerpiece" },
      ],
      variants: [
        {
          sku: "SCH-HD-CTR-ER",
          label: "Earthy Terracotta & Sage",
          colorName: "Terracotta",
          colorHex: "#B86B4B",
          wrapStyle: "Gift Boxed",
          pricePaise: 89900,
          stockQty: 5,
        },
      ],
    },
    {
      title: "Daisy Floral Magnet & Kitchen Charm Set",
      slug: "daisy-floral-kitchen-magnet-set",
      description:
        "Set of 3 handcrafted daisy & tulip fridge magnets / kitchen accents made with soft chenille stems and strong backing magnets. Adds a cheerful handmade touch to your fridge or pantry board.",
      flowerType: "Daisy",
      occasionTags: JSON.stringify(["Kitchen", "Housewarming", "Return Gift"]),
      basePricePaise: 29900,
      compareAtPricePaise: 39900,
      isFeatured: false,
      categorySlug: "kitchen",
      images: [
        { url: "placeholder:kitchen", altText: "Daisy Floral Kitchen Magnet Set" },
      ],
      variants: [
        {
          sku: "SCH-KT-MAG-3",
          label: "Set of 3 Pastel Blooms",
          colorName: "Mixed Pastel",
          colorHex: "#C98A70",
          wrapStyle: "Kraft Card",
          pricePaise: 29900,
          stockQty: 20,
        },
      ],
    },
  ];

  for (const prod of productsData) {
    const categoryId = categories.get(prod.categorySlug);
    if (!categoryId) continue;

    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        title: prod.title,
        slug: prod.slug,
        description: prod.description,
        flowerType: prod.flowerType,
        occasionTags: prod.occasionTags,
        basePricePaise: prod.basePricePaise,
        compareAtPricePaise: prod.compareAtPricePaise,
        isFeatured: prod.isFeatured,
        categoryId,
        images: {
          create: prod.images.map((img, i) => ({
            url: img.url,
            altText: img.altText,
            sortOrder: i,
            isPrimary: i === 0,
          })),
        },
        variants: {
          create: prod.variants,
        },
      },
    });
  }

  // Seed one sample open query so the Admin Helpdesk section isn't empty on first visit
  const existingTicket = await prisma.supportTicket.findUnique({
    where: { ticketNumber: "TKT-DEMO1" },
  });
  if (!existingTicket) {
    await prisma.supportTicket.create({
      data: {
        ticketNumber: "TKT-DEMO1",
        name: "Ananya Sharma",
        email: "ananya.demo@example.com",
        phone: "9876543210",
        topic: "CUSTOM_BOUQUET",
        subject: "Custom peach & cream tulip bouquet for birthday",
        message:
          "Hi Sneha! Can you make a 7-stem peach and cream tulip bouquet with a handwritten note and deliver to Pune by next Friday?",
        status: "OPEN",
        priority: "NORMAL",
      },
    });
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
