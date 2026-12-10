import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Box, Search } from "lucide-react";

export default function ApproverResources() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("/available-resources").then(({ resources: rows }) => setResources(rows)).catch((e) => setError(e.message)); }, []);
  const shown = resources.filter((resource) => `${resource.name} ${resource.provider} ${resource.description || ""}`.toLowerCase().includes(search.toLowerCase()));
  return <main className="approver-resource-page space-y-6 p-4 sm:p-6 lg:p-8"><header><p className="workspace-eyebrow">Organization / Resources</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Available resources</h1><p className="mt-1 text-sm text-slate-500">Resources members may request access to.</p></header>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <section className="approver-resource-catalog overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex items-center gap-3 border-b p-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources" className="flex-1 outline-none"/><span className="text-sm text-slate-500">{shown.length} resources</span></div>
      {shown.length ? <ul className="approver-resource-list">{shown.map((resource) => <li key={resource.id} className="approver-resource-card"><span className="approver-resource-icon"><Box size={18}/></span><div><p className="font-semibold text-slate-800">{resource.name}</p><p className="approver-resource-provider">{resource.provider}</p>{resource.description && <p className="approver-resource-description">{resource.description}</p>}</div></li>)}</ul> : <p className="p-12 text-center text-sm text-slate-500">No available resources found.</p>}
    </section>
  </main>;
}
