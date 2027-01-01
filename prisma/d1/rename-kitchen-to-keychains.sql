-- Rename Kitchen category and sample product to Keychains in-place (preserves IDs & orders)
UPDATE "Category"
SET
  "name" = 'Keychains',
  "slug" = 'keychains',
  "description" = 'Handcrafted pipe cleaner flower keychains, bag charms & cute giftable minis.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'kitchen';

UPDATE "Product"
SET
  "title" = 'Daisy & Tulip Flower Keychain Set',
  "slug" = 'daisy-tulip-flower-keychain-set',
  "description" = 'Set of 3 handcrafted daisy & tulip pipe cleaner keychains made with soft velvet chenille stems and sturdy metal keyring clasps. Cute for keys, tote bags, backpacks, and return gifts.',
  "occasionTags" = '["Keychains","Bag Charm","Return Gift"]',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'daisy-floral-kitchen-magnet-set';

UPDATE "ProductImage"
SET
  "url" = 'placeholder:keychain',
  "altText" = 'Daisy and Tulip Flower Keychain Set'
WHERE "url" = 'placeholder:kitchen';

UPDATE "ProductVariant"
SET
  "sku" = 'SCH-KC-FLR-3',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "sku" = 'SCH-KT-MAG-3';
