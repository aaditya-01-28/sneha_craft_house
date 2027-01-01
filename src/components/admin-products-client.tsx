"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Archive, ArchiveRestore, Trash2, Upload, X } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ProductVisual } from "@/components/product-art";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  flowerType: string;
  occasionTags: string[];
  dispatchDays: string;
  basePricePaise: number;
  compareAtPricePaise: number | null;
  categoryId: string;
  categoryName: string;
  lowStockThreshold: number;
  isFeatured: boolean;
  isActive: boolean;
  images: Array<{ url: string; altText: string }>;
  variants: Array<{
    id?: string;
    sku: string;
    label: string;
    colorName: string;
    colorHex: string;
    wrapStyle: string;
    pricePaise: number;
    stockQty: number;
    isActive: boolean;
  }>;
}

interface VariantDraft {
  id?: string;
  sku: string;
  label: string;
  colorName: string;
  colorHex: string;
  wrapStyle: string;
  priceRupees: string;
  stockQty: string;
  isActive: boolean;
}

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: AdminProduct[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [flowerType, setFlowerType] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [basePriceRupees, setBasePriceRupees] = useState("499");
  const [compareAtPriceRupees, setCompareAtPriceRupees] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrls, setImageUrls] = useState<Array<{ url: string; altText: string }>>([]);
  const [variants, setVariants] = useState<VariantDraft[]>([
    {
      sku: "",
      label: "Standard",
      colorName: "Blush Pink",
      colorHex: "#B86B4B",
      wrapStyle: "Kraft Paper",
      priceRupees: "499",
      stockQty: "10",
      isActive: true,
    },
  ]);

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setFlowerType("");
    setCategoryId(categories[0]?.id ?? "");
    setBasePriceRupees("499");
    setCompareAtPriceRupees("");
    setIsFeatured(false);
    setIsActive(true);
    setImageUrls([]);
    setVariants([
      {
        sku: `SCH-${Date.now().toString(36).toUpperCase()}`,
        label: "Standard",
        colorName: "Terracotta",
        colorHex: "#B86B4B",
        wrapStyle: "Kraft Paper",
        priceRupees: "499",
        stockQty: "10",
        isActive: true,
      },
    ]);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(p: AdminProduct) {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setFlowerType(p.flowerType);
    setCategoryId(p.categoryId);
    setBasePriceRupees(String(p.basePricePaise / 100));
    setCompareAtPriceRupees(p.compareAtPricePaise ? String(p.compareAtPricePaise / 100) : "");
    setIsFeatured(p.isFeatured);
    setIsActive(p.isActive);
    setImageUrls(p.images);
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        colorName: v.colorName,
        colorHex: v.colorHex || "#B86B4B",
        wrapStyle: v.wrapStyle,
        priceRupees: String(v.pricePaise / 100),
        stockQty: String(v.stockQty),
        isActive: v.isActive,
      }))
    );
    setError(null);
    setModalOpen(true);
  }

  async function compressImageIfNeeded(file: File): Promise<File> {
    if (file.size <= 550 * 1024) return file;
    return new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            if (blob.size <= 700 * 1024) {
              resolve(new File([blob], "product.jpg", { type: "image/jpeg" }));
              return;
            }
            canvas.toBlob(
              (smaller) => {
                resolve(
                  smaller
                    ? new File([smaller], "product.jpg", { type: "image/jpeg" })
                    : file
                );
              },
              "image/jpeg",
              0.65
            );
          },
          "image/jpeg",
          0.8
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    setError(null);
    try {
      const file = await compressImageIfNeeded(rawFile);
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setImageUrls((prev) => [...prev, { url: data.url, altText: title || rawFile.name }]);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title,
      description,
      flowerType,
      categoryId,
      basePriceRupees: Number(basePriceRupees),
      compareAtPriceRupees: compareAtPriceRupees ? Number(compareAtPriceRupees) : null,
      isFeatured,
      isActive,
      imageUrls,
      variants: variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        sku: v.sku,
        label: v.label,
        colorName: v.colorName,
        colorHex: v.colorHex,
        wrapStyle: v.wrapStyle,
        priceRupees: Number(v.priceRupees),
        stockQty: Number(v.stockQty),
        isActive: v.isActive,
      })),
    };

    try {
      const res = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        const fieldMessages = data.fieldErrors
          ? Object.values(data.fieldErrors as Record<string, string[]>)
              .flat()
              .filter(Boolean)
          : [];
        setError(
          fieldMessages.length > 0
            ? fieldMessages.join(" ")
            : data.error || "Could not save product."
        );
        return;
      }
      setModalOpen(false);
      router.refresh();
      const refreshRes = await fetch("/api/admin/products");
      const refreshData = await refreshRes.json();
      if (refreshData.products) {
        setProducts(
          refreshData.products.map((p: {
            id: string;
            title: string;
            slug: string;
            description: string;
            flowerType: string;
            occasionTags: string;
            dispatchDays: string;
            basePricePaise: number;
            compareAtPricePaise: number | null;
            categoryId: string;
            category: { name: string };
            lowStockThreshold: number;
            isFeatured: boolean;
            isActive: boolean;
            images: Array<{ url: string; altText: string }>;
            variants: AdminProduct["variants"];
          }) => ({
            ...p,
            categoryName: p.category.name,
            occasionTags: [],
          }))
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string) {
    setPageError(null);
    if (!window.confirm("Archive this product from the storefront? Historical orders will remain intact.")) {
      return;
    }
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: false, isFeatured: false } : p))
      );
      router.refresh();
    } else {
      setPageError(data.error || "Could not archive product.");
    }
  }

  async function handleUnarchive(id: string) {
    setPageError(null);
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unarchive" }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: true } : p))
      );
      router.refresh();
    } else {
      setPageError(data.error || "Could not unarchive product.");
    }
  }

  async function handleDelete(id: string, titleToDelete: string) {
    setPageError(null);
    if (
      !window.confirm(
        `Permanently delete "${titleToDelete}"? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/products/${id}?permanent=1`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    } else {
      setPageError(data.error || "Could not delete product.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-taupe">
            Add, edit, upload real product photos, and manage variants across all 6 categories.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {pageError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-btn border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <span>{pageError}</span>
          <button
            type="button"
            onClick={() => setPageError(null)}
            className="rounded p-0.5 hover:bg-danger/10"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-card border border-linen bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-linen bg-cream/60 text-xs font-semibold text-taupe">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Total Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linen">
            {products.map((p) => {
              const totalStock = p.variants.reduce((sum, v) => sum + v.stockQty, 0);
              return (
                <tr key={p.id} className="hover:bg-cream/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-btn border border-linen">
                        <ProductVisual url={p.images[0]?.url} alt={p.title} />
                      </div>
                      <div>
                        <p className="font-medium text-espresso">{p.title}</p>
                        <p className="text-xs text-taupe">{p.variants.length} variants</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-taupe">{p.categoryName}</td>
                  <td className="px-4 py-3 font-medium text-espresso">
                    {formatINR(p.basePricePaise)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-medium ${
                        totalStock <= 3 ? "text-danger" : "text-espresso"
                      }`}
                    >
                      {totalStock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        p.isActive
                          ? "bg-sage-soft text-sage-dark"
                          : "bg-sand text-taupe"
                      }`}
                    >
                      {p.isActive ? (p.isFeatured ? "Featured" : "Active") : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-linen text-espresso hover:bg-cream"
                        aria-label={`Edit ${p.title}`}
                        title="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {p.isActive ? (
                        <button
                          type="button"
                          onClick={() => handleArchive(p.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-linen text-taupe hover:border-warning/50 hover:text-warning"
                          aria-label={`Archive ${p.title}`}
                          title="Archive (hide from storefront)"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleUnarchive(p.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-sage/40 bg-sage-soft/60 text-sage-dark hover:bg-sage-soft"
                          aria-label={`Unarchive ${p.title}`}
                          title="Unarchive (restore to storefront)"
                        >
                          <ArchiveRestore className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.title)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-linen text-taupe hover:border-danger/50 hover:bg-danger/5 hover:text-danger"
                        aria-label={`Delete ${p.title}`}
                        title="Delete permanently"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-espresso/45 p-4 py-10">
          <div className="w-full max-w-2xl rounded-card bg-ivory p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-linen pb-4">
              <h2 className="font-serif text-xl font-medium text-espresso">
                {editingId ? "Edit Product" : "New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-btn p-1.5 text-taupe hover:bg-cream hover:text-espresso"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {error ? (
                <div className="rounded-btn border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
                  {error}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-espresso">Title *</label>
                  <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Category *</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Flower Type</label>
                  <input value={flowerType} onChange={(e) => setFlowerType(e.target.value)} className="input-field" placeholder="Tulip, Rose, Sunflower..." />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Base Price (₹) *</label>
                  <input type="number" min={1} required value={basePriceRupees} onChange={(e) => setBasePriceRupees(e.target.value)} className="input-field" />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-espresso">Compare-at MRP (₹)</label>
                  <input type="number" min={0} value={compareAtPriceRupees} onChange={(e) => setCompareAtPriceRupees(e.target.value)} className="input-field" placeholder="Optional" />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-espresso">Description *</label>
                  <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="input-field py-2" />
                </div>

                <div className="flex items-center gap-6 sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm text-espresso">
                    <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-espresso" />
                    Active on storefront
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-espresso">
                    <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-espresso" />
                    Featured on Home
                  </label>
                </div>
              </div>

              {/* Images */}
              <div className="space-y-2 border-t border-linen pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-espresso">Product Photos</p>
                  <label className="btn-secondary cursor-pointer px-3 py-1.5 text-xs min-h-[36px]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleFileUpload} disabled={uploading} />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3">
                  {imageUrls.map((img, i) => (
                    <div key={i} className="relative h-20 w-20 overflow-hidden rounded-btn border border-linen">
                      <ProductVisual url={img.url} alt={img.altText || title} />
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute right-1 top-1 rounded-full bg-espresso/80 p-0.5 text-ivory"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {imageUrls.length === 0 ? (
                    <p className="text-xs text-taupe">No real photo uploaded yet — a warm placeholder artwork will display until you upload.</p>
                  ) : null}
                </div>
              </div>

              {/* Variants */}
              <div className="space-y-3 border-t border-linen pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-espresso">Variants & Stock</p>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        {
                          sku: `SCH-${Date.now().toString(36).toUpperCase().slice(-5)}`,
                          label: "New Variant",
                          colorName: "Sage",
                          colorHex: "#6E8068",
                          wrapStyle: "Standard",
                          priceRupees: basePriceRupees,
                          stockQty: "5",
                          isActive: true,
                        },
                      ])
                    }
                    className="text-xs font-medium text-terracotta hover:underline"
                  >
                    + Add Variant
                  </button>
                </div>

                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2 rounded-btn border border-linen bg-white p-3 sm:grid-cols-6">
                      <input
                        placeholder="SKU"
                        value={v.sku}
                        onChange={(e) =>
                          setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x)))
                        }
                        className="input-field px-2 text-xs min-h-[38px]"
                      />
                      <input
                        placeholder="Label"
                        value={v.label}
                        onChange={(e) =>
                          setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                        }
                        className="input-field col-span-1 px-2 text-xs min-h-[38px] sm:col-span-2"
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="₹"
                        value={v.priceRupees}
                        onChange={(e) =>
                          setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, priceRupees: e.target.value } : x)))
                        }
                        className="input-field px-2 text-xs min-h-[38px]"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={v.stockQty}
                        onChange={(e) =>
                          setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, stockQty: e.target.value } : x)))
                        }
                        className="input-field px-2 text-xs min-h-[38px]"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="color"
                          value={v.colorHex}
                          onChange={(e) =>
                            setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, colorHex: e.target.value } : x)))
                          }
                          className="h-9 w-9 cursor-pointer rounded border border-linen bg-white"
                          title="Color swatch"
                        />
                        {variants.length > 1 && !v.id ? (
                          <button
                            type="button"
                            onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1 text-taupe hover:text-danger"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-linen pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
