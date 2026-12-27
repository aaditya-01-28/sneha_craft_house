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
    ["whatsappNumber", "919241772268"],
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
      imageUrl: "/products/trio-pastel-bouquets.jpg",
      sortOrder: 1,
    },
    {
      name: "Flower Pots",
      slug: "flower-pots",
      description: "Mini potted pipe cleaner tulips, daisies, and sunflowers for desks and shelves.",
      imageUrl: null,
      sortOrder: 2,
    },
    {
      name: "Flower Stems",
      slug: "flower-stems",
      description: "Individual handcrafted stems to mix, match, and style in your own vase.",
      imageUrl: "/products/crimson-red-lily-bouquet.jpg",
      sortOrder: 3,
    },
    {
      name: "Flower Lamps",
      slug: "flower-lamps",
      description: "Warm ambient floral lamps crafted with glowing LED petals and sturdy bases.",
      imageUrl: "/products/glowing-led-bouquet-night.jpg",
      sortOrder: 4,
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      description: "Artisanal botanical frames, table centerpieces, and everlasting shelf accents.",
      imageUrl: "/products/rainbow-mixed-bouquet.jpg",
      sortOrder: 5,
    },
    {
      name: "Kitchen",
      slug: "kitchen",
      description: "Handcrafted floral kitchen accents, fridge magnets, coasters & cute charms.",
      imageUrl: null,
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
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  const productsData = [
    {
      title: "Pastel Lily & Daisy Bouquet",
      slug: "pastel-lily-daisy-bouquet",
      description:
        "Handcrafted velvet chenille lily and gerbera daisy bouquet accented with tiny white daisies, pearl centers, and deep green foliage. Wrapped in blush & gold-trimmed paper with a satin pink ribbon — available in Blush Pink, Lavender, and Sky Blue.",
      flowerType: "Lily & Daisy",
      occasionTags: JSON.stringify(["Birthday", "Anniversary", "Gift"]),
      basePricePaise: 69900,
      compareAtPricePaise: 84900,
      isFeatured: true,
      categorySlug: "bouquets",
      images: [
        { url: "/products/trio-pastel-bouquets.jpg", altText: "Pastel Lily and Daisy Bouquet trio in blush, lavender, and sky blue" },
        { url: "/products/blush-pink-lily-bouquet.jpg", altText: "Blush Pink Lily and Gerbera Bouquet" },
        { url: "/products/lavender-lily-daisy-bouquet.jpg", altText: "Lavender Lily and Daisy Bouquet" },
        { url: "/products/sky-blue-lily-bouquet.jpg", altText: "Sky Blue Lily and Daisy Bouquet" },
      ],
      variants: [
        {
          sku: "SCH-BQ-PST-PK",
          label: "Blush Pink",
          colorName: "Blush Pink",
          colorHex: "#E8A8B8",
          wrapStyle: "Blush Gold-Trim Wrap",
          pricePaise: 69900,
          stockQty: 10,
        },
        {
          sku: "SCH-BQ-PST-LV",
          label: "Lavender",
          colorName: "Lavender",
          colorHex: "#A884C4",
          wrapStyle: "Blush Gold-Trim Wrap",
          pricePaise: 69900,
          stockQty: 8,
        },
        {
          sku: "SCH-BQ-PST-BL",
          label: "Sky Blue",
          colorName: "Sky Blue",
          colorHex: "#62B6E5",
          wrapStyle: "Blush Gold-Trim Wrap",
          pricePaise: 69900,
          stockQty: 8,
        },
      ],
    },
    {
      title: "Royal Crimson & Gold Tulip Lily Bouquet",
      slug: "royal-crimson-gold-bouquet",
      description:
        "A rich statement bouquet pairing deep crimson tulips and velvety red lilies with warm golden yellow blooms and curly green tendrils, finished in matte black gold-trimmed wrapping paper and a satin ribbon.",
      flowerType: "Tulip & Lily",
      occasionTags: JSON.stringify(["Anniversary", "Luxury Gift", "Birthday"]),
      basePricePaise: 99900,
      compareAtPricePaise: 124900,
      isFeatured: true,
      categorySlug: "bouquets",
      images: [
        { url: "/products/royal-crimson-gold-bouquet.jpg", altText: "Royal Crimson and Gold Tulip Lily Bouquet in dark gold-trim wrap" },
      ],
      variants: [
        {
          sku: "SCH-BQ-RCG-STD",
          label: "Black Gold-Trim Wrap",
          colorName: "Crimson & Gold",
          colorHex: "#8F1D2C",
          wrapStyle: "Black Gold-Trim Wrap",
          pricePaise: 99900,
          stockQty: 6,
        },
      ],
    },
    {
      title: "Crimson Red Velvet Lily Bouquet",
      slug: "crimson-red-lily-bouquet",
      description:
        "Bold handcrafted crimson pipe cleaner lilies accented with delicate white pearl-center blossoms and deep forest green leaves, wrapped in crisp ivory gold-trimmed paper with a pink satin ribbon.",
      flowerType: "Lily",
      occasionTags: JSON.stringify(["Valentine", "Anniversary", "Romantic Gift"]),
      basePricePaise: 79900,
      compareAtPricePaise: 94900,
      isFeatured: true,
      categorySlug: "bouquets",
      images: [
        { url: "/products/crimson-red-lily-bouquet.jpg", altText: "Crimson Red Velvet Lily Bouquet" },
        { url: "/products/crimson-red-lily-bouquet-alt.jpg", altText: "Crimson Red Velvet Lily Bouquet alternate view" },
      ],
      variants: [
        {
          sku: "SCH-BQ-RED-3L",
          label: "3 Lilies + White Accent Blooms",
          colorName: "Crimson Red",
          colorHex: "#C91F2E",
          wrapStyle: "Ivory Gold-Trim Wrap",
          pricePaise: 79900,
          stockQty: 9,
        },
      ],
    },
    {
      title: "Glowing LED Tulip & Lily Bouquet",
      slug: "glowing-led-bouquet-lamp",
      description:
        "An enchanting handcrafted bouquet woven with warm-white fairy LED lights that make every velvet tulip and lily petal glow softly at night. Doubles as a romantic gift and cozy bedside decor.",
      flowerType: "Tulip & Lily",
      occasionTags: JSON.stringify(["Birthday", "Bedroom Decor", "Anniversary"]),
      basePricePaise: 109900,
      compareAtPricePaise: 134900,
      isFeatured: true,
      categorySlug: "flower-lamps",
      images: [
        { url: "/products/glowing-led-bouquet-night.jpg", altText: "Glowing LED Tulip and Lily Bouquet at night" },
      ],
      variants: [
        {
          sku: "SCH-LP-LED-GLW",
          label: "Mixed Pastel (Warm Fairy LED)",
          colorName: "Warm Glow",
          colorHex: "#F2C98A",
          wrapStyle: "Gift Wrap + LED String",
          pricePaise: 109900,
          stockQty: 5,
        },
      ],
    },
    {
      title: "Rainbow Mixed Tulip & Sunflower Bouquet",
      slug: "rainbow-mixed-bouquet",
      description:
        "A joyful mixed arrangement featuring colorful handcrafted tulips, a bright golden sunflower, white/pink/lavender gerbera daisies, and playful curly green stems. Built to brighten any desk, shelf, or celebration.",
      flowerType: "Mixed Blooms",
      occasionTags: JSON.stringify(["Graduation", "Friendship", "Birthday"]),
      basePricePaise: 89900,
      compareAtPricePaise: 109900,
      isFeatured: false,
      categorySlug: "bouquets",
      images: [
        { url: "/products/rainbow-mixed-bouquet.jpg", altText: "Rainbow Mixed Tulip, Sunflower, and Daisy Bouquet" },
      ],
      variants: [
        {
          sku: "SCH-BQ-RNB-MIX",
          label: "Full Mixed Arrangement",
          colorName: "Multicolor",
          colorHex: "#D49B4B",
          wrapStyle: "Ivory Gold-Trim Wrap",
          pricePaise: 89900,
          stockQty: 7,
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
      isFeatured: false,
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
      isFeatured: false,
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

  // Keep featured showcase focused on real-photo creations (archive legacy placeholder bouquets)
  await prisma.product.updateMany({
    where: { slug: { in: ["blush-tulip-keepsake-bouquet", "golden-sunflower-smile-bouquet"] } },
    data: { isActive: false, isFeatured: false },
  });
  await prisma.product.updateMany({
    where: { slug: { in: ["desk-daisy-mini-pot", "glowing-tulip-night-flower-lamp"] } },
    data: { isFeatured: false },
  });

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
