import { useState } from "react";
import { useFetch } from "../api";
import { Badge, day, ErrorText, Loading, methodName, money, Table, Title } from "../ui";

export interface Payment {
  id: string; reference: string; amount: number; method: string; status: "PAID" | "REFUNDED"; paidAt: string;
  bookingCode: string; patientName: string; doctor: string; hospital: string;
}

export function PaymentTable({ payments }: { payments: Payment[] }) {
  return (
    <Table
      head={["Reference", "Date", "Patient", "Doctor", "Method", "Amount", "Status"]}
      empty="No payments yet."
      rows={payments.map((p) => (
        <tr key={p.id}>
          <td><b className="whitespace-nowrap">{p.reference}</b><div className="text-muted">{p.bookingCode}</div></td>
          <td className="whitespace-nowrap">{day(p.paidAt)}</td>
          <td>{p.patientName}</td>
          <td>{p.doctor}<div className="text-muted">{p.hospital}</div></td>
          <td>{methodName(p.method)}</td>
          <td className="font-bold tabular-nums">{money(p.amount)}</td>
          <td><Badge status={p.status} /></td>
        </tr>
      ))}
    />
  );
}

export function Payments() {
  const { data, error } = useFetch<Payment[]>("/admin/payments");
  const [status, setStatus] = useState("");
  const shown = data?.filter((p) => !status || p.status === status);
  const sum = (s: string) => money(data?.filter((p) => p.status === s).reduce((n, p) => n + p.amount, 0) ?? 0);
  return (
    <>
      <Title
        action={
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Payment status" className="field w-44!">
            <option value="">All payments</option>
            <option value="PAID">Paid</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        }
      >
        Payments
      </Title>
      <ErrorText>{error}</ErrorText>
      {!shown ? !error && <Loading /> : (
        <>
          <p className="mb-4 text-sm">Paid <b>{sum("PAID")}</b>, refunded <b>{sum("REFUNDED")}</b>. Payments are simulated.</p>
          <PaymentTable payments={shown} />
        </>
      )}
    </>
  );
}
