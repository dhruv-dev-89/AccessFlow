import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Search, ChevronLeft, ChevronRight, Download, ScrollText, X, Clock3, UserRound, GitBranch, Users, FileText } from "lucide-react";

const actionOptions = ["ACCESS_REQUEST_CREATED", "ACCESS_REQUEST_APPROVED", "ACCESS_REQUEST_REJECTED", "ACCESS_GRANTED", "ACCESS_REVOKED", "MEMBER_ADDED", "MEMBER_REMOVED", "APPROVER_ASSIGNED", "APPROVER_REMOVED", "GITHUB_INTEGRATION_CONNECTED", "GITHUB_REPOSITORIES_SYNCED", "ORGANIZATION_CREATED", "RESOURCE_CREATED", "RESOURCE_UPDATED", "RESOURCE_REMOVED"];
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
    apiRequest(`/audit-logs?${query.toString()}`).then((result) => { if (cancelled) return; setLogs(result.auditLogs || []); setPagination(result.pagination || { page, pageSize: 10, total: 0, totalPages: 0 }); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page, search, action]);

  const exportPage = () => {
    const headers = ["Log ID", "Actor", "Action", "Resource", "Target user", "Timestamp", "Details"];
    const rows = logs.map((log) => [log.id, log.user?.email || "System", log.action, log.resource?.name || "", log.targetUser?.email || "", log.createdAt, JSON.stringify(log.details || {})]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `accessflow-audit-page-${page}.csv`; link.click(); URL.revokeObjectURL(url);
  };

  return <main className="audit-log-page min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="timeline-page-heading"><div><p className="workspace-eyebrow">Governance / Activity</p><h1>Audit trail</h1><p>Organization actions with actor, target, resource and timestamp context.</p></div><button onClick={exportPage} disabled={!logs.length} className="timeline-export"><Download size={15}/>Export page</button></header>
    {error && <p role="alert" className="workflow-error">{error}</p>}
    <section className="timeline-shell"><header className="timeline-toolbar"><label className="resource-search"><Search size={16}/><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search activity, people, resources…"/></label><label className="timeline-filter"><span>Event</span><select value={action} onChange={(event) => { setAction(event.target.value); setPage(1); }}><option value="">All activity</option>{actionOptions.map((item) => <option value={item} key={item}>{pretty(item)}</option>)}</select></label></header>
      {loading ? <div className="timeline-empty">Loading organization activity…</div> : logs.length ? <div className="activity-timeline audit-activity-list"><div className="activity-list-head" aria-hidden="true"><span>Activity</span><span>People</span><span>Request</span><span>Time</span><span/></div>{logs.map((log, index) => <button key={log.id} className="activity-event admin-activity-event" onClick={() => setSelected(log)} aria-label={`${pretty(log.action)}. Open event details.`}><span className="activity-event-marker">{log.action?.includes("MEMBER") || log.action?.includes("APPROVER") ? <Users size={15}/> : log.action?.includes("ACCESS") ? <GitBranch size={15}/> : <ScrollText size={15}/>}</span><span className="activity-event-content"><span className="activity-event-title">{pretty(log.action)}</span><span className="activity-event-context">{log.resource?.name || "Organization activity"}</span></span><span className="activity-people"><strong>{log.user?.name || "AccessFlow system"}</strong><small>{log.targetUser ? `For ${log.targetUser.name}` : "No target user"}</small></span><span className="activity-request">{log.accessRequestId ? `Request #${log.accessRequestId}` : "—"}</span><span className="activity-date"><time>{new Date(log.createdAt).toLocaleDateString()}</time><small>{new Date(log.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></span><span className="activity-event-index">{(page - 1) * pagination.pageSize + index + 1}</span></button>)}</div> : <div className="timeline-empty"><span className="queue-empty-icon"><ScrollText size={18}/></span><strong>No matching events</strong><span>New organization actions will appear as they happen.</span></div>}
      <footer className="timeline-pagination"><span>Showing {pagination.total ? (page - 1) * pagination.pageSize + 1 : 0}–{Math.min(page * pagination.pageSize, pagination.total)} of {pagination.total} events</span><div><button disabled={page <= 1 || loading} aria-label="Previous page" onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16}/></button><b>Page {pagination.totalPages ? page : 0} of {pagination.totalPages}</b><button disabled={page >= pagination.totalPages || loading} aria-label="Next page" onClick={() => setPage((value) => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {selected && <div className="workflow-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="workflow-modal" role="dialog" aria-modal="true" aria-labelledby="audit-event-title"><button className="workflow-modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={17}/></button><span className="workflow-modal-icon tone-approve"><ScrollText size={18}/></span><p className="workspace-eyebrow">Organization event · #{selected.id}</p><h2 id="audit-event-title">{pretty(selected.action)}</h2><dl className="event-detail-list"><div><dt><Clock3 size={14}/>When</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd></div><div><dt><UserRound size={14}/>Actor</dt><dd>{selected.user?.name || "AccessFlow system"}{selected.user?.email ? ` · ${selected.user.email}` : ""}</dd></div><div><dt><Users size={14}/>Target</dt><dd>{selected.targetUser ? `${selected.targetUser.name} · ${selected.targetUser.email}` : "—"}</dd></div><div><dt><GitBranch size={14}/>Resource</dt><dd>{selected.resource?.name || "—"}</dd></div><div><dt><FileText size={14}/>Request</dt><dd>{selected.accessRequestId || "—"}</dd></div><div><dt><ScrollText size={14}/>Organization</dt><dd>{selected.organizationId}</dd></div></dl><pre className="event-json">{JSON.stringify(selected.details || {}, null, 2)}</pre></section></div>}
  </main>;
}
