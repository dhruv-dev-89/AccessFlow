import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Search, Clock3, Check, X, GitBranch, UserRound, CalendarDays, MessageSquareText, ArrowUpRight, ShieldCheck, AlertTriangle } from "lucide-react";

const presets = { "2h": "2 hours", "12h": "12 hours", "1d": "1 day", "7d": "7 days", "15d": "15 days", "30d": "30 days" };
const formatAction = (action) => String(action || "").replaceAll("_", " ").toLowerCase().replace(/^./, (character) => character.toUpperCase());

export default function AccessRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState(null);
  const [busy, setBusy] = useState(false);
  const [duration, setDuration] = useState("30d");
  const [customAmount, setCustomAmount] = useState("2");
  const [customUnit, setCustomUnit] = useState("hours");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { accessRequests = [] } = await apiRequest("/getAllRequests");
      setRequests(accessRequests.filter((item) => item.status === "PENDING"));
      setSelectedId((current) => current && accessRequests.some((item) => String(item.id) === current && item.status === "PENDING") ? current : String(accessRequests.find((item) => item.status === "PENDING")?.id || ""));
      setError("");
    } catch (requestError) { setError(requestError.message || "Could not load access requests."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return requests;
    return requests.filter((item) => [item.requestedBy?.name, item.requestedBy?.email, item.resource?.name, item.resource?.metadata?.fullName, String(item.id), item.reason].some((value) => String(value || "").toLowerCase().includes(query)));
  }, [requests, search]);
  const selected = visible.find((item) => String(item.id) === selectedId) || null;

  const durationMinutes = duration === "custom" ? Number(customAmount) * (customUnit === "days" ? 1440 : 60) : ({ "2h": 120, "12h": 720, "1d": 1440, "7d": 10080, "15d": 21600, "30d": 43200 }[duration] || 0);
  const canApprove = Number.isSafeInteger(durationMinutes) && durationMinutes >= 120 && durationMinutes <= 43200;
  const chosenDuration = duration === "custom" ? `${customAmount} ${customUnit}` : presets[duration];

  const decide = async () => {
    if (!decision || busy) return;
    if (decision.action === "APPROVE" && !canApprove) { setError("Access duration must be between 2 hours and 30 days."); return; }
    setBusy(true); setError("");
    try {
      if (decision.action === "APPROVE") {
        await apiRequest(`/approval/${decision.request.id}`, { method: "POST", body: JSON.stringify({}) });
        const expiresAt = new Date(Date.now() + durationMinutes * 60_000).toISOString();
        try { await apiRequest("/access-grants", { method: "POST", body: JSON.stringify({ accessRequestId: decision.request.id, expiresAt }) }); }
        catch (grantError) { await load(); setDecision(null); setError(`Request approved, but the grant is still pending. Retry it from Access Grants. ${grantError.message}`); setBusy(false); return; }
      } else {
        await apiRequest(`/rejected/${decision.request.id}`, { method: "POST", body: JSON.stringify({}) });
      }
      setDecision(null); setSelectedId(null); await load();
    } catch (requestError) { setError(requestError.message || "The request could not be updated."); }
    finally { setBusy(false); }
  };

  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="request-workspace-heading"><div><p className="workspace-eyebrow">Access control / Decisions</p><h1>Request review</h1><p>Review the request context, decide, and track what still needs attention.</p></div><div className="queue-counter"><Clock3 size={15}/><strong>{requests.length}</strong><span>awaiting decision</span></div></header>
    {error && <div role="alert" className="workflow-error"><AlertTriangle size={16}/><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss">×</button></div>}
    <section className="request-split-view" aria-label="Access request review workspace">
      <div className="request-queue">
        <header className="request-queue-header"><div className="queue-tabs"><span className="queue-tab-active">Pending <b>{requests.length}</b></span><span className="queue-tab-muted">Needs your decision</span></div><label className="request-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people, resources, IDs…"/></label></header>
        {loading ? <div className="queue-empty">Loading access requests…</div> : visible.length ? <div className="request-rows">{visible.map((item) => { const active = String(item.id) === selectedId; const person = item.requestedBy || {}; const resource = item.resource || {}; return <button key={item.id} className={`request-row ${active ? "is-selected" : ""}`} onClick={() => setSelectedId(String(item.id))}>
          <span className="request-row-glyph"><UserRound size={17}/></span><span className="request-row-copy"><span className="request-row-title">{resource.name || "Resource"}<small>#{item.id}</small></span><span className="request-row-subtitle">{person.name || "Member"} · {resource.provider === "GITHUB" ? "GitHub repository" : "Resource"}</span><span className="request-row-subtitle request-row-time">{item.requestedAt ? new Date(item.requestedAt).toLocaleDateString() : "Recently submitted"}</span></span><span className="status-pill status-pending">Pending</span>
        </button>; })}</div> : <div className="queue-empty"><span className="queue-empty-icon"><Check size={20}/></span><strong>{search ? "No matching requests" : "Queue is clear"}</strong><span>{search ? "Try a different name, resource, or request ID." : "New access requests will appear here."}</span></div>}
        <footer className="queue-footer">{visible.length} of {requests.length} pending requests</footer>
      </div>
      <aside className="request-detail-panel" aria-label="Selected request details">
        {selected ? <><div className="detail-panel-top"><span className="workspace-eyebrow">Request #{selected.id}</span><span className="status-pill status-pending">Pending review</span></div><div className="detail-resource"><span className="detail-resource-icon"><GitBranch size={19}/></span><div><h2>{selected.resource?.name || "Resource request"}</h2><p>{selected.resource?.provider === "GITHUB" ? selected.resource?.metadata?.fullName || "GitHub repository" : "Organization resource"}</p></div></div><div className="detail-separator"/><div className="detail-section"><h3>Requested by</h3><div className="detail-person"><span className="detail-avatar">{selected.requestedBy?.name?.slice(0, 2).toUpperCase() || "U"}</span><div><strong>{selected.requestedBy?.name || "Organization member"}</strong><span>{selected.requestedBy?.email || ""}</span></div><span className="detail-role">{formatAction(selected.requestedBy?.role || "MEMBER")}</span></div></div><div className="detail-facts"><div><CalendarDays size={15}/><span>Submitted</span><strong>{selected.requestedAt ? new Date(selected.requestedAt).toLocaleString() : "—"}</strong></div><div><ShieldCheck size={15}/><span>Provisioning</span><strong>{selected.resource?.provider === "GITHUB" ? "GitHub invitation" : "Managed grant"}</strong></div></div><div className="detail-section detail-reason"><h3><MessageSquareText size={15}/> Request context</h3><p>{selected.reason || "No additional context was provided."}</p></div><div className="detail-review-note"><span className="note-mark">i</span><p>Approving starts provisioning. Grant duration is confirmed with this decision.</p></div><div className="detail-actions"><button className="action-reject" onClick={() => setDecision({ request: selected, action: "REJECT" })}><X size={15}/>Reject</button><button className="action-approve" onClick={() => setDecision({ request: selected, action: "APPROVE" })}><Check size={15}/>Approve access<ArrowUpRight size={14}/></button></div></> : <div className="detail-unselected"><span className="detail-resource-icon"><GitBranch size={20}/></span><strong>Select a request</strong><p>Choose an item in the queue to inspect its context and decide.</p></div>}
      </aside>
    </section>
    {decision && <div className="workflow-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setDecision(null); }}><section className="workflow-modal" role="dialog" aria-modal="true" aria-labelledby="request-confirm-title"><button className="workflow-modal-close" onClick={() => !busy && setDecision(null)} aria-label="Close"><X size={17}/></button><span className={`workflow-modal-icon ${decision.action === "APPROVE" ? "tone-approve" : "tone-reject"}`}>{decision.action === "APPROVE" ? <Check size={19}/> : <X size={19}/>}</span><p className="workspace-eyebrow">{decision.action === "APPROVE" ? "Confirm provisioning" : "Review decision"}</p><h2 id="request-confirm-title">{decision.action === "APPROVE" ? "Approve this request?" : "Reject this request?"}</h2><p className="workflow-modal-copy"><strong>{decision.request.requestedBy?.name}</strong> will {decision.action === "APPROVE" ? "receive access to" : "not receive access to"} <strong>{decision.request.resource?.name}</strong>.</p>{decision.action === "APPROVE" && <label className="duration-field">Access duration<select value={duration} onChange={(event) => setDuration(event.target.value)}><option value="2h">2 hours</option><option value="12h">12 hours</option><option value="1d">1 day</option><option value="7d">7 days</option><option value="15d">15 days</option><option value="30d">30 days</option><option value="custom">Custom duration</option></select>{duration === "custom" && <span className="custom-duration"><input type="number" aria-label="Custom duration" value={customAmount} min={customUnit === "days" ? 1 : 2} max={customUnit === "days" ? 30 : 720} onChange={(event) => setCustomAmount(event.target.value)}/><select aria-label="Duration unit" value={customUnit} onChange={(event) => { setCustomUnit(event.target.value); setCustomAmount(event.target.value === "days" ? "1" : "2"); }}><option value="hours">Hours</option><option value="days">Days</option></select></span>}{!canApprove && <small className="duration-hint-error">Choose a duration from 2 hours to 30 days.</small>}</label>}{decision.action === "APPROVE" && <p className="workflow-modal-note">{decision.request.resource?.provider === "GITHUB" ? `GitHub collaborator invitation will be initiated for ${chosenDuration}.` : `An AccessFlow grant will be active for ${chosenDuration}.`}</p>}<div className="workflow-modal-actions"><button className="action-cancel" onClick={() => setDecision(null)} disabled={busy}>Cancel</button><button className={decision.action === "APPROVE" ? "action-approve" : "action-reject-filled"} onClick={decide} disabled={busy || (decision.action === "APPROVE" && !canApprove)}>{busy ? "Saving…" : decision.action === "APPROVE" ? "Approve request" : "Reject request"}</button></div></section></div>}
  </main>;
}
