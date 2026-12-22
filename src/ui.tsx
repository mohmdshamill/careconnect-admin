import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replaceAll("_", " ");
export const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function Badge({ status }: { status: string }) {
  const tone = ["VERIFIED", "CONFIRMED", "COMPLETED", "ACCEPTED", "ACTIVE", "PAID"].includes(status)
    ? "bg-pine-100 text-pine-900"
    : ["CANCELLED", "REJECTED", "NO_SHOW", "DEACTIVATED", "REFUNDED"].includes(status)
      ? "bg-coral-soft text-coral"
      : "bg-marigold-soft text-[#7a5105]";
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${tone}`}>{label(status)}</span>;
}

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <p role="alert" className="mb-4 rounded-xl bg-coral-soft px-4 py-3 text-sm font-semibold text-coral">{children}</p> : null;

export const Loading = () => (
  <div role="status" className="flex justify-center gap-2 py-12 text-muted">
    <Loader2 className="size-5 animate-spin" aria-hidden /> Loading
  </div>
);

export function Title({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl">{children}</h1>
      {action}
    </div>
  );
}

export function Table({ head, rows, empty }: { head: string[]; rows: ReactNode[]; empty: string }) {
  return (
    <div className="panel overflow-x-auto p-2!">
      <table className="table">
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
      {!rows.length && <p className="p-6 text-center text-muted">{empty}</p>}
    </div>
  );
}

export const methodName = (m: string) => (m === "UPI" ? "UPI" : label(m));
