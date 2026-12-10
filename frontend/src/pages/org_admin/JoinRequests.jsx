import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { UserRound, Check, X } from "lucide-react";

export default function JoinRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const load = async () => { try { const { allJoinRequests } = await apiRequest("/join-requests"); setRequests(allJoinRequests); } catch (err) { setError(err.message); } };
  useEffect(() => { load(); }, []);
  const decide = async (id, decision) => {
    setError(""); setBusyId(id);
    try { await apiRequest(`/join-requests/${id}/${decision}`, { method: "PATCH" }); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  };
  return <main className="join-request-page min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">Organization administration</p><h1 className="mt-1 text-3xl font-bold">Organization join requests</h1><p className="mt-2 text-slate-500">Review member requests to join your organization.</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}<section className="mt-6 rounded-2xl border bg-white p-5">{requests.map((request)=><article key={request.id} className="flex flex-col gap-4 border-b py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><UserRound size={20}/></span><div><p className="font-semibold">{request.user.name}</p><p className="text-sm text-slate-500">{request.user.email} · requested {new Date(request.createdAt).toLocaleDateString()}</p></div></div><div className="flex gap-2"><button disabled={busyId===request.id} onClick={()=>decide(request.id,"reject")} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-slate-600 disabled:opacity-50"><X size={16}/>Reject</button><button disabled={busyId===request.id} onClick={()=>decide(request.id,"approve")} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"><Check size={16}/>Approve</button></div></article>)}{!requests.length&&!error&&<p className="py-10 text-center text-sm text-slate-500">No pending organization join requests.</p>}</section></main>;
}
