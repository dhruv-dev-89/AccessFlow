import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { ChevronLeft, ChevronRight, Search, ScrollText } from "lucide-react";

const label = (action) => String(action || "").replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase());

export default function MyLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ page: String(page), limit: "10", ...(search.trim() ? { search: search.trim() } : {}) });
    apiRequest(`/my/audit-logs?${query.toString()}`).then((result) => {
      if (cancelled) return;
      setLogs(result.auditLogs || []);
      setPagination(result.pagination || { page, pageSize: 10, total: 0, totalPages: 0 });
    }).catch((requestError) => {
      if (!cancelled) setError(requestError.message || "Could not load your activity.");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [page, search]);

  return <main className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
    <header>
      <p className="text-sm text-slate-500">My Access / My Logs</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">My Logs</h1>
      <p className="mt-1 text-sm text-slate-500">Activity performed by you or recorded for your own access.</p>
    </header>
    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-4">
        <label className="relative block max-w-lg"><span className="sr-only">Search your activity</span><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search your activity" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"/></label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Activity</th><th className="px-5 py-3">Your role</th><th className="px-5 py-3">Resource / request</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Details</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan="5" className="p-10 text-center text-sm text-slate-500">Loading your activity…</td></tr> : logs.map((log) => <tr key={log.id} className="align-top hover:bg-slate-50"><td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"><ScrollText size={15} className="text-blue-600"/>{label(log.action)}</span></td><td className="px-5 py-4 text-sm text-slate-700">{log.userId === user?.id ? "You performed this" : log.targetUserId === user?.id ? "Recorded for you" : "Related to your access"}</td><td className="px-5 py-4 text-sm text-slate-700">{log.resource?.name || "—"}{log.accessRequestId && <p className="text-xs text-slate-500">Request #{log.accessRequestId}</p>}</td><td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{new Date(log.createdAt).toLocaleString()}</td><td className="max-w-[260px] px-5 py-4 text-xs text-slate-600">{log.details ? JSON.stringify(log.details) : "—"}</td></tr>)}
            {!loading && !logs.length && <tr><td colSpan="5" className="px-5 py-12 text-center"><p className="font-medium text-slate-700">No activity found</p><p className="mt-1 text-sm text-slate-500">Your recorded access activity will appear here.</p></td></tr>}
          </tbody>
        </table>
      </div>
      <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Showing {pagination.total ? (page - 1) * pagination.pageSize + 1 : 0}–{Math.min(page * pagination.pageSize, pagination.total)} of {pagination.total} events</p><div className="flex items-center gap-3"><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronLeft size={17}/></button><span className="text-sm text-slate-600">Page {pagination.totalPages ? page : 0} of {pagination.totalPages}</span><button aria-label="Next page" disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronRight size={17}/></button></div></footer>
    </section>
  </main>;
}
