import { Download } from "lucide-react";
import { useState } from "react";
import { download, useFetch } from "../api";
import { Badge, ErrorText, Loading, money, Table, Title } from "../ui";

interface Booking {
  id: string; code: string; date: string; startTime: string; tokenNumber: number; patientName: string; status: string;
  doctor: { name: string }; hospital: { name: string }; payment: { amount: number; status: string } | null;
}

export function Bookings() {
  const { data, error } = useFetch<Booking[]>("/admin/bookings");
  const [exportError, setExportError] = useState("");
  return (
    <>
      <Title
        action={
          <button onClick={() => download("/admin/bookings.csv", "careconnect-bookings.csv").catch((e) => setExportError(e.message))} className="btn-secondary">
            <Download className="size-4" aria-hidden /> Export CSV
          </button>
        }
      >
        Token bookings
      </Title>
      <ErrorText>{error || exportError}</ErrorText>
      {!data ? !error && <Loading /> : (
        <Table
          head={["Booking", "Patient", "Doctor", "Token", "Payment", "Status"]}
          empty="No bookings yet."
          rows={data.map((b) => (
            <tr key={b.id}>
              <td><b>{b.code}</b><div className="whitespace-nowrap text-muted">{b.date}, {b.startTime}</div></td>
              <td>{b.patientName}</td>
              <td>{b.doctor.name}<div className="text-muted">{b.hospital.name}</div></td>
              <td className="tabular-nums">{b.tokenNumber}</td>
              <td className="whitespace-nowrap">{b.payment ? <>{money(b.payment.amount)} <Badge status={b.payment.status} /></> : "Unpaid"}</td>
              <td><Badge status={b.status} /></td>
            </tr>
          ))}
        />
      )}
    </>
  );
}
