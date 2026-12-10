import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Search, ShieldCheck, Clock3, XCircle, ExternalLink, ChevronRight, X } from "lucide-react";

export default function MyGrants() {
  const [grants, setGrants] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiRequest("/my/access-grants").then(({ accessGrants }) => setGrants(accessGrants.map((item) => ({
      id: item.id, resource: item.resource.name, provider: item.resource.provider,
      url: item.resource.externalUrl, grantedAt: item.grantedAt, expiresAt: item.expiresAt,
      revokedAt: item.revokedAt, requestId: item.accessRequestId, reason: item.accessRequest?.reason,
      status: item.revokedAt ? "Revoked" : new Date(item.expiresAt) <= new Date() ? "Expired" : "Active",
    })))).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => grants.filter((item) =>
    (status === "All" || item.status === status) &&
    [item.resource, item.provider, String(item.id)].some((value) => value.toLowerCase().includes(query.toLowerCase()))
  ), [grants, query, status]);
  const active = grants.filter((item) => item.status === "Active");
  const expiring = active.filter((item) => {
    const remaining = new Date(item.expiresAt).getTime() - Date.now();
    return remaining >= 0 && remaining <= 15 * 86400000;
  }).length;
  const formatDate = (value) => new Date(value).toLocaleString();

  return <div className="workspace-page">
    <header className="workspace-page-header"><div><span className="workspace-eyebrow">PERSONAL ACCESS</span><h1>My grants</h1><p>Your current and previous resource access, including expiration and request context.</p></div><div className="my-grants-summary"><ShieldCheck size={17}/><span><strong>{active.length}</strong> active grants</span>{expiring > 0 && <span className="my-grants-expiring"><Clock3 size={14}/>{expiring} expiring soon</span>}</div></header>
    {error && <p className="workspace-alert" role="alert">{error}</p>}
    <section className="grant-inventory member-grant-inventory">
      <header className="grant-inventory-toolbar"><div><span className="workspace-eyebrow">ACCESS HISTORY</span><h2>Resources with access <small>{filtered.length}</small></h2></div><div className="grant-filters"><label><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a resource"/></label><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter grant status"><option>All</option><option>Active</option><option>Expired</option><option>Revoked</option></select></div></header>
      {loading ? <div className="grant-empty">Loading your grants…</div> : filtered.length === 0 ? <div className="grant-empty"><ShieldCheck size={22}/><strong>No grants match this view</strong><span>Granted access will appear here.</span></div> : <div className="grant-list">{filtered.map((grant) => <button key={grant.id} className="grant-list-row" onClick={() => setSelected(grant)}><span className={`grant-status-dot grant-status-${grant.status.toLowerCase()}`}/><span className="grant-list-main"><strong>{grant.resource}</strong><span>{grant.provider === "GITHUB" ? "GitHub repository · Read access" : grant.provider}</span></span><span className="grant-list-expiry"><small>{grant.status === "Active" ? "EXPIRES" : grant.status.toUpperCase()}</small><span>{formatDate(grant.expiresAt)}</span></span><ChevronRight size={16}/></button>)}</div>}
    </section>
    {selected && <div className="grant-detail-backdrop" onClick={() => setSelected(null)}><aside className="grant-detail-panel" role="dialog" aria-modal="true" aria-label="Grant details" onClick={(e) => e.stopPropagation()}><header><div><span className="workspace-eyebrow">MY ACCESS · #{selected.id}</span><h2>{selected.resource}</h2></div><button aria-label="Close details" onClick={() => setSelected(null)}><X size={17}/></button></header><dl className="grant-detail-facts"><div><dt>Status</dt><dd>{selected.status}</dd></div><div><dt>Provider</dt><dd>{selected.provider}</dd></div><div><dt>Granted</dt><dd>{formatDate(selected.grantedAt)}</dd></div><div><dt>Expires</dt><dd>{formatDate(selected.expiresAt)}</dd></div><div><dt>Request</dt><dd>#{selected.requestId}</dd></div>{selected.revokedAt && <div><dt>Revoked</dt><dd>{formatDate(selected.revokedAt)}</dd></div>}{selected.reason && <div><dt>Your request reason</dt><dd>{selected.reason}</dd></div>}</dl>{selected.url && <a className="grant-repository-link" href={selected.url} target="_blank" rel="noreferrer">Open repository <ExternalLink size={14}/></a>}</aside></div>}
  </div>;
}
