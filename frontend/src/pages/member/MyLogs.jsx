import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { ChevronLeft, ChevronRight, Search, ScrollText, X, Clock3, GitBranch, UserRound, FileText } from "lucide-react";

const label = (action) => String(action || "").replaceAll("_", " ").toLowerCase().replace(/^./, (character) => character.toUpperCase());

export default function MyLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    const query = new URLSearchParams({ page: String(page), limit: "10", ...(search.trim() ? { search: search.trim() } : {}) });
    apiRequest(`/my/audit-logs?${query.toString()}`).then((result) => { if (cancelled) return; setLogs(result.auditLogs || []); setPagination(result.pagination || { page, pageSize: 10, total: 0, totalPages: 0 }); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load your activity."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page, search]);

  return <main className="my-logs-page min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="timeline-page-heading"><div><p className="workspace-eyebrow">Your workspace / Activity</p><h1>My activity</h1><p>Actions recorded for your account, including request and access changes.</p></div><span className="timeline-page-meta"><ScrollText size={15}/>{pagination.total} events</span></header>
    {error && <p role="alert" className="workflow-error">{error}</p>}
    <section className="timeline-shell"><header className="timeline-toolbar"><label className="resource-search"><Search size={16}/><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Find an action, resource, or request…"/></label><span className="timeline-scope">Personal activity</span></header>
      {loading ? <div className="timeline-empty">Loading your activity…</div> : logs.length ? <div className="activity-timeline audit-activity-list member-activity-list"><div className="activity-list-head" aria-hidden="true"><span>Activity</span><span>Context</span><span>Request</span><span>Time</span><span/></div>{logs.map((log, index) => <button key={log.id} className="activity-event" onClick={() => setSelected(log)} aria-label={`${label(log.action)}. Open event details.`}><span className="activity-event-marker">{log.action?.includes("ACCESS") ? <GitBranch size={15}/> : <ScrollText size={15}/>}</span><span className="activity-event-content"><span className="activity-event-title">{label(log.action)}</span><span className="activity-event-context">{log.resource?.name || "Account activity"}</span></span><span className="activity-people"><strong>{log.userId === user?.id ? "Performed by you" : log.targetUserId === user?.id ? "Recorded for you" : "Related to your access"}</strong><small>{log.targetUser?.name || "Personal activity"}</small></span><span className="activity-request">{log.accessRequestId ? `Request #${log.accessRequestId}` : "—"}</span><span className="activity-date"><time>{new Date(log.createdAt).toLocaleDateString()}</time><small>{new Date(log.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></span><span className="activity-event-index">{(page - 1) * pagination.pageSize + index + 1}</span></button>)}</div> : <div className="timeline-empty"><span className="queue-empty-icon"><ScrollText size={18}/></span><strong>No activity recorded yet</strong><span>Your request and access history will appear here.</span></div>}
      <footer className="timeline-pagination"><span>Showing {pagination.total ? (page - 1) * pagination.pageSize + 1 : 0}–{Math.min(page * pagination.pageSize, pagination.total)} of {pagination.total}</span><div><button disabled={page <= 1 || loading} aria-label="Previous page" onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16}/></button><b>Page {pagination.totalPages ? page : 0} of {pagination.totalPages}</b><button disabled={page >= pagination.totalPages || loading} aria-label="Next page" onClick={() => setPage((value) => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {selected && <div className="workflow-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="workflow-modal" role="dialog" aria-modal="true" aria-labelledby="my-event-title"><button className="workflow-modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={17}/></button><span className="workflow-modal-icon tone-approve"><ScrollText size={18}/></span><p className="workspace-eyebrow">Activity detail · #{selected.id}</p><h2 id="my-event-title">{label(selected.action)}</h2><dl className="event-detail-list"><div><dt><Clock3 size={14}/>When</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div><div><dt><UserRound size={14}/>Activity scope</dt><dd>{selected.userId === user?.id ? "Performed by you" : selected.targetUserId === user?.id ? "Recorded for your account" : "Related to your access"}</dd></div><div><dt><GitBranch size={14}/>Resource</dt><dd>{selected.resource?.name || "—"}</dd></div><div><dt><FileText size={14}/>Request</dt><dd>{selected.accessRequestId || "—"}</dd></div></dl><pre className="event-json">{JSON.stringify(selected.details || {}, null, 2)}</pre></section></div>}
  </main>;
}
