import React from "react";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import { ProductVisual } from "@/components/product-art";

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  basePricePaise: number;
  compareAtPricePaise: number | null;
  categoryName: string;
  imageUrl: string | null;
  totalStock: number;
  flowerType?: string;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const soldOut = product.totalStock <= 0;

  return (
    <Link href={`/products/${product.slug}`} className="group product-card flex flex-col overflow-hidden">
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-linen bg-cream">
        <ProductVisual
          url={product.imageUrl}
          alt={product.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {soldOut ? (
          <span className="absolute left-3 top-3 rounded-full bg-espresso/90 px-3 py-1 text-[11px] font-medium text-ivory">
            Sold Out
          </span>
        ) : product.compareAtPricePaise && product.compareAtPricePaise > product.basePricePaise ? (
          <span className="absolute left-3 top-3 rounded-full bg-terracotta px-3 py-1 text-[11px] font-medium text-ivory">
            Save{" "}
            {Math.round(
              ((product.compareAtPricePaise - product.basePricePaise) /
                product.compareAtPricePaise) *
                100
            )}
            %
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-taupe">{product.categoryName}</p>
        <h3 className="mt-1 font-serif text-base font-medium leading-snug text-espresso group-hover:text-terracotta transition-colors">
          {product.title}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-sm font-semibold text-espresso">
            {formatINR(product.basePricePaise)}
          </span>
          {product.compareAtPricePaise && product.compareAtPricePaise > product.basePricePaise ? (
            <span className="text-xs text-taupe line-through">
              {formatINR(product.compareAtPricePaise)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
