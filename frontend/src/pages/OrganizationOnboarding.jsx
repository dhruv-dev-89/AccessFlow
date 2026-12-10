import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import BrandMark from "@/components/BrandMark";

export default function OrganizationOnboarding() {
  const [name, setName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await apiRequest("/create-organization", { method: "POST", body: JSON.stringify({ name, companyEmail }) });
      const user = await refreshUser();
      navigate(user?.role === "ADMIN" ? "/org-admin/dashboard" : "/member/dashboard", { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <main className="flex min-h-screen items-center justify-center bg-[#F5F5F2] p-6"><form onSubmit={submit} className="w-full max-w-lg space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><div className="flex items-center gap-3"><BrandMark size={40}/><div><p className="font-semibold text-[#171B24]">AccessFlow</p><p className="text-[9px] tracking-[0.16em] text-slate-500">ACCESS MANAGEMENT</p></div></div><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Workspace setup</p><h1 className="mt-2 text-2xl font-bold text-slate-900">Create your organization</h1><p className="mt-2 text-sm text-slate-500">Your account will become the administrator of the organization you create.</p></div><label className="block text-sm font-medium text-slate-700">Organization name<input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /></label><label className="block text-sm font-medium text-slate-700">Company contact email<input type="email" value={companyEmail} onChange={(event) => setCompanyEmail(event.target.value)} placeholder="it@example.com" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" /><span className="mt-1 block text-xs font-normal text-slate-500">Platform administrators use this address to contact your organization.</span></label>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#151923] px-4 py-3 font-semibold text-white transition hover:bg-[#2A3040] disabled:opacity-50">{busy ? "Creating…" : "Create organization"}</button><button type="button" onClick={() => { localStorage.removeItem("accessflowToken"); window.location.assign("/login"); }} className="w-full text-sm text-slate-500">Sign out</button></form></main>;
}
