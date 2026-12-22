import { useFetch } from "../api";
import { Badge, ErrorText, Loading, Table, Title } from "../ui";

interface Visit {
  id: string; code: string; service: string; date: string; time: string; city: string; status: string;
  patient: { name: string }; provider: { name: string };
}

export function Visits() {
  const { data, error } = useFetch<Visit[]>("/admin/home-visits");
  return (
    <>
      <Title>Home visits</Title>
      <ErrorText>{error}</ErrorText>
      {!data ? !error && <Loading /> : (
        <Table
          head={["Request", "Service", "Patient", "Provider", "Status"]}
          empty="No home visit requests yet."
          rows={data.map((v) => (
            <tr key={v.id}>
              <td><b>{v.code}</b><div className="whitespace-nowrap text-muted">{v.date}, {v.time}</div></td>
              <td>{v.service}<div className="text-muted">{v.city}</div></td>
              <td>{v.patient.name}</td>
              <td>{v.provider.name}</td>
              <td><Badge status={v.status} /></td>
            </tr>
          ))}
        />
      )}
    </>
  );
}
