import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Link } from "react-router-dom";
import { Search, Clock3, Check, X, GitBranch, UserRound, CalendarDays, MessageSquareText, ShieldCheck, AlertTriangle, ArrowRight } from "lucide-react";

export default function PendingRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { accessRequests = [] } = await apiRequest("/getAllRequests");
      const pending = accessRequests.filter((item) => item.status === "PENDING");
      setRequests(pending);
      setSelectedId((current) => current && pending.some((item) => String(item.id) === current) ? current : String(pending[0]?.id || ""));
      setError("");
    } catch (requestError) { setError(requestError.message || "Could not load the approval queue."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((item) => !query || [item.requestedBy?.name, item.requestedBy?.email, item.resource?.name, item.resource?.metadata?.fullName, String(item.id), item.reason].some((value) => String(value || "").toLowerCase().includes(query)));
  }, [requests, search]);
  const selected = visible.find((item) => String(item.id) === selectedId) || null;

  const submitDecision = async () => {
    if (!decision || busy) return;
    setBusy(true); setError("");
    try {
      await apiRequest(`/${decision.action === "APPROVED" ? "approval" : "rejected"}/${decision.request.id}`, { method: "POST", body: JSON.stringify({ comment: comment.trim() }) });
      setDecision(null); setComment(""); setSelectedId(null); await load();
    } catch (requestError) { setError(requestError.message || "Could not record this decision."); }
    finally { setBusy(false); }
  };

  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="request-workspace-heading"><div><p className="workspace-eyebrow">Approval responsibility</p><h1>Decision queue</h1><p>Review the purpose and scope before you approve or reject a request.</p></div><div className="queue-counter"><Clock3 size={15}/><strong>{requests.length}</strong><span>waiting for review</span></div></header>
    {error && <div role="alert" className="workflow-error"><AlertTriangle size={16}/><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss">×</button></div>}
    <section className="request-split-view" aria-label="Approval queue">
      <div className="request-queue"><header className="request-queue-header"><div className="queue-tabs"><span className="queue-tab-active">Pending <b>{requests.length}</b></span><Link className="queue-tab-link" to="/approver/history">Decision history <ArrowRight size={13}/></Link></div><label className="request-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search requester or resource…"/></label></header>
        {loading ? <div className="queue-empty">Loading approval queue…</div> : visible.length ? <div className="request-rows">{visible.map((item) => <button key={item.id} className={`request-row ${String(item.id) === selectedId ? "is-selected" : ""}`} onClick={() => setSelectedId(String(item.id))}><span className="request-row-glyph"><UserRound size={17}/></span><span className="request-row-copy"><span className="request-row-title">{item.resource?.name || "Resource"}<small>#{item.id}</small></span><span className="request-row-subtitle">{item.requestedBy?.name || "Member"} · {item.requestedBy?.role === "APPROVER" ? "Approver" : "Member"}</span><span className="request-row-subtitle request-row-time">{item.requestedAt ? new Date(item.requestedAt).toLocaleDateString() : "Recently submitted"}</span></span><span className="status-pill status-pending">Pending</span></button>)}</div> : <div className="queue-empty"><span className="queue-empty-icon"><Check size={20}/></span><strong>{search ? "No matching requests" : "Nothing to review"}</strong><span>{search ? "Try another search." : "Eligible requests will appear here."}</span></div>}
        <footer className="queue-footer">Showing {visible.length} of {requests.length} requests</footer>
      </div>
      <aside className="request-detail-panel" aria-label="Request details">{selected ? <><div className="detail-panel-top"><span className="workspace-eyebrow">Request #{selected.id}</span><span className="status-pill status-pending">Pending</span></div><div className="detail-resource"><span className="detail-resource-icon"><GitBranch size={19}/></span><div><h2>{selected.resource?.name || "Access request"}</h2><p>{selected.resource?.provider === "GITHUB" ? selected.resource?.metadata?.fullName || "GitHub repository" : "Organization resource"}</p></div></div><div className="detail-separator"/><div className="detail-section"><h3>Requested by</h3><div className="detail-person"><span className="detail-avatar">{selected.requestedBy?.name?.slice(0, 2).toUpperCase() || "U"}</span><div><strong>{selected.requestedBy?.name || "Member"}</strong><span>{selected.requestedBy?.email || ""}</span></div><span className="detail-role">{selected.requestedBy?.role === "APPROVER" ? "Approver" : "Member"}</span></div></div><div className="detail-facts"><div><CalendarDays size={15}/><span>Requested</span><strong>{selected.requestedAt ? new Date(selected.requestedAt).toLocaleString() : "—"}</strong></div><div><ShieldCheck size={15}/><span>Access</span><strong>{selected.resource?.provider === "GITHUB" ? "Read (pull)" : "Per resource policy"}</strong></div></div><div className="detail-section detail-reason"><h3><MessageSquareText size={15}/> Why access is needed</h3><p>{selected.reason || "No additional context was provided."}</p></div><div className="detail-review-note"><span className="note-mark">i</span><p>Your decision is recorded for the request. After approval, the organization admin handles provisioning and expiry.</p></div><div className="detail-actions"><button className="action-reject" onClick={() => setDecision({ request: selected, action: "REJECTED" })}><X size={15}/>Reject</button><button className="action-approve" onClick={() => setDecision({ request: selected, action: "APPROVED" })}><Check size={15}/>Approve request<ArrowRight size={14}/></button></div></> : <div className="detail-unselected"><span className="detail-resource-icon"><GitBranch size={20}/></span><strong>Select a request</strong><p>Inspect the requester and access purpose before deciding.</p></div>}</aside>
    </section>
    {decision && <div className="workflow-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setDecision(null); }}><section className="workflow-modal" role="dialog" aria-modal="true" aria-labelledby="approval-confirm-title"><button className="workflow-modal-close" onClick={() => !busy && setDecision(null)} aria-label="Close"><X size={17}/></button><span className={`workflow-modal-icon ${decision.action === "APPROVED" ? "tone-approve" : "tone-reject"}`}>{decision.action === "APPROVED" ? <Check size={19}/> : <X size={19}/>}</span><p className="workspace-eyebrow">Confirm decision</p><h2 id="approval-confirm-title">{decision.action === "APPROVED" ? "Approve request?" : "Reject request?"}</h2><p className="workflow-modal-copy"><strong>{decision.request.requestedBy?.name}</strong> · {decision.request.resource?.name}</p>{decision.action === "REJECTED" && <label className="duration-field">Reason (optional)<textarea rows="3" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add context for the requester"/></label>}<div className="workflow-modal-actions"><button className="action-cancel" onClick={() => setDecision(null)} disabled={busy}>Cancel</button><button className={decision.action === "APPROVED" ? "action-approve" : "action-reject-filled"} onClick={submitDecision} disabled={busy}>{busy ? "Saving…" : decision.action === "APPROVED" ? "Approve" : "Reject"}</button></div></section></div>}
  </main>;
}
