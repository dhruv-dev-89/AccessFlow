import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Search, ShieldCheck, Clock3, Ban, ExternalLink, ChevronRight, Users, X } from "lucide-react";

const presets = { "2h": 120, "12h": 720, "1d": 1440, "7d": 10080, "15d": 21600, "30d": 43200 };
const presetNames = { "2h": "2 hours", "12h": "12 hours", "1d": "1 day", "7d": "7 days", "15d": "15 days", "30d": "30 days" };
const toGrant = (item) => ({
  id: item.id, user: item.user.name, email: item.user.email, resource: item.resource.name,
  provider: item.resource.provider, url: item.resource.externalUrl, grantedAt: item.grantedAt,
  expiresAt: item.expiresAt, requestId: item.accessRequestId, reason: item.accessRequest?.reason,
  status: item.revokedAt ? "Revoked" : new Date(item.expiresAt) <= new Date() ? "Expired" : "Active",
});

export default function AccessGrants() {
  const [grants, setGrants] = useState([]);
  const [approved, setApproved] = useState([]);
  const [durations, setDurations] = useState({});
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [{ accessgrant }, { accessRequests }] = await Promise.all([apiRequest("/access-grants"), apiRequest("/getAllRequests")]);
      setGrants(accessgrant.map(toGrant));
      setApproved(accessRequests.filter((item) => item.status === "APPROVED" && !item.accessGrant).map((item) => ({
        id: item.id, user: item.requestedBy.name, resource: item.resource.name, provider: item.resource.provider,
      })));
      setError("");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => grants.filter((grant) =>
    (status === "All" || grant.status === status) &&
    [grant.user, grant.email, grant.resource, String(grant.id)].some((value) => value.toLowerCase().includes(query.toLowerCase()))
  ), [grants, status, query]);

  const grantAccess = async (request) => {
    const choice = durations[request.id] || { preset: "30d", amount: "2", unit: "hours" };
    const minutes = choice.preset === "custom" ? Number(choice.amount) * (choice.unit === "days" ? 1440 : 60) : presets[choice.preset];
    if (!Number.isSafeInteger(minutes) || minutes < 120 || minutes > 43200) return setError("Grant duration must be between 2 hours and 30 days.");
    const label = choice.preset === "custom" ? `${choice.amount} ${choice.unit}` : presetNames[choice.preset];
    const message = request.provider === "GITHUB"
      ? `Grant ${request.user} GitHub access to ${request.resource} for ${label}? GitHub will send an invitation if required.`
      : `Create a ${label} AccessFlow grant for ${request.user} to ${request.resource}?`;
    if (!window.confirm(message)) return;
    setBusy(String(request.id)); setError("");
    try {
      await apiRequest("/access-grants", { method: "POST", body: JSON.stringify({ accessRequestId: request.id, expiresAt: new Date(Date.now() + minutes * 60000).toISOString() }) });
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  };

  const revoke = async (grant) => {
    if (!window.confirm(`Revoke ${grant.user}'s access to ${grant.resource}?`)) return;
    setBusy(String(grant.id)); setError("");
    try {
      await apiRequest(`/access-grants/${grant.id}/revoke`, { method: "PATCH" });
      setSelected(null); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  };

  const setDuration = (id, next) => setDurations((current) => ({ ...current, [id]: { ...(current[id] || { amount: "2", unit: "hours" }), ...next } }));
  const date = (value) => new Date(value).toLocaleString();

  return <div className="workspace-page">
    <header className="workspace-page-header"><div><span className="workspace-eyebrow">ORGANIZATION / ACCESS</span><h1>Access inventory</h1><p>See who can access each resource, when access expires, and manage outstanding grants.</p></div></header>
    {error && <p className="workspace-alert" role="alert">{error}</p>}

    {approved.length > 0 && <section className="grant-ready-section">
      <header><div><span className="workspace-eyebrow">APPROVED · READY TO PROVISION</span><h2>Access approved, grant pending</h2></div><span className="grant-ready-count">{approved.length}</span></header>
      <p className="grant-ready-copy">Choose the access period. GitHub grants send the collaborator invitation after you confirm.</p>
      <div className="grant-ready-list">{approved.map((request) => {
        const choice = durations[request.id] || { preset: "30d", amount: "2", unit: "hours" };
        return <article key={request.id} className="grant-ready-row"><div className="grant-ready-identity"><strong>{request.resource}</strong><span>{request.user} · {request.provider === "GITHUB" ? "GitHub repository" : "Resource"}</span></div>
          <div className="grant-duration-controls"><select aria-label={`Grant duration for ${request.resource}`} value={choice.preset} onChange={(e) => setDuration(request.id, { preset: e.target.value })}><option value="2h">2 hours</option><option value="12h">12 hours</option><option value="1d">1 day</option><option value="7d">7 days</option><option value="15d">15 days</option><option value="30d">30 days</option><option value="custom">Custom</option></select>
            {choice.preset === "custom" && <><input aria-label="Custom duration" type="number" min={choice.unit === "days" ? 1 : 2} max={choice.unit === "days" ? 30 : 720} value={choice.amount} onChange={(e) => setDuration(request.id, { amount: e.target.value })}/><select aria-label="Custom duration unit" value={choice.unit} onChange={(e) => setDuration(request.id, { unit: e.target.value, amount: e.target.value === "days" ? "1" : "2" })}><option value="hours">Hours</option><option value="days">Days</option></select></>}
            <button disabled={busy === String(request.id)} onClick={() => grantAccess(request)}>{busy === String(request.id) ? "Granting…" : "Grant access"}</button></div>
        </article>;
      })}</div>
    </section>}

    <section className="grant-inventory">
      <header className="grant-inventory-toolbar"><div><span className="workspace-eyebrow">PROVISIONED ACCESS</span><h2>Current and past grants <small>{filtered.length}</small></h2></div><div className="grant-filters"><label><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a member or resource"/></label><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter grant status"><option>All</option><option>Active</option><option>Expired</option><option>Revoked</option></select></div></header>
      {loading ? <div className="grant-empty">Loading access inventory…</div> : filtered.length === 0 ? <div className="grant-empty"><ShieldCheck size={22}/><strong>No grants match this view</strong><span>Try another search or status filter.</span></div> : <div className="grant-list">{filtered.map((grant) => <button key={grant.id} className="grant-list-row" onClick={() => setSelected(grant)}><span className={`grant-status-dot grant-status-${grant.status.toLowerCase()}`}/><span className="grant-list-main"><strong>{grant.resource}</strong><span>{grant.user} · {grant.email}</span></span><span className="grant-list-expiry"><small>{grant.status === "Active" ? "EXPIRES" : grant.status.toUpperCase()}</small><span>{grant.status === "Active" ? date(grant.expiresAt) : date(grant.expiresAt)}</span></span><ChevronRight size={16}/></button>)}</div>}
    </section>

    {selected && <div className="grant-detail-backdrop" onClick={() => setSelected(null)}><aside className="grant-detail-panel" role="dialog" aria-modal="true" aria-label="Grant details" onClick={(e) => e.stopPropagation()}><header><div><span className="workspace-eyebrow">GRANT DETAILS · #{selected.id}</span><h2>{selected.resource}</h2></div><button aria-label="Close details" onClick={() => setSelected(null)}><X size={17}/></button></header><div className="grant-detail-member"><span className="grant-avatar">{selected.user.slice(0,1).toUpperCase()}</span><div><strong>{selected.user}</strong><span>{selected.email}</span></div></div><dl className="grant-detail-facts"><div><dt>Status</dt><dd>{selected.status}</dd></div><div><dt>Provider</dt><dd>{selected.provider}</dd></div><div><dt>Granted</dt><dd>{date(selected.grantedAt)}</dd></div><div><dt>Expires</dt><dd>{date(selected.expiresAt)}</dd></div><div><dt>Request</dt><dd>#{selected.requestId}</dd></div>{selected.reason && <div><dt>Request reason</dt><dd>{selected.reason}</dd></div>}</dl>{selected.url && <a className="grant-repository-link" href={selected.url} target="_blank" rel="noreferrer">Open repository <ExternalLink size={14}/></a>}{selected.status === "Active" && <button className="grant-revoke-button" disabled={busy === String(selected.id)} onClick={() => revoke(selected)}><Ban size={15}/>{busy === String(selected.id) ? "Revoking…" : "Revoke access"}</button>}</aside></div>}
  </div>;
}
