import { CalendarCheck, HeartHandshake, IndianRupee, ShieldAlert, Users } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { useFetch } from "../api";
import { PaymentTable, type Payment } from "./Payments";
import { ErrorText, label, Loading, money, Title } from "../ui";

type Counts = Record<string, number>;
interface Stats {
  users: Counts;
  providers: { hospitals: Counts; pharmacies: Counts; homeCare: Counts };
  bookings: number;
  homeVisits: number;
  revenue: number;
  refunded: number;
  daily: { date: string; bookings: number }[];
  bookingStatus: Counts;
  visitStatus: Counts;
}

const total = (c: Counts) => Object.values(c).reduce((a, b) => a + b, 0);
const short = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function Dashboard() {
  const { data, error } = useFetch<Stats>("/admin/stats");
  const payments = useFetch<Payment[]>("/admin/payments");
  if (!data) return error ? <ErrorText>{error}</ErrorText> : <Loading />;

  const pending = Object.values(data.providers).reduce((n, c) => n + (c.PENDING ?? 0), 0);
  const max = Math.max(1, ...data.daily.map((d) => d.bookings));

  return (
    <>
      <Title>Overview</Title>
      {pending > 0 && (
        <Link to="/verification" className="mb-5 flex items-center gap-3 rounded-2xl bg-marigold-soft p-4 font-bold">
          <ShieldAlert className="size-5" aria-hidden /> {pending} {pending === 1 ? "registration is" : "registrations are"} waiting for verification
        </Link>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Users, text: "Users", value: total(data.users), note: `${data.users.PATIENT ?? 0} patients` },
          { icon: CalendarCheck, text: "Paid token bookings", value: data.bookings, note: "All time" },
          { icon: HeartHandshake, text: "Home visit requests", value: data.homeVisits, note: "All time" },
          { icon: IndianRupee, text: "Fees collected (demo)", value: money(data.revenue), note: `${money(data.refunded)} refunded` },
        ].map(({ icon: Icon, text, value, note }, i) => (
          <motion.div key={text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="panel">
            <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Icon className="size-4" aria-hidden />{text}</p>
            <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
            <p className="text-xs text-muted">{note}</p>
          </motion.div>
        ))}
      </div>

      <section className="panel mt-5">
        <h2 className="text-lg">Paid bookings, last 14 days</h2>
        <div className="mt-4 flex h-44 items-end gap-1 sm:gap-2">
          {data.daily.map((d) => (
            <div key={d.date} title={`${short(d.date)}: ${d.bookings}`} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="text-xs font-bold">{d.bookings || ""}</span>
              <motion.div initial={{ height: 0 }} animate={{ height: `${(d.bookings / max) * 85}%` }} className="min-h-0.5 w-full rounded-t-md bg-pine-600" />
              <span className="sr-only">{short(d.date)}: {d.bookings} bookings</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{short(data.daily[0].date)}</span>
          <span>{short(data.daily[data.daily.length - 1].date)}</span>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Breakdown title="Token bookings by status" counts={data.bookingStatus} />
        <Breakdown title="Home visits by status" counts={data.visitStatus} />
      </div>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg">Recent payments</h2>
          <Link to="/payments" className="text-sm font-bold text-pine-700">View all payments</Link>
        </div>
        <ErrorText>{payments.error}</ErrorText>
        {payments.data && <PaymentTable payments={payments.data.slice(0, 5)} />}
      </section>
    </>
  );
}

function Breakdown({ title, counts }: { title: string; counts: Counts }) {
  const sum = total(counts);
  return (
    <section className="panel">
      <h2 className="mb-3 text-lg">{title}</h2>
      {!sum && <p className="text-sm text-muted">Nothing yet.</p>}
      <ul className="space-y-2.5">
        {Object.entries(counts).map(([status, n]) => (
          <li key={status} className="text-sm">
            <div className="flex justify-between"><span>{label(status)}</span><b>{n}</b></div>
            <div className="mt-1 h-2 rounded-full bg-pine-50"><div className="h-full rounded-full bg-pine-600" style={{ width: `${(n / sum) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
