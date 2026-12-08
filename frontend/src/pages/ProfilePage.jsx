import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) setForm({ name: user.name, email: user.email }); }, [user]);
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try { await apiRequest("/user/me", { method: "PATCH", body: JSON.stringify(form) }); await refreshUser(); setMessage("Profile updated."); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <div className="min-h-screen bg-[#f8fafc] p-6"><form onSubmit={save} className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div><p className="text-sm text-blue-700">Account</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Profile</h1><p className="mt-2 text-sm text-slate-500">Your role is managed by your organization and cannot be changed here.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Full name<input required minLength={2} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label><label className="text-sm font-medium text-slate-700">Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label></div><p className="text-sm text-slate-500">Role: <strong>{user?.role}</strong></p>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}{message && <p role="status" className="text-sm text-emerald-700">{message}</p>}<button disabled={busy} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save profile"}</button></form></div>;
}
