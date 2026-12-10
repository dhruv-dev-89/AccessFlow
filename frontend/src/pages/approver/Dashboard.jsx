import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ArrowRight, Check, Clock3, FileCheck2 } from "lucide-react";

export default function Dashboard() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiRequest("/getAllRequests")
      .then(({ accessRequests }) => setRequests(accessRequests || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const pending = requests.filter((item) => item.status === "PENDING");
  const recentlyDecided = requests.filter((item) => ["APPROVED", "REJECTED"].includes(item.status)).slice(0, 5);

  return <main className="dashboard-page dashboard-page--approver min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-blue-700">Approver workspace</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Your review queue</h1><p className="mt-2 max-w-2xl text-sm text-slate-500">Review requests from your organization. Access provisioning remains an admin action.</p></div><Link to="/approver/requests" className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Open approvals <ArrowRight size={16}/></Link></header>
    {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">Could not load approvals: {error}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,.8fr)]">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Needs your decision</h2><p className="mt-1 text-sm text-slate-500">Requests currently waiting for an eligible approver.</p></div><span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">{pending.length} pending</span></header>
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading your queue…</p> : pending.length ? <div className="divide-y divide-slate-100">{pending.slice(0, 7).map((item) => <div key={item.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="font-medium text-slate-900">{item.resource?.name || "Access request"}</p><span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Pending</span></div><p className="mt-1 text-sm text-slate-500">{item.requestedBy?.name || "Member"} · {item.requestedBy?.email || ""}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400"><Clock3 size={13}/>{item.requestedAt ? new Date(item.requestedAt).toLocaleDateString() : "Recently submitted"}</p></div><Link to="/approver/requests" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700">Review <ArrowRight size={14}/></Link></div>)}</div> : <div className="px-6 py-12 text-center"><span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Check size={19}/></span><h3 className="mt-3 font-medium text-slate-900">You’re all caught up</h3><p className="mt-1 text-sm text-slate-500">New requests that need your decision will appear here.</p></div>}
      </section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Recently decided</h2><p className="mt-1 text-sm text-slate-500">Your organization’s latest completed decisions.</p></header>
        <div className="divide-y divide-slate-100">{recentlyDecided.map((item) => <div key={item.id} className="flex items-start gap-3 px-5 py-3.5"><span className={`mt-0.5 rounded-full p-1.5 ${item.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}><FileCheck2 size={15}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{item.resource?.name || "Access request"}</p><p className="mt-1 truncate text-xs text-slate-500">{item.requestedBy?.name || "Member"} · {item.status.toLowerCase()}</p></div></div>)}{!recentlyDecided.length && <p className="px-5 py-8 text-center text-sm text-slate-500">No recent decisions.</p>}</div>
        <Link to="/approver/history" className="block border-t border-slate-100 px-5 py-3 text-sm font-medium text-blue-700 hover:bg-slate-50">View approval history</Link>
      </section>
    </div>
  </main>;
}
