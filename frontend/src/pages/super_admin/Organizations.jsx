import { useEffect, useState } from "react";
import { Building2, Search, Mail, Ban } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const load = async () => { try { const { organizations: rows } = await apiRequest("/admin/organizations"); setOrganizations(rows); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const deactivate = async (org) => {
    if (!window.confirm(`Deactivate ${org.name}? Data will be retained and organization members will lose access.`)) return;
    setError("");
    try { await apiRequest(`/admin/organizations/${org.id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  };
  const shown = organizations.filter((org) => `${org.name} ${org.companyEmail || ""}`.toLowerCase().includes(search.toLowerCase()));
  return <main className="superadmin-list-page space-y-6 p-4 sm:p-6 lg:p-8">
    <header><h1 className="text-2xl font-bold text-slate-900">Organizations</h1><p className="mt-1 text-sm text-slate-500">Platform-level organization contact and lifecycle management.</p></header>
    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search organization or contact email" className="min-w-0 flex-1 outline-none"/><span className="text-sm text-slate-500">{shown.length} organizations</span></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Organization</th><th className="px-5 py-3">Company contact</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Created</th><th className="px-5 py-3">Action</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{shown.map((org) => <tr key={org.id}><td className="px-5 py-4"><span className="flex items-center gap-2 font-medium text-slate-800"><Building2 size={17} className="text-blue-600"/>{org.name}</span></td><td className="px-5 py-4 text-sm">{org.companyEmail ? <a className="inline-flex items-center gap-2 text-blue-700 hover:underline" href={`mailto:${org.companyEmail}`}><Mail size={15}/>{org.companyEmail}</a> : <span className="text-slate-400">No contact email registered</span>}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${org.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{org.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4 text-sm text-slate-600">{new Date(org.createdAt).toLocaleDateString()}</td><td className="px-5 py-4">{org.isActive && <button onClick={() => deactivate(org)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Ban size={14}/>Deactivate</button>}</td></tr>)}
          {shown.length === 0 && <tr><td colSpan="5" className="px-5 py-12 text-center text-sm text-slate-500">No organizations found.</td></tr>}</tbody></table></div>
    </section>
  </main>;
}
