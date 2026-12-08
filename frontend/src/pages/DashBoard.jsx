import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { Building2, Users, ScrollText } from "lucide-react";

export default function DashBoard() {
  const [data,setData]=useState({organizations:[],users:[],logs:[]});
  const [error,setError]=useState("");
  useEffect(()=>{Promise.all([apiRequest("/admin/organizations"),apiRequest("/admin/users"),apiRequest("/admin/audit-logs")]).then(([o,u,l])=>setData({organizations:o.organizations,users:u.users,logs:l.auditLogs})).catch((err)=>setError(err.message));},[]);
  const cards=[[Building2,"Organizations",data.organizations.length],[Users,"Users",data.users.length],[ScrollText,"Audit events",data.logs.length]];
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">System administration</p><h1 className="mt-1 text-3xl font-bold">Platform overview</h1><p className="mt-2 text-slate-500">Live platform organizations, accounts, and audit activity.</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}<section className="my-6 grid gap-4 sm:grid-cols-3">{cards.map(([Icon,title,value])=><article key={title} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-slate-500">{title}</p><strong className="text-3xl">{value}</strong></article>)}</section><section className="grid gap-4 sm:grid-cols-2"><Link className="rounded-2xl border bg-white p-5 font-semibold hover:border-blue-300" to="/organizations">Manage organizations</Link><Link className="rounded-2xl border bg-white p-5 font-semibold hover:border-blue-300" to="/all-users">Manage users and roles</Link></section></main>;
}
