import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ArrowRight, Building2, CircleUserRound, ExternalLink } from "lucide-react";

export default function DashBoard() {
  const [data, setData] = useState({ organizations: [], users: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([apiRequest("/admin/organizations"), apiRequest("/admin/users")])
      .then(([orgs, users]) => setData({ organizations: orgs.organizations || [], users: users.users || [] }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const activeOrganizations = data.organizations.filter((organization) => organization.isActive).length;
  const activeUsers = data.users.filter((person) => person.isActive).length;
  return <main className="super-admin-dashboard min-h-screen bg-slate-50 p-6 lg:p-8">
    <header><p className="text-sm font-medium text-blue-700">Platform administration</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Platform overview</h1><p className="mt-2 text-sm text-slate-500">Manage organization lifecycle and platform user status.</p></header>
    {error && <p role="alert" className="my-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">Platform data could not be loaded: {error}</p>}
    <section className="superadmin-metric-strip" aria-label="Platform overview metrics">{[
      ["Organizations", data.organizations.length, "Registered workspaces"],
      ["Active organizations", activeOrganizations, "Available workspaces"],
      ["Platform users", data.users.length, "All registered accounts"],
      ["Active accounts", activeUsers, "Currently enabled"],
    ].map(([label, value, hint]) => <div className="superadmin-metric" key={label}><span>{label}</span><strong>{loading ? "—" : value}</strong><small>{hint}</small></div>)}</section>
    <section className="platform-overview-grid mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(18rem,.75fr)]">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600"><Building2 size={18}/></span><div><h2 className="font-semibold text-slate-900">Organizations</h2><p className="mt-0.5 text-sm text-slate-500">{loading ? "Loading workspaces…" : `${data.organizations.length} organizations`}</p></div></div><Link to="/organizations" className="text-sm font-medium text-blue-700">Manage</Link></header><div className="divide-y divide-slate-100">{data.organizations.slice(0, 6).map((org) => <div key={org.id} className="flex items-center gap-3 px-5 py-3.5"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{org.name}</p><p className="mt-1 text-xs text-slate-500">Created {new Date(org.createdAt).toLocaleDateString()}</p></div><span className={`rounded-md px-2 py-1 text-xs font-medium ${org.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{org.isActive ? "Active" : "Inactive"}</span><ExternalLink size={14} className="text-slate-400"/></div>)}{!loading && !data.organizations.length && <p className="px-5 py-10 text-center text-sm text-slate-500">No organizations are registered yet.</p>}</div><Link to="/organizations" className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Open organization management <ArrowRight size={15}/></Link></article>
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600"><CircleUserRound size={18}/></span><div><h2 className="font-semibold text-slate-900">Platform users</h2><p className="mt-0.5 text-sm text-slate-500">{loading ? "Loading accounts…" : `${data.users.length} accounts`}</p></div></div><Link to="/all-users" className="text-sm font-medium text-blue-700">Manage</Link></header><div className="divide-y divide-slate-100">{data.users.slice(0, 6).map((person) => <div key={person.id} className="flex items-center gap-3 px-5 py-3.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{person.name?.slice(0, 2).toUpperCase() || "U"}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{person.name}</p><p className="mt-1 truncate text-xs text-slate-500">{person.email}</p></div><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">{person.role?.replaceAll("_", " ")}</span></div>)}{!loading && !data.users.length && <p className="px-5 py-10 text-center text-sm text-slate-500">No platform users found.</p>}</div><Link to="/all-users" className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Open user management <ArrowRight size={15}/></Link></article>
    </section>
  </main>;
}
