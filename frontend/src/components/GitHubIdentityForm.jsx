import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function GitHubIdentityForm({ onLoad, onSaved }) {
  const [login, setLogin] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiRequest("/user/me")
      .then(({ user }) => {
        const savedLogin = user.githubLogin || "";
        setLogin(savedLogin);
        onLoad?.(savedLogin);
      })
      .catch(e => setError(e.message));
  }, [onLoad]);
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try { const result = await apiRequest("/me/github", { method: "PATCH", body: JSON.stringify({ githubLogin: login }) }); setLogin(result.githubLogin); setMessage("GitHub username saved."); onSaved?.(result.githubLogin); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return <form onSubmit={save} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
    <div className="flex-1"><label htmlFor="github-login" className="block text-sm font-semibold text-slate-800">Your GitHub username</label><p className="mt-1 text-sm text-slate-500">Required so an approved request can grant repository access to the right account.</p><input id="github-login" required value={login} onChange={e => setLogin(e.target.value)} placeholder="octocat" className="mt-3 w-full max-w-sm rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"/></div>
    <button disabled={busy || !login.trim()} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save username"}</button>
    {message && <span role="status" className="text-sm text-emerald-700">{message}</span>}{error && <span role="alert" className="text-sm text-red-600">{error}</span>}
  </form>;
}
