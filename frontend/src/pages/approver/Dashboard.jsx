import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { Clock, CheckCircle2, XCircle, ClipboardList } from "lucide-react";

export default function Dashboard() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("/getAllRequests").then(({accessRequests})=>setRequests(accessRequests)).catch((err)=>setError(err.message)); }, []);
  const pending=requests.filter((item)=>item.status==="PENDING");
  const done=requests.filter((item)=>["APPROVED","REJECTED"].includes(item.status));
  const cards=[[Clock,"Pending",pending.length],[CheckCircle2,"Approved",done.filter((item)=>item.status==="APPROVED").length],[XCircle,"Rejected",done.filter((item)=>item.status==="REJECTED").length],[ClipboardList,"Assigned",requests.length]];
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">Approver workspace</p><h1 className="mt-1 text-3xl font-bold">Review access requests</h1></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}<section className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([Icon,title,value])=><article key={title} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-slate-500">{title}</p><strong className="text-3xl">{value}</strong></article>)}</section><section className="rounded-2xl border bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Assigned pending requests</h2><Link className="text-sm text-blue-600" to="/approver/pending-requests">Review queue</Link></div>{pending.slice(0,6).map((item)=><div key={item.id} className="flex flex-wrap justify-between gap-2 border-t py-3"><span>{item.requestedBy.name} - {item.resource.name}</span><span className="text-sm text-slate-500">{new Date(item.requestedAt).toLocaleDateString()}</span></div>)}{!pending.length&&!error&&<p className="py-6 text-sm text-slate-500">No assigned requests are waiting for review.</p>}</section></main>;
}
