import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { api, useFetch } from "../api";
import { ErrorText, Loading, Title } from "../ui";

interface Info { algorithm: string; simulatedRows: number; realRows: number; testMae: number; testR2: number; trainedAt: string }

export function Model() {
  const { data, error, reload } = useFetch<Info>("/admin/ml");
  const [busy, setBusy] = useState(false);
  const [trainError, setTrainError] = useState("");

  const retrain = async () => {
    setBusy(true);
    setTrainError("");
    try {
      await api("/admin/ml/retrain", "POST");
      await reload();
    } catch (e) {
      setTrainError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <>
      <Title
        action={
          <button onClick={retrain} disabled={busy} className="btn-primary">
            <RefreshCw className={`size-4 ${busy ? "animate-spin" : ""}`} aria-hidden /> {busy ? "Training…" : "Retrain model"}
          </button>
        }
      >
        Wait-time model
      </Title>
      <ErrorText>{error || trainError}</ErrorText>
      {!data ? !error && <Loading /> : (
        <>
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ["Algorithm", data.algorithm],
              ["Last trained", new Date(data.trainedAt).toLocaleString("en-IN")],
              ["Average error on test data", `${data.testMae} minutes`],
              ["R² on test data", String(data.testR2)],
              ["Simulated training rows", String(data.simulatedRows)],
              ["Real queue records", String(data.realRows)],
            ].map(([k, v]) => (
              <div key={k} className="panel">
                <dt className="text-sm font-semibold text-muted">{k}</dt>
                <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 max-w-2xl rounded-2xl bg-marigold-soft p-4 text-sm">
            The model starts from simulated queues, so these scores show how well it learned that simulation, not how accurate it is in a real
            hospital. Real records are collected each time a hospital calls the next token. Retrain to include them.
          </p>
        </>
      )}
    </>
  );
}
