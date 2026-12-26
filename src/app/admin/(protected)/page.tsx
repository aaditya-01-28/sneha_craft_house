import React from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, ShoppingCart, MessageSquare, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatINR, ORDER_STATUS_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    totalProducts,
    pendingOrders,
    openTickets,
    deliveredOrders,
    recentOrders,
    lowStockVariants,
  ] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count({ where: { orderStatus: { in: ["NEW", "COD_CONFIRMED", "PACKING"] } } }),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.order.aggregate({
      where: { orderStatus: { notIn: ["CANCELLED", "RTO"] } },
      _sum: { totalPaise: true },
      _count: true,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        city: true,
        totalPaise: true,
        orderStatus: true,
        createdAt: true,
      },
    }),
    prisma.productVariant.findMany({
      where: { isActive: true, stockQty: { lte: 3 } },
      include: { product: { select: { title: true } } },
      orderBy: { stockQty: "asc" },
      take: 6,
    }),
  ]);

  const kpis = [
    {
      label: "Gross Order Value",
      value: formatINR(deliveredOrders._sum.totalPaise ?? 0),
      sub: `${deliveredOrders._count} active/completed orders`,
      icon: ShoppingCart,
      href: "/admin/orders",
    },
    {
      label: "Pending Fulfillment",
      value: String(pendingOrders),
      sub: "New, confirmed & packing",
      icon: Package,
      href: "/admin/orders",
    },
    {
      label: "Low Stock Alerts",
      value: String(lowStockVariants.length),
      sub: "Variants at ≤ 3 units",
      icon: AlertTriangle,
      href: "/admin/inventory",
    },
    {
      label: "Open Helpdesk Queries",
      value: String(openTickets),
      sub: `${totalProducts} active products listed`,
      icon: MessageSquare,
      href: "/admin/queries",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-espresso sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-taupe">
          Quick overview of Sneha&apos;s Craft House orders, stock levels, and customer queries.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="rounded-card border border-linen bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-taupe">{kpi.label}</p>
                <Icon className="h-4 w-4 text-terracotta" />
              </div>
              <p className="mt-3 font-serif text-2xl font-semibold text-espresso">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-taupe">{kpi.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-linen bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-medium text-espresso">Recent Orders</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline">
              Manage all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="mt-6 text-sm text-taupe">No orders placed yet. Ready for your first customer!</p>
          ) : (
            <ul className="mt-4 divide-y divide-linen text-sm">
              {recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-espresso">{o.orderNumber}</p>
                    <p className="text-xs text-taupe">{o.customerName} • {o.city}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-espresso">{formatINR(o.totalPaise)}</p>
                    <p className="text-[11px] text-sage-dark">
                      {ORDER_STATUS_LABELS[o.orderStatus] ?? o.orderStatus}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-card border border-linen bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-medium text-espresso">Low Stock Alerts</h2>
            <Link href="/admin/inventory" className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline">
              Restock <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {lowStockVariants.length === 0 ? (
            <p className="mt-6 text-sm text-taupe">All variants are comfortably stocked.</p>
          ) : (
            <ul className="mt-4 divide-y divide-linen text-sm">
              {lowStockVariants.map((v) => (
                <li key={v.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-espresso">{v.product.title}</p>
                    <p className="text-xs text-taupe">{v.label} • {v.sku}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      v.stockQty === 0
                        ? "bg-danger/10 text-danger"
                        : "bg-warning/15 text-warning"
                    }`}
                  >
                    {v.stockQty} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
