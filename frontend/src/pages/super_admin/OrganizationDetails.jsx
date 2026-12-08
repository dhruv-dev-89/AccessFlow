import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ArrowLeft, Building2, Users, Database, FileClock } from "lucide-react";

export default function OrganizationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest(`/admin/organizations/${id}`).then(({ organization: item }) => setOrganization(item)).catch((err) => setError(err.message)); }, [id]);
  return <main className="min-h-screen bg-gray-50 p-5 md:p-8">
    <button onClick={() => navigate("/organizations")} className="mb-6 flex items-center gap-2 text-gray-500 hover:text-blue-600"><ArrowLeft size={18}/>Organizations</button>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {!organization && !error && <p className="text-gray-500">Loading organization...</p>}
    {organization && <>
      <header className="rounded-2xl border bg-white p-6"><p className="text-sm text-gray-500">Organization details</p><h1 className="mt-1 text-3xl font-bold text-gray-900">{organization.name}</h1><p className="mt-2 text-sm text-gray-500">Created {new Date(organization.createdAt).toLocaleDateString()}</p></header>
      <section className="my-6 grid gap-4 sm:grid-cols-3">{[[Users,"People",organization.users.length],[Database,"Resources",organization.resources.length],[FileClock,"Requests",organization.resources.reduce((sum,r)=>sum+r._count.accessRequests,0)]].map(([Icon,label,value])=><div key={label} className="rounded-2xl border bg-white p-5"><Icon className="text-blue-600"/><p className="mt-3 text-sm text-gray-500">{label}</p><strong className="text-2xl">{value}</strong></div>)}</section>
      <section className="grid gap-6 lg:grid-cols-2"><div className="rounded-2xl border bg-white p-5"><h2 className="mb-4 font-semibold">People</h2>{organization.users.length ? organization.users.map((user)=><div key={user.id} className="flex justify-between border-t py-3"><div><p className="font-medium">{user.name}</p><p className="text-sm text-gray-500">{user.email}</p></div><span className="text-sm text-gray-600">{user.role.replaceAll("_"," ")}</span></div>) : <p className="text-sm text-gray-500">No users assigned.</p>}</div><div className="rounded-2xl border bg-white p-5"><h2 className="mb-4 font-semibold">Resources</h2>{organization.resources.length ? organization.resources.map((resource)=><div key={resource.id} className="flex justify-between border-t py-3"><div><p className="font-medium">{resource.name}</p><p className="text-sm text-gray-500">{resource.provider}</p></div><span className="text-sm text-gray-600">{resource._count.accessRequests} requests</span></div>) : <p className="text-sm text-gray-500">No resources added.</p>}</div></section>
    </>}
  </main>;
}
