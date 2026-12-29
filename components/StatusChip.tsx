import { OrderStatus } from "@/lib/types";

const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: "قيد المراجعة", cls: "bg-amber-100 text-amber-800" },
  ready: { label: "الطلب جاهز", cls: "bg-brand-100 text-brand-800" },
  cancelled: { label: "الطلب ملغى", cls: "bg-red-100 text-red-700" },
};

export default function StatusChip({ status }: { status: OrderStatus }) {
  const s = STATUS[status] ?? STATUS.new;
  return (
    <span className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function statusLabel(status: OrderStatus): string {
  return (STATUS[status] ?? STATUS.new).label;
}

export const STEPS = ["قيد المراجعة", "الطلب جاهز"];

export function statusStep(status: OrderStatus): number {
  switch (status) {
    case "new":
      return 1;
    case "ready":
      return 2;
    default:
      return 0;
  }
}