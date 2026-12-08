import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ShieldCheck, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function MemberDashboard() {
  const [data, setData] = useState({ requests: [], grants: [] });
  const [error, setError] = useState("");
  useEffect(() => { Promise.all([apiRequest("/getAllRequestsMadeByUser"), apiRequest("/my/access-grants")]).then(([requestData, grantData]) => setData({ requests: requestData.requestsMadeByUser, grants: grantData.accessGrants })).catch((err) => setError(err.message)); }, []);
  const active = data.grants.filter((grant) => !grant.revokedAt && new Date(grant.expiresAt) > new Date()).length;
  const cards = [[ShieldCheck,"Active access",active],[Clock,"Pending requests",data.requests.filter((item)=>item.status==="PENDING").length],[CheckCircle2,"Approved requests",data.requests.filter((item)=>item.status==="APPROVED").length],[XCircle,"Rejected requests",data.requests.filter((item)=>item.status==="REJECTED").length]];
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">Member workspace</p><h1 className="mt-1 text-3xl font-bold">My access</h1><p className="mt-2 text-slate-500">Review your requests and current access grants.</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}<section className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([Icon,title,value])=><article key={title} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-slate-500">{title}</p><strong className="text-3xl">{value}</strong></article>)}</section><section className="rounded-2xl border bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recent requests</h2><Link className="text-sm text-blue-600" to="/member/my-requests">All requests</Link></div>{data.requests.slice(0,6).map((item)=><div key={item.id} className="flex flex-wrap justify-between gap-2 border-t py-3"><span>{item.resource.name}</span><span className="text-sm text-slate-500">{item.status} - {new Date(item.requestedAt).toLocaleDateString()}</span></div>)}{!data.requests.length&&!error&&<p className="py-6 text-sm text-slate-500">No access requests yet. Browse resources to submit one.</p>}</section></main>;
}
