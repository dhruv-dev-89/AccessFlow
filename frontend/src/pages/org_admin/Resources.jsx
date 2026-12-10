import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import GitHubIntegrationPanel from "@/components/GitHubIntegrationPanel";
import { Search, Plus, GitBranch, Database, ArrowUpRight, Pencil, Trash2, X, ExternalLink, LoaderCircle, AlertTriangle, Boxes, SlidersHorizontal } from "lucide-react";

const isGithub = (resource) => String(resource.provider || "").toUpperCase() === "GITHUB";
const repoName = (resource) => resource.metadata?.fullName || resource.name;

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [busy, setBusy] = useState(false);

  const loadResources = useCallback(async () => {
    setLoading(true);
    try {
      const { resources: rows = [] } = await apiRequest("/resources");
      setResources(rows);
      setSelectedId((current) => current && rows.some((item) => String(item.id) === current) ? current : String(rows[0]?.id || ""));
      setApiError("");
    } catch (error) { setApiError(error.message || "Could not load organization resources."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadResources(); }, [loadResources]);

  const filtered = useMemo(() => resources.filter((resource) => {
    const query = search.trim().toLowerCase();
    const searchable = [resource.name, resource.description, resource.externalId, resource.metadata?.fullName, resource.provider].some((value) => String(value || "").toLowerCase().includes(query));
    const providerMatches = providerFilter === "ALL" || (providerFilter === "GITHUB" ? isGithub(resource) : !isGithub(resource));
    return searchable && providerMatches;
  }), [resources, search, providerFilter]);
  const selected = filtered.find((item) => String(item.id) === selectedId) || null;

  const startCreate = () => { setEditing(null); setForm({ name: "", description: "" }); setShowForm(true); };
  const startEdit = (resource) => { setEditing(resource); setForm({ name: resource.name || "", description: resource.description || "" }); setShowForm(true); };
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setApiError("");
    try {
      const path = editing ? `/update-resource/${editing.id}` : "/resource";
      await apiRequest(path, { method: editing ? "PATCH" : "POST", body: JSON.stringify({ name: form.name.trim(), description: form.description.trim() }) });
      await loadResources(); setShowForm(false); setEditing(null);
    } catch (error) { setApiError(error.message || "Could not save the resource."); }
    finally { setBusy(false); }
  };
  const remove = async (resource) => {
    if (!window.confirm(`Remove ${resource.name} from this organization?`)) return;
    setApiError(""); setBusy(true);
    try { await apiRequest(`/delete-resource/${resource.id}`, { method: "DELETE" }); setSelectedId(null); await loadResources(); }
    catch (error) { setApiError(error.message || "Could not remove this resource."); }
    finally { setBusy(false); }
  };

  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="resource-explorer-heading"><div><p className="workspace-eyebrow">Organization / Catalog</p><h1>Resource directory</h1><p>GitHub repositories and managed resources available to this organization.</p></div><button onClick={startCreate} className="resource-primary-action"><Plus size={16}/>Add resource</button></header>
    {apiError && <div role="alert" className="workflow-error"><AlertTriangle size={16}/><span>{apiError}</span><button onClick={() => setApiError("")} aria-label="Dismiss">×</button></div>}
    <details className="integration-disclosure"><summary><span className="integration-summary-mark"><GitBranch size={17}/></span><span><strong>GitHub App connection</strong><small>Connect an installation or refresh the organization repository catalog</small></span><span className="integration-summary-action">Manage integration</span></summary><div className="integration-disclosure-body"><GitHubIntegrationPanel onSynced={loadResources}/></div></details>
    <section className="admin-resource-explorer"><div className="admin-resource-list"><header className="resource-toolbar"><label className="resource-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search repository, resource, or owner…"/></label><label className="resource-filter"><SlidersHorizontal size={15}/><select value={providerFilter} onChange={(event) => setProviderFilter(event.target.value)} aria-label="Filter by resource source"><option value="ALL">All sources</option><option value="GITHUB">GitHub</option><option value="MANUAL">Manual</option></select></label></header><div className="resource-results-head admin-resource-columns"><span>Resource</span><span>Source</span><span>Type</span><span/></div>
      <div className="resource-result-list">{loading ? <div className="resource-empty"><LoaderCircle className="animate-spin" size={19}/>Loading resources…</div> : filtered.length ? filtered.map((resource) => <button key={resource.id} className={`resource-result admin-resource-row ${String(resource.id) === selectedId ? "is-current" : ""}`} onClick={() => setSelectedId(String(resource.id))}><span className="resource-result-icon">{isGithub(resource) ? <GitBranch size={17}/> : <Database size={17}/>}</span><span className="resource-result-main"><strong>{resource.name}</strong><small>{isGithub(resource) ? repoName(resource) : resource.description || "Manual organization resource"}</small></span><span className="resource-result-owner"><strong>{isGithub(resource) ? "GitHub App" : "Manual"}</strong><small>{resource.resourceType || (isGithub(resource) ? "Repository" : "Resource")}</small></span><span className="resource-result-open"><ArrowUpRight size={15}/></span></button>) : <div className="resource-empty"><Boxes size={23}/><strong>{resources.length ? "No matching resources" : "No resources in this workspace"}</strong><span>{resources.length ? "Adjust your search or source filter." : "Connect GitHub to sync repositories, or add a managed resource."}</span>{!resources.length && <button onClick={startCreate} className="resource-empty-action"><Plus size={14}/>Add a manual resource</button>}</div>}</div><footer className="resource-list-footer">{filtered.length} of {resources.length} resources</footer></div>
      <aside className={`admin-resource-detail ${selected ? "admin-resource-detail-open" : ""}`}>{selected ? <><header className="admin-detail-heading"><span className="workspace-eyebrow">Resource profile</span><div className="flex items-center gap-2"><span className={`resource-source-pill ${isGithub(selected) ? "source-github" : "source-manual"}`}>{isGithub(selected) ? "GitHub" : "Manual"}</span><button className="admin-detail-close" onClick={() => setSelectedId(null)} aria-label="Close resource details"><X size={16}/></button></div></header><div className="resource-context-identity"><span className="detail-resource-icon">{isGithub(selected) ? <GitBranch size={20}/> : <Database size={20}/>}</span><div><h2>{selected.name}</h2><p>{repoName(selected)}</p></div></div>{selected.description && <p className="resource-context-description">{selected.description}</p>}<div className="detail-separator"/><dl className="resource-fact-list"><div><dt>Provider</dt><dd>{selected.provider}</dd></div><div><dt>Resource type</dt><dd>{selected.resourceType || (isGithub(selected) ? "Repository" : "Managed resource")}</dd></div><div><dt>External ID</dt><dd>{selected.externalId || "—"}</dd></div><div><dt>Added</dt><dd>{new Date(selected.createdAt).toLocaleDateString()}</dd></div></dl>{selected.externalUrl && <a className="resource-external-link" href={selected.externalUrl} target="_blank" rel="noreferrer"><ExternalLink size={14}/>Open repository</a>}<div className="admin-resource-detail-actions">{!isGithub(selected) && <><button onClick={() => startEdit(selected)}><Pencil size={14}/>Edit</button><button disabled={busy} className="remove-resource-action" onClick={() => remove(selected)}><Trash2 size={14}/>Remove</button></>}</div></> : <div className="resource-context-empty"><span className="detail-resource-icon"><Boxes size={19}/></span><strong>Resource details</strong><p>Select a repository or resource to inspect its source and identifiers.</p></div>}</aside></section>
    {showForm && <div className="workflow-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setShowForm(false); }}><section className="workflow-modal" role="dialog" aria-modal="true" aria-labelledby="resource-form-title"><button className="workflow-modal-close" onClick={() => !busy && setShowForm(false)} aria-label="Close"><X size={17}/></button><span className="workflow-modal-icon tone-approve"><Database size={18}/></span><p className="workspace-eyebrow">Organization catalog</p><h2 id="resource-form-title">{editing ? "Edit resource" : "Add a manual resource"}</h2><p className="workflow-modal-copy">Add the resource name and a short description. Provider and access status are managed by AccessFlow.</p><form onSubmit={submit} className="resource-form"><label className="duration-field">Resource name<input required minLength={2} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Production database"/></label><label className="duration-field">Description<textarea rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="What is this resource used for?"/></label><div className="workflow-modal-actions"><button type="button" className="action-cancel" onClick={() => setShowForm(false)} disabled={busy}>Cancel</button><button className="action-approve" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add resource"}</button></div></form></section></div>}
  </main>;
}
