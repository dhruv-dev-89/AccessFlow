import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { ArrowRight, Building2, Check, ChevronLeft, ChevronRight, GitBranch, RefreshCw, Search, Users, X } from "lucide-react";

export default function MemberDashboard() {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState({ requests: [], grants: [], organizations: [], joinRequests: [] });
  const [error, setError] = useState("");
  const [busyOrganization, setBusyOrganization] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [directory, setDirectory] = useState([]);
  const [directorySearch, setDirectorySearch] = useState("");
  const [directoryPage, setDirectoryPage] = useState(1);
  const [directoryPagination, setDirectoryPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const isUnassigned = !user?.organizationId;

  const load = async () => {
    try {
      if (isUnassigned) {
        const [orgs, mine] = await Promise.all([apiRequest("/organizations/available"), apiRequest("/my/join-requests")]);
        setData((current) => ({ ...current, organizations: orgs.organizations || [], joinRequests: mine.joinRequests || [] }));
      } else {
        const [requestData, grantData] = await Promise.all([apiRequest("/getAllRequestsMadeByUser"), apiRequest("/my/access-grants")]);
        setData((current) => ({ ...current, requests: requestData.requestsMadeByUser || [], grants: grantData.accessGrants || [] }));
      }
    } catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, [isUnassigned]);
  useEffect(() => {
    if (isUnassigned) return undefined;
    let cancelled = false;
    setDirectoryLoading(true);
    const query = new URLSearchParams({ page: String(directoryPage), limit: "10", ...(directorySearch.trim() ? { search: directorySearch.trim() } : {}) });
    apiRequest(`/organization/directory?${query.toString()}`).then(({ users, pagination }) => { if (!cancelled) { setDirectory(users || []); setDirectoryPagination(pagination); } })
      .catch((err) => { if (!cancelled) setError(err.message); }).finally(() => { if (!cancelled) setDirectoryLoading(false); });
    return () => { cancelled = true; };
  }, [isUnassigned, directorySearch, directoryPage]);

  const requestToJoin = async (organizationId) => {
    setError(""); setBusyOrganization(organizationId);
    try { await apiRequest(`/join-requests/${organizationId}`, { method: "POST" }); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusyOrganization(null); }
  };
  const checkMembership = async () => {
    setRefreshing(true); setError("");
    try { const current = await refreshUser(); if (!current?.organizationId) await load(); }
    catch (err) { setError(err.message); }
    finally { setRefreshing(false); }
  };
  const now = new Date();
  const activeGrants = data.grants.filter((grant) => !grant.revokedAt && new Date(grant.expiresAt) > now);
  const pendingRequests = data.requests.filter((request) => request.status === "PENDING");
  const approvedRequests = data.requests.filter((request) => request.status === "APPROVED");
  const expiringSoon = activeGrants.filter((grant) => new Date(grant.expiresAt).getTime() - now.getTime() <= 7 * 24 * 60 * 60 * 1000).length;
  const latestByOrg = new Map();
  data.joinRequests.forEach((item) => { if (!latestByOrg.has(item.organizationId)) latestByOrg.set(item.organizationId, item); });

  return <main className="member-dashboard min-h-screen bg-slate-50 p-6 lg:p-8">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-blue-700">Personal workspace</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Welcome, {user?.name || "Member"}</h1><p className="mt-2 text-sm text-slate-500">{isUnassigned ? "Find an organization to join, or create a workspace of your own." : "Your requested access, active grants and organization in one place."}</p></div>{!isUnassigned && <Link to="/member/resources" className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><GitBranch size={16}/>Browse resources <ArrowRight size={15}/></Link>}</header>
    {error && <p role="alert" className="my-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {isUnassigned ? <div className="mt-6 space-y-5">
      <section className="grid gap-4 sm:grid-cols-2"><Link to="/onboarding" className="group flex min-h-36 items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"><span className="rounded-lg bg-blue-50 p-2.5 text-blue-700"><Building2 size={19}/></span><span><span className="block font-semibold text-slate-900">Create an organization</span><span className="mt-1 block text-sm leading-5 text-slate-500">Start a workspace and manage its members and resource access.</span><span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-700">Create workspace <ArrowRight size={14}/></span></span></Link><article className="flex min-h-36 items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><span className="rounded-lg bg-slate-100 p-2.5 text-slate-600"><Users size={19}/></span><span><span className="block font-semibold text-slate-900">Join your team</span><span className="mt-1 block text-sm leading-5 text-slate-500">Browse organizations below and ask an admin to add you.</span></span></article></section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center"><div><h2 className="font-semibold text-slate-900">Organizations you can join</h2><p className="mt-1 text-sm text-slate-500">Membership requests are sent to the organization’s admins.</p></div><button onClick={checkMembership} disabled={refreshing} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 disabled:opacity-50"><RefreshCw size={14}/>{refreshing ? "Checking…" : "Refresh status"}</button></header><div className="divide-y divide-slate-100">{data.organizations.map((organization) => { const join = latestByOrg.get(organization.id); return <div key={organization.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium text-slate-900">{organization.name}</p><p className="mt-1 text-sm text-slate-500">{organization._count?.users ?? 0} members</p></div>{join?.status === "PENDING" ? <span className="w-fit rounded-md bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800">Request pending</span> : join?.status === "APPROVED" ? <span className="inline-flex w-fit items-center gap-1.5 text-sm text-emerald-700"><Check size={15}/>Approved · refresh membership</span> : <button disabled={busyOrganization === organization.id} onClick={() => requestToJoin(organization.id)} className="w-fit rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white disabled:opacity-50">{busyOrganization === organization.id ? "Sending…" : "Request to join"}</button>}</div>; })}{!data.organizations.length && <div className="px-5 py-12 text-center"><Building2 className="mx-auto text-slate-300" size={24}/><p className="mt-3 text-sm font-medium text-slate-800">No organizations are open to join yet</p><p className="mt-1 text-sm text-slate-500">You can create an organization or check back later.</p></div>}</div>
      {data.joinRequests.length > 0 && <footer className="border-t border-slate-100 px-5 py-4"><h3 className="mb-2 text-sm font-semibold text-slate-800">Your membership requests</h3>{data.joinRequests.map((item) => <div key={item.id} className="flex justify-between border-t border-slate-100 py-2.5 text-sm"><span>{item.organization.name}</span><span className="text-slate-500">{item.status.toLowerCase()}</span></div>)}</footer>}</section>
    </div> : <div className="mt-6 space-y-5">
      <section className="member-metric-strip" aria-label="Your access overview">{[
        ["Pending requests", pendingRequests.length, "Awaiting a decision", "/member/requests"],
        ["Approved requests", approvedRequests.length, "Decision recorded", "/member/requests"],
        ["Active grants", activeGrants.length, "Available now", "/member/grants"],
        ["Expiring soon", expiringSoon, "Next 7 days", "/member/grants"],
      ].map(([label, value, hint, to]) => <Link key={label} to={to} className="member-metric-item"><span>{label}</span><strong>{value}</strong><small>{hint}</small></Link>)}</section>
      <section className="member-access-layout grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)]"><article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex items-start justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">My requests</h2><p className="mt-1 text-sm text-slate-500">Track decisions on the access you asked for.</p></div><Link to="/member/requests" className="text-sm font-medium text-blue-700">View all</Link></header><div className="divide-y divide-slate-100">{data.requests.slice(0, 5).map((item) => <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{item.resource?.name || "Resource"}</p><p className="mt-1 text-xs text-slate-500">Requested {new Date(item.requestedAt).toLocaleDateString()}</p></div><span className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${item.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : item.status === "REJECTED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>{item.status.toLowerCase()}</span></div>)}{!data.requests.length && <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-slate-800">No requests yet</p><p className="mt-1 text-sm text-slate-500">Browse the catalog to request the access you need.</p><Link to="/member/resources" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-700">Browse resources <ArrowRight size={14}/></Link></div>}</div></article>
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex items-start justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Active grants</h2><p className="mt-1 text-sm text-slate-500">Time-limited access currently assigned to you.</p></div><Link to="/member/grants" className="text-sm font-medium text-blue-700">View all</Link></header><div className="divide-y divide-slate-100">{activeGrants.slice(0, 5).map((grant) => <div key={grant.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{grant.resource?.name || "Resource"}</p><p className="mt-1 text-xs text-slate-500">Access expires {new Date(grant.expiresAt).toLocaleDateString()}</p></div><span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-emerald-700"><Check size={14}/>Active</span></div>)}{!activeGrants.length && <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-slate-800">No active grants</p><p className="mt-1 text-sm text-slate-500">Approved and provisioned access will appear here.</p></div>}</div></article></section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center"><div className="flex-1"><h2 className="font-semibold text-slate-900">Organization directory</h2><p className="mt-1 text-sm text-slate-500">People in your organization.</p></div><label className="relative sm:w-72"><span className="sr-only">Search organization members</span><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={directorySearch} onChange={(event) => { setDirectorySearch(event.target.value); setDirectoryPage(1); }} placeholder="Search by name" className="w-full rounded-lg border px-3 py-2 pl-9 text-sm"/></label></header><div className="divide-y divide-slate-100">{directoryLoading ? <p className="p-6 text-center text-sm text-slate-500">Loading directory…</p> : directory.map((person) => <button key={person.id} onClick={() => setSelectedPerson(person)} className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-slate-50"><span><span className="block text-sm font-medium text-slate-800">{person.name}</span><span className="mt-0.5 block text-xs text-slate-500">{person.email}</span></span><span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{person.role.toLowerCase()}</span></button>)}{!directoryLoading && !directory.length && <p className="p-6 text-center text-sm text-slate-500">No organization members match this search.</p>}</div><footer className="flex items-center justify-between border-t border-slate-100 p-3"><button disabled={directoryPage <= 1 || directoryLoading} onClick={() => setDirectoryPage((value) => value - 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft size={15}/>Previous</button><span className="text-xs text-slate-500">Page {directoryPagination.totalPages ? directoryPagination.page : 0} of {directoryPagination.totalPages}</span><button disabled={directoryPage >= directoryPagination.totalPages || directoryLoading} onClick={() => setDirectoryPage((value) => value + 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next<ChevronRight size={15}/></button></footer></section>
    </div>}
    {selectedPerson && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelectedPerson(null)}><section className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between"><h2 className="font-semibold">Organization member</h2><button onClick={() => setSelectedPerson(null)} aria-label="Close"><X size={18}/></button></div><p className="mt-4 text-lg font-semibold">{selectedPerson.name}</p><p className="mt-1 text-sm text-slate-500">{selectedPerson.email}</p><p className="mt-1 text-sm text-slate-500">{selectedPerson.role.toLowerCase()}</p></section></div>}
  </main>;
}
