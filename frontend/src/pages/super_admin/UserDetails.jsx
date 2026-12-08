import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ArrowLeft, UserRound, Building2, ShieldCheck, FileClock } from "lucide-react";

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest(`/admin/users/${id}`).then(({ user: item }) => setUser(item)).catch((err) => setError(err.message)); }, [id]);
  return <main className="min-h-screen bg-gray-50 p-5 md:p-8">
    <button onClick={() => navigate("/all-users")} className="mb-6 flex items-center gap-2 text-gray-500 hover:text-blue-600"><ArrowLeft size={18}/>All users</button>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {!user && !error && <p className="text-gray-500">Loading user...</p>}
    {user && <>
      <header className="rounded-2xl border bg-white p-6"><p className="text-sm text-gray-500">User account</p><h1 className="mt-1 text-3xl font-bold text-gray-900">{user.name}</h1><p className="mt-2 text-sm text-gray-500">{user.email}</p></header>
      <section className="my-6 grid gap-4 sm:grid-cols-3">{[[Building2,"Organization",user.organization?.name || "Unassigned"],[ShieldCheck,"Role",user.role.replaceAll("_"," ")],[FileClock,"Requests",user._count.accessRequests]].map(([Icon,label,value])=><div key={label} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-gray-500">{label}</p><strong className="text-lg">{value}</strong></div>)}</section>
      <section className="grid gap-6 lg:grid-cols-2"><div className="rounded-2xl border bg-white p-5"><h2 className="mb-4 font-semibold">Recent requests</h2>{user.accessRequests.length ? user.accessRequests.map((request,index)=><div key={index} className="flex justify-between border-t py-3"><span>{request.resource.name}</span><span className="text-sm text-gray-500">{request.status}</span></div>) : <p className="text-sm text-gray-500">No access requests.</p>}</div><div className="rounded-2xl border bg-white p-5"><h2 className="mb-4 font-semibold">Recent grants</h2>{user.accessGrants.length ? user.accessGrants.map((grant,index)=><div key={index} className="flex justify-between border-t py-3"><span>{grant.resource.name}</span><span className="text-sm text-gray-500">{grant.revokedAt ? "Revoked" : new Date(grant.expiresAt).toLocaleDateString()}</span></div>) : <p className="text-sm text-gray-500">No access grants.</p>}</div></section>
    </>}
  </main>;
}
