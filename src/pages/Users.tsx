import { useState } from "react";
import { api, useFetch } from "../api";
import { Badge, day, ErrorText, label, Loading, Table, Title } from "../ui";

interface User { id: string; name: string; email: string; phone: string | null; role: string; isActive: boolean; createdAt: string }

export function UsersPage() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const { data, error, reload } = useFetch<User[]>(`/admin/users?${new URLSearchParams({ q, role })}`);
  const [actionError, setActionError] = useState("");

  const toggle = async (u: User) => {
    setActionError("");
    try {
      await api(`/admin/users/${u.id}`, "PATCH", { isActive: !u.isActive });
    } catch (e) {
      setActionError((e as Error).message);
    }
    reload();
  };

  return (
    <>
      <Title>Users</Title>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" aria-label="Search users" className="field" />
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role" className="field">
          <option value="">All roles</option>
          {["PATIENT", "HOSPITAL", "DOCTOR", "PHARMACY", "PROVIDER", "ADMIN"].map((r) => <option key={r} value={r}>{label(r)}</option>)}
        </select>
      </div>
      <ErrorText>{error || actionError}</ErrorText>
      {!data ? !error && <Loading /> : (
        <Table
          head={["Name", "Role", "Joined", "Status", ""]}
          empty="No users match."
          rows={data.map((u) => (
            <tr key={u.id}>
              <td><b>{u.name}</b><div className="text-muted">{u.email}</div></td>
              <td>{label(u.role)}</td>
              <td className="whitespace-nowrap">{day(u.createdAt)}</td>
              <td><Badge status={u.isActive ? "ACTIVE" : "DEACTIVATED"} /></td>
              <td className="text-right">
                {u.role !== "ADMIN" && (
                  <button onClick={() => toggle(u)} className={u.isActive ? "btn-danger" : "btn-secondary"}>{u.isActive ? "Deactivate" : "Activate"}</button>
                )}
              </td>
            </tr>
          ))}
        />
      )}
    </>
  );
}
