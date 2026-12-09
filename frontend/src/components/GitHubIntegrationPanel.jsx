import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Code2, LoaderCircle, RefreshCw, Unplug } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function GitHubIntegrationPanel({ onSynced }) {
  const [integration, setIntegration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [availableInstallations, setAvailableInstallations] = useState([]);
  const refresh = useCallback(async () => {
    setLoading(true);
    try { setIntegration((await apiRequest("/integrations/github")).integration); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    refresh();
    const callback = new URLSearchParams(window.location.search).get("github");
    if (callback) {
      setMessage(callback === "connected" ? "GitHub connected and repositories synchronized." : callback === "cancelled" ? "GitHub setup was cancelled." : "GitHub setup did not complete. Start again to retry.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [refresh]);
  const run = async (fn) => {
    setBusy(true); setError(""); setMessage("");
    try { await fn(); await refresh(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const connect = () => run(async () => {
    const result = await apiRequest("/integrations/github/install");
    if (result.installationUrl) {
      window.location.assign(result.installationUrl);
      return;
    }
    if (result.connected) {
      setAvailableInstallations([]);
      setMessage(`Connected ${result.accountLogin}; synchronized ${result.synchronized} repositories.`);
      await onSynced?.();
      return;
    }
    setAvailableInstallations(result.installations || []);
  });
  const linkInstallation = (installationId) => run(async () => {
    const result = await apiRequest(`/integrations/github/installations/${installationId}`, { method: "POST" });
    setAvailableInstallations([]);
    setMessage(`Connected ${result.accountLogin}; synchronized ${result.synchronized} repositories.`);
    await onSynced?.();
  });
  const sync = () => run(async () => {
    const result = await apiRequest("/integrations/github/sync", { method: "POST" });
    setMessage(`Synchronized ${result.synchronized} repositories; ${result.removed} no longer available.`);
    await onSynced?.();
  });
  const disconnect = () => {
    if (window.confirm("Disconnect GitHub from this AccessFlow organization? Active grants must be revoked first. This will not uninstall the GitHub App.")) {
      run(async () => { const result = await apiRequest("/integrations/github", { method: "DELETE" }); setMessage(result.message); });
    }
  };
  return <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800"><Code2 size={22}/></span>
        <div><h2 className="font-semibold text-slate-900">GitHub resources</h2>
          <p className="mt-1 text-sm text-slate-500">{loading ? "Checking connection…" : integration ? <><span className={integration.status === "ACTIVE" ? "text-emerald-700" : "text-amber-700"}>{integration.status}</span> · <strong>{integration.accountLogin}</strong> ({integration.accountType}) · {integration.repositories.length} repositories. Members can request access to these repositories.</> : error ? "Could not check the GitHub connection." : "Connect the installed GitHub App to this organization. Synced repositories will appear here for access requests."}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {integration ? <>
          {integration.status !== "ACTIVE" && <button disabled={busy} onClick={connect} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">Reconnect GitHub</button>}
          <button disabled={busy} onClick={sync} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={16}/>Sync repositories</button>
          <button disabled={busy} onClick={disconnect} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"><Unplug size={16}/>Disconnect</button>
        </> : error ? <button disabled={busy || loading} onClick={refresh} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={16}/>Retry connection check</button> : <button disabled={busy || loading} onClick={connect} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={16}/> : <Code2 size={16}/>}Connect GitHub</button>}
      </div>
    </div>
    {message && <p role="status" className="mt-4 flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 size={16}/>{message}</p>}
    {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
    {availableInstallations.length > 0 && <div className="mt-5 rounded-xl border border-slate-200 p-4">
      <p className="mb-3 text-sm font-medium text-slate-700">Choose the installed GitHub account to link to this organization:</p>
      <div className="flex flex-wrap gap-2">{availableInstallations.map(item => <button key={item.id} disabled={busy} onClick={() => linkInstallation(item.id)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{item.accountLogin} ({item.accountType})</button>)}</div>
    </div>}
    {integration?.repositories?.length > 0 && <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-100">
      {integration.repositories.map(repo => <div key={repo.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div><a href={repo.externalUrl} target="_blank" rel="noreferrer" className="font-medium text-blue-700 hover:underline">{repo.metadata?.fullName || repo.name}</a><p className="text-sm text-slate-500">{repo.description || "No description"}</p></div>
        <span className="text-xs text-slate-500">{repo.metadata?.removed ? "No longer installed" : repo.metadata?.disconnected ? "Disconnected" : repo.metadata?.private ? "Private" : "Public"} · {repo.resourceType}</span>
      </div>)}
    </div>}
  </section>;
}
