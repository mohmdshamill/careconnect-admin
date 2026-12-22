import { useState } from "react";
import { api, useFetch } from "../api";
import { Badge, day, ErrorText, label, Loading, Table, Title } from "../ui";

interface Record_ {
  id: string; name: string; city: string; phone: string; address?: string; description?: string | null; services?: string[];
  status: "PENDING" | "VERIFIED" | "REJECTED"; createdAt: string; owner: { name: string; email: string };
}

const KINDS = [["hospitals", "Hospitals"], ["pharmacies", "Pharmacies"], ["home-care", "Home care"]];

export function Verification() {
  const [kind, setKind] = useState("hospitals");
  const [status, setStatus] = useState("PENDING");
  const { data, error, reload } = useFetch<Record_[]>(`/admin/providers/${kind}${status ? `?status=${status}` : ""}`);
  const [actionError, setActionError] = useState("");

  const set = async (id: string, next: string) => {
    setActionError("");
    try {
      await api(`/admin/providers/${kind}/${id}`, "PATCH", { status: next });
    } catch (e) {
      setActionError((e as Error).message);
    }
    reload();
  };

  return (
    <>
      <Title
        action={
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="field w-44!">
            {["PENDING", "VERIFIED", "REJECTED"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
            <option value="">All</option>
          </select>
        }
      >
        Verification
      </Title>
      <div className="mb-4 flex flex-wrap gap-2">
        {KINDS.map(([k, text]) => (
          <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={kind === k ? "btn-primary" : "btn-secondary"}>{text}</button>
        ))}
      </div>
      <ErrorText>{error || actionError}</ErrorText>
      {!data && !error && <Loading />}
      {data && (
        <Table
          head={["Name", "Contact person", "Location", kind === "home-care" ? "Services" : "Phone", "Registered", "Status", "Actions"]}
          empty="Nothing to show for this filter."
          rows={data.map((r) => (
            <tr key={r.id}>
              <td><b>{r.name}</b>{r.description && <div className="max-w-52 text-muted">{r.description}</div>}</td>
              <td>{r.owner.name}<div className="text-muted">{r.owner.email}</div></td>
              <td>{r.address && <div>{r.address}</div>}{r.city}</td>
              <td>{r.services ? <div className="max-w-48">{r.services.join(", ")}<div className="text-muted">{r.phone}</div></div> : r.phone}</td>
              <td className="whitespace-nowrap">{day(r.createdAt)}</td>
              <td><Badge status={r.status} /></td>
              <td>
                <div className="flex gap-2">
                  {r.status !== "VERIFIED" && <button onClick={() => set(r.id, "VERIFIED")} className="btn-primary">Verify</button>}
                  {r.status !== "REJECTED" && <button onClick={() => set(r.id, "REJECTED")} className="btn-danger">{r.status === "VERIFIED" ? "Revoke" : "Reject"}</button>}
                </div>
              </td>
            </tr>
          ))}
        />
      )}
    </>
  );
}
