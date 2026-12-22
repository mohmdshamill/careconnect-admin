import { useState, type FormEvent } from "react";
import { api, send, useFetch } from "../api";
import { PasswordInput } from "../PasswordInput";
import { ErrorText, Loading, Title } from "../ui";

interface Me { name: string; email: string; phone: string | null; createdAt: string }

function useForm(action: (f: FormData, form: HTMLFormElement) => Promise<unknown>) {
  const [state, setState] = useState({ busy: false, error: "", done: false });
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, error: "", done: false });
    try {
      await action(new FormData(form), form);
      setState({ busy: false, error: "", done: true });
    } catch (err) {
      setState({ busy: false, error: (err as Error).message, done: false });
    }
  };
  return { ...state, onSubmit };
}

export function Profile({ onSaved }: { onSaved: (name: string) => void }) {
  const { data, error } = useFetch<Me>("/auth/me");
  const details = useForm(async (f) => {
    const me = await api<Me>("/auth/me", "PUT", { name: f.get("name"), phone: f.get("phone") });
    onSaved(me.name);
  });
  const password = useForm(async (f, form) => {
    if (f.get("newPassword") !== f.get("confirm")) throw new Error("The new passwords don't match");
    await send("/auth/password", "PUT", { currentPassword: f.get("currentPassword"), newPassword: f.get("newPassword") });
    form.reset();
  });

  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Loading />;
  return (
    <>
      <Title>Profile</Title>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <form onSubmit={details.onSubmit} className="panel space-y-4">
          <h2 className="text-lg">Your details</h2>
          <ErrorText>{details.error}</ErrorText>
          <label className="block text-sm font-semibold">Name<input name="name" required maxLength={80} defaultValue={data.name} className="field mt-1.5" /></label>
          <label className="block text-sm font-semibold">Email<input value={data.email} readOnly className="field mt-1.5 bg-pine-50!" /></label>
          <label className="block text-sm font-semibold">Phone<input name="phone" type="tel" required defaultValue={data.phone ?? ""} className="field mt-1.5" /></label>
          <button disabled={details.busy} className="btn-primary">Save profile</button>
          {details.done && <p role="status" className="text-sm font-bold text-pine-700">Profile saved.</p>}
        </form>
        <form onSubmit={password.onSubmit} className="panel space-y-4">
          <h2 className="text-lg">Change password</h2>
          <ErrorText>{password.error}</ErrorText>
          <label className="block text-sm font-semibold">Current password<span className="mt-1.5 block"><PasswordInput name="currentPassword" required autoComplete="current-password" /></span></label>
          <label className="block text-sm font-semibold">New password<span className="mt-1.5 block"><PasswordInput name="newPassword" required minLength={8} maxLength={72} autoComplete="new-password" /></span></label>
          <label className="block text-sm font-semibold">Confirm new password<span className="mt-1.5 block"><PasswordInput name="confirm" required minLength={8} maxLength={72} autoComplete="new-password" /></span></label>
          <button disabled={password.busy} className="btn-primary">Change password</button>
          {password.done && <p role="status" className="text-sm font-bold text-pine-700">Password changed.</p>}
        </form>
      </div>
    </>
  );
}
