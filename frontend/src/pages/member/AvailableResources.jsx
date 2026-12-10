import { useEffect, useMemo, useState } from "react";
import GitHubIdentityForm from "@/components/GitHubIdentityForm";
import { apiRequest } from "@/lib/api";
import { Search, GitBranch, Database, CheckCircle2, Clock3, X, Plus, ShieldCheck, CalendarDays, MessageSquareText, ArrowUpRight, SlidersHorizontal, AlertTriangle } from "lucide-react";

const categories = ["All resources", "Development", "Application"];

export default function AvailableResources() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All resources");
  const [selectedResource, setSelectedResource] = useState(null);
  const [accessLevel, setAccessLevel] = useState("");
  const [duration, setDuration] = useState("30 Days");
  const [reason, setReason] = useState("");
  const [resourceAccess, setResourceAccess] = useState({});
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [githubLogin, setGithubLogin] = useState(null);
  const [editGithubLogin, setEditGithubLogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest("/available-resources"), apiRequest("/getAllRequestsMadeByUser"), apiRequest("/my/access-grants")])
      .then(([{ resources: items = [] }, { requestsMadeByUser = [] }, { accessGrants = [] }]) => {
        const mapped = items.map((item) => ({ ...item, category: item.provider === "GITHUB" ? "Development" : "Application", owner: item.provider === "GITHUB" ? item.metadata?.fullName?.split("/")[0] || "GitHub" : "Organization", icon: item.provider === "GITHUB" ? GitBranch : Database }));
        const states = {};
        const now = Date.now();
        accessGrants.forEach((grant) => { if (!grant.revokedAt && new Date(grant.expiresAt).getTime() > now) states[String(grant.resource.id)] = { status: "accessed", expiresAt: grant.expiresAt }; });
        requestsMadeByUser.forEach((item) => { const id = String(item.resource.id); if (item.status === "PENDING" && states[id]?.status !== "accessed") states[id] = { status: "pending" }; });
        setResources(mapped); setResourceAccess(states);
      })
      .catch((error) => setRequestError(error.message || "Could not load the resource catalog."))
      .finally(() => setLoading(false));
  }, []);

  const filteredResources = useMemo(() => resources.filter((item) => {
    const query = search.trim().toLowerCase();
    const searchable = [item.name, item.description, item.metadata?.fullName, item.owner, item.provider].some((value) => String(value || "").toLowerCase().includes(query));
    return searchable && (category === "All resources" || item.category === category);
  }), [resources, search, category]);

  const openResource = (resource) => { setSelectedResource(resource); setAccessLevel(""); setReason(""); setRequestError(""); setEditGithubLogin(false); };
  const handleRequest = async () => {
    if (!selectedResource || (selectedResource.provider !== "GITHUB" && !accessLevel) || !reason.trim()) return;
    if (resourceAccess[String(selectedResource.id)]) return;
    if (selectedResource.provider === "GITHUB" && !githubLogin?.trim()) { setRequestError("Save your GitHub username before requesting this repository."); return; }
    setSubmitting(true); setRequestError("");
    try {
      await apiRequest("/access-requests", { method: "POST", body: JSON.stringify({ resourceId: selectedResource.id, reason: reason.trim() }) });
      setResourceAccess((current) => ({ ...current, [String(selectedResource.id)]: { status: "pending" } }));
      setSelectedResource(null); setAccessLevel(""); setDuration("30 Days"); setReason(""); setShowSuccess(true);
    } catch (error) { setRequestError(error.message || "Your request could not be submitted."); }
    finally { setSubmitting(false); }
  };

  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="resource-explorer-heading"><div><p className="workspace-eyebrow">Catalog / Organization resources</p><h1>Find a resource</h1><p>Search connected repositories and organization tools, then request only the access you need.</p></div><div className="resource-count"><GitBranch size={15}/>{resources.length} resources</div></header>
    {requestError && !selectedResource && <div role="alert" className="workflow-error"><AlertTriangle size={16}/><span>{requestError}</span><button onClick={() => setRequestError("")} aria-label="Dismiss">×</button></div>}
    <section className="resource-explorer">
      <div className="resource-catalog"><header className="resource-toolbar"><label className="resource-search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search repositories, tools, owners…"/></label><label className="resource-filter"><SlidersHorizontal size={15}/><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter resources by type">{categories.map((item) => <option key={item}>{item}</option>)}</select></label></header>
        <div className="resource-results-head"><span>Resource</span><span>Type / owner</span><span>Access status</span></div>
        <div className="resource-result-list">{loading ? <div className="resource-empty">Loading available resources…</div> : filteredResources.map((resource) => { const Icon = resource.icon; const state = resourceAccess[String(resource.id)]; const isAccessed = state?.status === "accessed"; const isPending = state?.status === "pending"; return <button key={resource.id} className="resource-result" onClick={() => openResource(resource)}><span className="resource-result-icon"><Icon size={18}/></span><span className="resource-result-main"><strong>{resource.name}</strong><small>{resource.provider === "GITHUB" ? resource.metadata?.fullName || "GitHub repository" : resource.description || "Organization resource"}</small></span><span className="resource-result-owner"><strong>{resource.category}</strong><small>{resource.owner}</small></span><span className={`resource-state ${isAccessed ? "resource-state-active" : isPending ? "resource-state-pending" : "resource-state-open"}`}>{isAccessed ? <><CheckCircle2 size={13}/>Accessed</> : isPending ? <><Clock3 size={13}/>Pending</> : "Available"}</span><ArrowUpRight className="resource-result-open" size={15}/></button>; })}
        {!loading && !filteredResources.length && <div className="resource-empty"><Search size={22}/><strong>{resources.length ? "No matching resources" : "No resources available yet"}</strong><span>{resources.length ? "Try another search or resource type." : "Your organization’s connected resources will appear here."}</span></div>}</div>
        <footer className="resource-list-footer">Showing {filteredResources.length} of {resources.length} resources</footer>
      </div>
      <aside className={`resource-context-panel ${selectedResource ? "resource-context-open" : ""}`} aria-label="Resource details and request form">{selectedResource ? <><header className="resource-context-head"><span className="workspace-eyebrow">Resource details</span><button onClick={() => setSelectedResource(null)} aria-label="Close resource details"><X size={17}/></button></header><div className="resource-context-identity"><span className="detail-resource-icon">{selectedResource.provider === "GITHUB" ? <GitBranch size={20}/> : <Database size={20}/>}</span><div><h2>{selectedResource.name}</h2><p>{selectedResource.provider === "GITHUB" ? selectedResource.metadata?.fullName || "GitHub repository" : "Organization resource"}</p></div></div><p className="resource-context-description">{selectedResource.description || "No additional resource description is available."}</p><div className="resource-context-tags"><span>{selectedResource.category}</span><span>{selectedResource.owner}</span>{selectedResource.provider === "GITHUB" && <span>GitHub App</span>}</div><div className="detail-separator"/>
        {resourceAccess[String(selectedResource.id)]?.status === "accessed" ? <div className="resource-status-message status-message-active"><CheckCircle2 size={16}/><span>Active access until {new Date(resourceAccess[String(selectedResource.id)].expiresAt).toLocaleString()}.</span></div> : resourceAccess[String(selectedResource.id)]?.status === "pending" ? <div className="resource-status-message status-message-pending"><Clock3 size={16}/><span>Your request is waiting for review.</span></div> : <><div className="request-form-section"><h3>Request access</h3><p>Explain the work you need to complete with this resource.</p>{selectedResource.provider === "GITHUB" ? <div className="github-permission-note"><ShieldCheck size={15}/><span>GitHub permission: <strong>Read access (pull)</strong></span></div> : <label className="request-form-field">Access level<select value={accessLevel} onChange={(event) => setAccessLevel(event.target.value)}><option value="">Select access level</option>{(selectedResource.access || ["Request access"]).map((level) => <option key={level}>{level}</option>)}</select></label>}
          {selectedResource.provider === "GITHUB" && (githubLogin && !editGithubLogin ? <div className="github-identity-saved"><span>GitHub account <strong>@{githubLogin}</strong></span><button onClick={() => setEditGithubLogin(true)}>Change</button></div> : <div className="github-identity-block"><p>GitHub username is required to provision a repository invitation.</p><GitHubIdentityForm onLoad={setGithubLogin} onSaved={(login) => { setGithubLogin(login); setEditGithubLogin(false); }}/></div>)}
          {selectedResource.provider !== "GITHUB" && <label className="request-form-field">Requested duration<select value={duration} onChange={(event) => setDuration(event.target.value)}><option>7 Days</option><option>15 Days</option><option>30 Days</option><option>60 Days</option><option>90 Days</option></select></label>}
          <label className="request-form-field">Reason for request<textarea rows="4" value={reason} maxLength={1000} onChange={(event) => setReason(event.target.value)} placeholder="What task requires this access?"/><small>{reason.length}/1000</small></label>
          {requestError && <p role="alert" className="request-inline-error">{requestError}</p>}</div><div className="request-form-footer"><p>Access is reviewed before it is granted.</p><button disabled={submitting || !reason.trim() || (selectedResource.provider !== "GITHUB" && !accessLevel) || (selectedResource.provider === "GITHUB" && !githubLogin?.trim())} onClick={handleRequest}><Plus size={15}/>{submitting ? "Submitting…" : "Submit request"}</button></div></>}
        </> : <div className="resource-context-empty"><span className="detail-resource-icon"><GitBranch size={19}/></span><strong>Choose a resource</strong><p>Select a catalog item to see its owner and access requirements.</p></div>}</aside>
    </section>
    {showSuccess && <div className="product-toast" role="status"><CheckCircle2 size={18}/><span><strong>Request submitted</strong><small>Your request is now in the approval queue.</small></span><button onClick={() => setShowSuccess(false)} aria-label="Dismiss"><X size={15}/></button></div>}
  </main>;
}
