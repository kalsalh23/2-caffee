"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatPrice, orderCardClass } from "@/lib/menu-config";
import { loadOrderRefs, OrderRef } from "@/lib/orders";
import { OrderItemRecord, OrderRecord } from "@/lib/types";
import StatusChip from "@/components/StatusChip";
import { ReceiptIcon } from "@/components/icons";

type OrderRow = { ref: OrderRef; order: OrderRecord | null; items: OrderItemRecord[] };

export default function OrdersPage() {
  const [rows, setRows] = useState<OrderRow[] | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const refs = loadOrderRefs();
      if (refs.length === 0) {
        if (active) setRows([]);
        return;
      }
      const settled = await Promise.all(
        refs.map(async (ref) => {
          const res = await supabase.rpc("get_order_details", { p_order_id: ref.id });
          if (res.error || !res.data?.order) return { ref, order: null, items: [] as OrderItemRecord[] };
          return {
            ref,
            order: res.data.order as OrderRecord,
            items: (res.data.items ?? []) as OrderItemRecord[],
          };
        })
      );
      if (active) setRows(settled.filter(({ order }) => !order || order.status !== "completed" || Date.now() - new Date(order.created_at).getTime() < 2 * 86400000));
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-lg px-4 pb-4">

      {rows === null && (
        <div className="mt-6 space-y-3" aria-busy="true">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
          ))}
        </div>
      )}

      {rows !== null && rows.length === 0 && (
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <ReceiptIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">ما عندك طلبات بعد</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-medium">أول طلب لك يظهر هنا مباشرة</p>
            <Link
              href="/"
              className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform"
            >
              ابدأ الطلب
            </Link>
        </div>
      )}

      {rows !== null && rows.length > 0 && (
        <div className="mt-5 space-y-3">
          {rows.map(({ ref, order, items }) => (
            <Link
              key={ref.id}
              href={`/orders/${ref.id}`}
              className={`block ${(order?.order_type as string) === "reward" ? "bg-violet-50 text-violet-700 border-violet-300" : orderCardClass(order?.status ?? "new")} border rounded-3xl p-4 shadow-lg shadow-brand-950/20 active:scale-[.99] transition-transform`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <span className="text-xs font-bold opacity-70" dir="ltr">
                    #{ref.id.slice(0, 8).toUpperCase()}
                  </span>
                  {(order?.order_type as string) === "reward" && (
                    <span className="text-[10px] font-black bg-violet-200 text-violet-800 px-1.5 py-0.5 rounded">مكافأة</span>
                  )}
                </span>
                {order ? (
                  <StatusChip status={order.status} />
                ) : (
                  <span className="text-[11px] font-bold opacity-70">غير متاح</span>
                )}
              </div>
              <p className="mt-2 font-extrabold text-sm truncate">
                {items.length > 0
                  ? `${items[0].product_name}${items.length > 1 ? ` + ${items.length - 1} أصناف أخرى` : ""}`
                  : "طلب"}
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold opacity-80">
                  {order
                    ? new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(order.created_at))
                    : ""}
                </span>
                {order && (
                  <span className="font-black text-sm">
                    {formatPrice(Number(order.total))}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}