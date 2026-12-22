import { BarChart3, BrainCircuit, CalendarCheck, CircleUser, Cross, HeartHandshake, IndianRupee, LogOut, ShieldCheck, Users } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api, token } from "./api";
import { Bookings } from "./pages/Bookings";
import { Dashboard } from "./pages/Dashboard";
import { Payments } from "./pages/Payments";
import { Profile } from "./pages/Profile";
import { PasswordInput } from "./PasswordInput";
import { Model } from "./pages/Model";
import { UsersPage } from "./pages/Users";
import { Verification } from "./pages/Verification";
import { Visits } from "./pages/Visits";
import { ErrorText, Loading } from "./ui";

interface Me { name: string; role: string }

const NAV = [
  { to: "/", text: "Overview", icon: BarChart3 },
  { to: "/verification", text: "Verification", icon: ShieldCheck },
  { to: "/users", text: "Users", icon: Users },
  { to: "/bookings", text: "Bookings", icon: CalendarCheck },
  { to: "/payments", text: "Payments", icon: IndianRupee },
  { to: "/home-visits", text: "Home visits", icon: HeartHandshake },
  { to: "/model", text: "Wait-time model", icon: BrainCircuit },
  { to: "/profile", text: "Profile", icon: CircleUser },
];

export default function App() {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(!token.get());
  const { pathname } = useLocation();

  useEffect(() => {
    if (!token.get()) return;
    api<Me>("/auth/me")
      .then((u) => (u.role === "ADMIN" ? setMe(u) : token.clear()))
      .catch(() => token.clear())
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <Loading />;
  if (!me) return <Login onLogin={setMe} />;

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-pine-900 text-pine-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:flex-col">
        <p className="flex items-center gap-2 px-5 py-4 font-display text-xl font-extrabold text-white">
          <Cross className="size-5 fill-marigold text-marigold" aria-hidden /> CareConnect
        </p>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {NAV.map(({ to, text, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${isActive ? "bg-white text-pine-900" : "hover:bg-white/10"}`}>
              <Icon className="size-4.5" aria-hidden /> {text}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3 text-sm lg:mt-auto">
          <span className="truncate">{me.name}</span>
          <button onClick={() => (token.clear(), setMe(null))} className="flex shrink-0 items-center gap-1.5 font-bold text-marigold">
            <LogOut className="size-4" aria-hidden /> Log out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="verification" element={<Verification />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="home-visits" element={<Visits />} />
            <Route path="model" element={<Model />} />
            <Route path="payments" element={<Payments />} />
            <Route path="profile" element={<Profile onSaved={(name) => setMe({ ...me, name })} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </main>
    </div>
  );
}

function Login({ onLogin }: { onLogin: (me: Me) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await api<{ token: string; user: Me }>("/auth/login", "POST", { email: f.get("email"), password: f.get("password") });
      if (res.user.role !== "ADMIN") throw new Error("This account is not an administrator");
      token.set(res.token);
      onLogin(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-pine-800 p-4">
      <motion.form initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8">
        <h1 className="text-2xl">CareConnect admin</h1>
        <ErrorText>{error}</ErrorText>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className="field mt-1.5" /></label>
        <label className="block text-sm font-semibold">Password<span className="mt-1.5 block"><PasswordInput name="password" required autoComplete="current-password" /></span></label>
        <button disabled={busy} className="btn-primary w-full">{busy ? "Logging in…" : "Log in"}</button>
      </motion.form>
    </div>
  );
}
