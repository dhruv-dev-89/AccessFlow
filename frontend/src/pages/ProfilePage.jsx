import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { CircleUserRound, Mail, Shield, Save, Building2 } from "lucide-react";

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
  const initials = (user?.name || "U").trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return <div className="workspace-page profile-workspace">
    <header className="workspace-page-header"><div><span className="workspace-eyebrow">ACCOUNT</span><h1>Profile & preferences</h1><p>Manage the personal details used across your AccessFlow workspace.</p></div></header>
    <div className="profile-layout">
      <aside className="profile-summary"><span className="profile-avatar">{initials}</span><h2>{user?.name || "Your profile"}</h2><p>{user?.email}</p><div><Shield size={15}/><span>{user?.role?.replaceAll("_", " ") || "Member"}</span></div>{user?.organization?.name && <div><Building2 size={15}/><span>{user.organization.name}</span></div>}<small>Role and organization membership are managed by your organization.</small></aside>
      <form onSubmit={save} className="profile-form">
        <header><CircleUserRound size={18}/><div><h2>Personal information</h2><p>These details identify your account in requests and audit activity.</p></div></header>
        <label>Full name<span><CircleUserRound size={16}/><input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></span></label>
        <label>Email address<span><Mail size={16}/><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/></span></label>
        {error && <p role="alert" className="workspace-alert">{error}</p>}{message && <p role="status" className="profile-success">{message}</p>}
        <footer><button disabled={busy}><Save size={15}/>{busy ? "Saving…" : "Save changes"}</button></footer>
      </form>
    </div>
  </div>;
}
