import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { ShieldCheck, Clock, CheckCircle2, XCircle, Building2, Users, RefreshCw } from "lucide-react";

export default function MemberDashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ requests: [], grants: [], organizations: [], joinRequests: [] });
  const [error, setError] = useState("");
  const [busyOrganization, setBusyOrganization] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const isUnassigned = !user?.organizationId;
  const load = async () => {
    try {
      if (isUnassigned) {
        const [orgs, mine] = await Promise.all([apiRequest("/organizations/available"), apiRequest("/my/join-requests")]);
        setData((current) => ({ ...current, organizations: orgs.organizations, joinRequests: mine.joinRequests }));
      } else {
        const [requestData, grantData] = await Promise.all([apiRequest("/getAllRequestsMadeByUser"), apiRequest("/my/access-grants")]);
        setData((current) => ({ ...current, requests: requestData.requestsMadeByUser, grants: grantData.accessGrants }));
      }
    } catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, [isUnassigned]);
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
  const active = data.grants.filter((grant) => !grant.revokedAt && new Date(grant.expiresAt) > new Date()).length;
  const cards = [[ShieldCheck,"Active access",active],[Clock,"Pending requests",data.requests.filter((item)=>item.status==="PENDING").length],[CheckCircle2,"Approved requests",data.requests.filter((item)=>item.status==="APPROVED").length],[XCircle,"Rejected requests",data.requests.filter((item)=>item.status==="REJECTED").length]];
  const latestByOrg = new Map();
  data.joinRequests.forEach((item) => { if (!latestByOrg.has(item.organizationId)) latestByOrg.set(item.organizationId, item); });
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">Member workspace</p><h1 className="mt-1 text-3xl font-bold">Welcome, {user?.name || "Member"}</h1><p className="mt-2 text-slate-500">{isUnassigned ? "Create an organization or request to join one." : "Review your requests and current access grants."}</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {isUnassigned ? <>
      <section className="my-6 grid gap-4 lg:grid-cols-2"><Link to="/onboarding" className="rounded-2xl border bg-white p-6 transition hover:border-blue-300"><Building2 className="text-blue-600"/><h2 className="mt-3 text-lg font-semibold">Create an organization</h2><p className="mt-1 text-sm text-slate-500">Create your workspace. Your account will become its administrator.</p></Link><article className="rounded-2xl border bg-white p-6"><Users className="text-blue-600"/><h2 className="mt-3 text-lg font-semibold">Join an organization</h2><p className="mt-1 text-sm text-slate-500">Request membership. An organization admin must approve you.</p></article></section>
      <section className="mb-6 rounded-2xl border bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Organizations you can join</h2><button onClick={checkMembership} disabled={refreshing} className="inline-flex items-center gap-2 text-sm text-blue-600 disabled:opacity-50"><RefreshCw size={15}/>{refreshing?"Checking...":"Refresh membership"}</button></div>{data.organizations.map((organization)=>{const join=latestByOrg.get(organization.id);return <div key={organization.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-4"><div><p className="font-medium">{organization.name}</p><p className="text-sm text-slate-500">{organization._count.users} people</p></div>{join?.status==="PENDING"?<span className="rounded-full bg-amber-50 px-3 py-1.5 text-sm text-amber-700">Request pending</span>:join?.status==="APPROVED"?<span className="text-sm text-emerald-700">Approved - refresh membership</span>:<button disabled={busyOrganization===organization.id} onClick={()=>requestToJoin(organization.id)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busyOrganization===organization.id?"Sending...":"Request to join"}</button>}</div>;})}{!data.organizations.length&&!error&&<p className="py-6 text-sm text-slate-500">No organizations are available yet.</p>}</section>
      {data.joinRequests.length>0&&<section className="rounded-2xl border bg-white p-5"><h2 className="mb-3 font-semibold">Your organization requests</h2>{data.joinRequests.map((item)=><div key={item.id} className="flex justify-between border-t py-3"><span>{item.organization.name}</span><span className="text-sm text-slate-500">{item.status}</span></div>)}</section>}
    </> : <>
      <section className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([Icon,title,value])=><article key={title} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-slate-500">{title}</p><strong className="text-3xl">{value}</strong></article>)}</section><section className="rounded-2xl border bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recent requests</h2><Link className="text-sm text-blue-600" to="/member/requests">All requests</Link></div>{data.requests.slice(0,6).map((item)=><div key={item.id} className="flex flex-wrap justify-between gap-2 border-t py-3"><span>{item.resource.name}</span><span className="text-sm text-slate-500">{item.status} - {new Date(item.requestedAt).toLocaleDateString()}</span></div>)}{!data.requests.length&&!error&&<p className="py-6 text-sm text-slate-500">No access requests yet. Browse resources to submit one.</p>}</section>
    </>}
  </main>;
}
