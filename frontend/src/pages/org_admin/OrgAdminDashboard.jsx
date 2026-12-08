import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { Users, Database, Clock, ShieldCheck } from "lucide-react";

export default function OrgAdminDashboard() {
  const [data,setData]=useState({users:[],resources:[],requests:[],grants:[]});
  const [error,setError]=useState("");
  useEffect(()=>{Promise.all([apiRequest("/organization/users"),apiRequest("/resources"),apiRequest("/getAllRequests"),apiRequest("/access-grants")]).then(([u,r,a,g])=>setData({users:u.users,resources:r.resources,requests:a.accessRequests,grants:g.accessgrant})).catch((err)=>setError(err.message));},[]);
  const cards=[[Users,"People",data.users.length],[Database,"Resources",data.resources.length],[Clock,"Pending requests",data.requests.filter((item)=>item.status==="PENDING").length],[ShieldCheck,"Active grants",data.grants.filter((item)=>!item.revokedAt&&new Date(item.expiresAt)>new Date()).length]];
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">Organization administration</p><h1 className="mt-1 text-3xl font-bold">Workspace overview</h1><p className="mt-2 text-slate-500">Live counts for your organization.</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}<section className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([Icon,title,value])=><article key={title} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-slate-500">{title}</p><strong className="text-3xl">{value}</strong></article>)}</section><section className="grid gap-4 sm:grid-cols-2"><Link className="rounded-2xl border bg-white p-5 font-semibold hover:border-blue-300" to="/org-admin/access-requests">Review access requests</Link><Link className="rounded-2xl border bg-white p-5 font-semibold hover:border-blue-300" to="/org-admin/resources">Manage resources</Link></section></main>;
}
