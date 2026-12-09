import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Search, Download, ChevronLeft, ChevronRight, ScrollText, X } from "lucide-react";

const actionOptions = [
  "ACCESS_REQUESTED", "ACCESS_APPROVED", "ACCESS_REJECTED", "ACCESS_GRANTED", "ACCESS_REVOKED", "ACCESS_EXPIRED", "ACCESS_CANCELLED",
  "GITHUB_INTEGRATION_CONNECTED", "GITHUB_INTEGRATION_DISCONNECTED", "GITHUB_REPOSITORIES_SYNCED",
  "MEMBER_ADDED", "MEMBER_REMOVED", "MEMBER_ACTIVATED", "MEMBER_DEACTIVATED", "APPROVER_ASSIGNED", "APPROVER_REMOVED", "APPROVER_ACTIVATED", "APPROVER_DEACTIVATED",
  "ORGANIZATION_CONTACT_UPDATED", "ORGANIZATION_DEACTIVATED", "ORGANIZATION_CREATED", "RESOURCE_CREATED", "RESOURCE_UPDATED", "RESOURCE_REMOVED",
];
const pretty = (value) => String(value || "").replaceAll("_", " ").toLowerCase().replace(/^./, (character) => character.toUpperCase());

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    const query = new URLSearchParams({ page: String(page), limit: "10", ...(search.trim() ? { search: search.trim() } : {}), ...(action ? { action } : {}) });
    apiRequest(`/audit-logs?${query.toString()}`).then((result) => {
      if (cancelled) return;
      setLogs(result.auditLogs || []);
      setPagination(result.pagination || { page, pageSize: 10, total: 0, totalPages: 0 });
    }).catch((requestError) => { if (!cancelled) setError(requestError.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page, search, action]);

  const exportPage = () => {
    const headers = ["Log ID", "Actor", "Action", "Resource", "Target user", "Timestamp", "Details"];
    const rows = logs.map((log) => [log.id, log.user?.email || "System", log.action, log.resource?.name || "", log.targetUser?.email || "", log.createdAt, JSON.stringify(log.details || {})]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `accessflow-audit-page-${page}.csv`; link.click(); URL.revokeObjectURL(url);
  };

  return <main className="space-y-6 p-4 sm:p-6 lg:p-8">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Monitoring / Audit Logs</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Audit Logs</h1><p className="mt-1 text-sm text-slate-500">Recorded actions across this organization. Older activity is shown only when it was recorded.</p></div><button onClick={exportPage} disabled={!logs.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"><Download size={16}/>Export current page</button></header>
    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"><div className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search actor, action, user, or resource" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"/></div><select value={action} onChange={(event) => { setAction(event.target.value); setPage(1); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"><option value="">All actions</option>{actionOptions.map((item) => <option value={item} key={item}>{pretty(item)}</option>)}</select></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Action</th><th className="px-5 py-3">Actor</th><th className="px-5 py-3">Target</th><th className="px-5 py-3">Resource / request</th><th className="px-5 py-3">Timestamp</th><th className="px-5 py-3">Details</th></tr></thead><tbody className="divide-y divide-slate-100">
        {loading ? <tr><td colSpan="6" className="p-10 text-center text-sm text-slate-500">Loading audit events…</td></tr> : logs.map((log) => <tr key={log.id} className="align-top hover:bg-slate-50"><td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"><ScrollText size={15} className="text-blue-600"/>{pretty(log.action)}</span></td><td className="px-5 py-4 text-sm text-slate-700">{log.user ? <><p>{log.user.name}</p><p className="text-xs text-slate-500">{log.user.email}</p></> : "AccessFlow system"}</td><td className="px-5 py-4 text-sm text-slate-700">{log.targetUser ? <><p>{log.targetUser.name}</p><p className="text-xs text-slate-500">{log.targetUser.email}</p></> : "—"}</td><td className="px-5 py-4 text-sm text-slate-700">{log.resource?.name || "—"}{log.accessRequestId && <p className="text-xs text-slate-500">Request #{log.accessRequestId}</p>}</td><td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{new Date(log.createdAt).toLocaleString()}</td><td className="max-w-[240px] px-5 py-4"><button onClick={() => setSelected(log)} className="truncate text-left text-sm text-blue-700 hover:underline">{log.details ? JSON.stringify(log.details) : "View"}</button></td></tr>)}
        {!loading && !logs.length && <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-500">No audit events match these filters.</td></tr>}
      </tbody></table></div>
      <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Showing {pagination.total ? (page - 1) * pagination.pageSize + 1 : 0}–{Math.min(page * pagination.pageSize, pagination.total)} of {pagination.total} events</p><div className="flex items-center gap-3"><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronLeft size={17}/></button><span className="text-sm text-slate-600">Page {pagination.totalPages ? page : 0} of {pagination.totalPages}</span><button aria-label="Next page" disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronRight size={17}/></button></div></footer>
    </section>
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}><section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}><div className="flex justify-between"><div><h2 className="text-lg font-bold">Audit event details</h2><p className="mt-1 text-xs text-slate-500">Event #{selected.id} · {new Date(selected.createdAt).toLocaleString()}</p></div><button onClick={() => setSelected(null)} aria-label="Close details"><X size={18}/></button></div><dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-slate-500">Action</dt><dd className="font-medium">{pretty(selected.action)}</dd></div><div><dt className="text-slate-500">Organization ID</dt><dd className="font-medium">{selected.organizationId}</dd></div><div><dt className="text-slate-500">Actor</dt><dd className="font-medium">{selected.user?.email || "AccessFlow system"}</dd></div><div><dt className="text-slate-500">Target user</dt><dd className="font-medium">{selected.targetUser?.email || "—"}</dd></div><div><dt className="text-slate-500">Resource</dt><dd className="font-medium">{selected.resource?.name || "—"}</dd></div><div><dt className="text-slate-500">Request ID</dt><dd className="font-medium">{selected.accessRequestId || "—"}</dd></div></dl><pre className="mt-5 max-h-56 overflow-auto rounded-xl bg-slate-50 p-4 text-xs text-slate-700">{JSON.stringify(selected.details || {}, null, 2)}</pre></section></div>}
  </main>;
}
