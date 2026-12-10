import { useEffect, useState } from "react";
import { Search, Ban, CheckCircle2, Users } from "lucide-react";
import { apiRequest } from "@/lib/api";

const labels = { SUPER_ADMIN: "Super Admin", ADMIN: "Admin", APPROVER: "Approver", MEMBER: "Member" };
export default function AllUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const load = async () => { try { const { users: rows } = await apiRequest("/admin/users"); setUsers(rows); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const toggle = async (user) => {
    setError("");
    try { await apiRequest(`/admin/users/${user.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !user.isActive }) }); await load(); }
    catch (e) { setError(e.message); }
  };
  const shown = users.filter((user) => `${user.name} ${user.email} ${labels[user.role]}`.toLowerCase().includes(search.toLowerCase()));
  return <main className="superadmin-list-page space-y-6 p-4 sm:p-6 lg:p-8">
    <header><h1 className="text-2xl font-bold text-slate-900">Platform users</h1><p className="mt-1 text-sm text-slate-500">Manage account status. Organization memberships and activity are not available here.</p></header>
    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or role" className="min-w-0 flex-1 outline-none"/><span className="flex items-center gap-1 text-sm text-slate-500"><Users size={16}/>{shown.length}</span></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">User</th><th className="px-5 py-3">Platform role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Registered</th><th className="px-5 py-3">Action</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{shown.map((user) => <tr key={user.id}><td className="px-5 py-4"><p className="font-medium text-slate-800">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></td><td className="px-5 py-4 text-sm text-slate-700">{labels[user.role] || user.role}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{user.isActive ? "Active" : "Deactivated"}</span></td><td className="px-5 py-4 text-sm text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><button onClick={() => toggle(user)} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${user.isActive ? "border-red-200 text-red-700 hover:bg-red-50" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>{user.isActive ? <><Ban size={14}/>Deactivate</> : <><CheckCircle2 size={14}/>Activate</>}</button></td></tr>)}
          {shown.length === 0 && <tr><td colSpan="5" className="px-5 py-12 text-center text-sm text-slate-500">No users found.</td></tr>}</tbody></table></div>
    </section>
  </main>;
}
