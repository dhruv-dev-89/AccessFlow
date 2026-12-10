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
  const reviewed = requests.filter((item) => ["APPROVED", "REJECTED"].includes(item.status));
  const decisionStatus = [
    { label: "Pending", count: pending.length, tone: "pending" },
    { label: "Approved", count: requests.filter((item) => item.status === "APPROVED").length, tone: "approved" },
    { label: "Rejected", count: requests.filter((item) => item.status === "REJECTED").length, tone: "declined" },
  ];
  const requestTotal = Math.max(requests.length, 1);
  const today = new Date();
  const decisionVolume = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    const count = reviewed.filter((item) => {
      const reviewedAt = new Date(item.approval?.approvalTime);
      return !Number.isNaN(reviewedAt.getTime()) && reviewedAt >= date && reviewedAt < nextDay;
    }).length;
    return { date, label: date.toLocaleDateString(undefined, { weekday: "short" }), count };
  });
  const maxDecisionVolume = Math.max(...decisionVolume.map((item) => item.count), 1);

  return <main className="approver-dashboard min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-blue-700">Approver workspace</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Your review queue</h1><p className="mt-2 max-w-2xl text-sm text-slate-500">Review requests from your organization. Access provisioning remains an admin action.</p></div><Link to="/approver/requests" className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Open approvals <ArrowRight size={16}/></Link></header>
    {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">Could not load approvals: {error}</p>}
    <section className="approver-metric-strip" aria-label="Approval overview">{[
      ["Awaiting your decision", pending.length, "pending", "/approver/requests"],
      ["Reviewed", reviewed.length, "all decisions", "/approver/history"],
      ["Approved", decisionStatus[1].count, "requests", "/approver/history"],
      ["Rejected", decisionStatus[2].count, "requests", "/approver/history"],
    ].map(([label, value, hint, to]) => <Link key={label} to={to} className="approver-metric-item"><span>{label}</span><strong>{loading ? "—" : value}</strong><small>{hint}</small></Link>)}</section>
    <section className="approver-insights-panel"><header><div><p className="workspace-eyebrow">Recent decision activity</p><h2>Reviews over the last 7 days</h2></div><span>{loading ? "—" : `${reviewed.length} reviewed`}</span></header><div className="approver-chart" role="img" aria-label={`Approvals recorded over the last seven days: ${decisionVolume.map((item) => `${item.label} ${item.count}`).join(", ")}`}>{decisionVolume.map((item) => <div className="approver-chart-day" key={item.date.toISOString()} title={`${item.date.toLocaleDateString()}: ${item.count} decisions`}><span>{loading ? "" : item.count || ""}</span><i style={{ height: `${loading ? 0 : Math.max(item.count ? 8 : 2, (item.count / maxDecisionVolume) * 100)}%` }}/><small>{item.label}</small></div>)}</div></section>
    <div className="approver-queue-layout grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,.7fr)]">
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
