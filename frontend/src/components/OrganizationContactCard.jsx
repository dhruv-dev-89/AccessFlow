import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Mail } from "lucide-react";

export default function OrganizationContactCard() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { apiRequest("/organization/contact").then(({ companyEmail }) => setEmail(companyEmail)).catch((error) => setMessage(error.message)); }, []);
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try { const result = await apiRequest("/organization/contact", { method: "PATCH", body: JSON.stringify({ companyEmail: email }) }); setEmail(result.companyEmail); setMessage("Company contact email saved."); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  return <form onSubmit={save} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><Mail size={18} className="text-blue-600"/><h2 className="font-semibold text-slate-900">Organization contact</h2></div><p className="mt-1 text-sm text-slate-500">Super Admin uses this address to contact your company.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="it@example.com" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"/><button disabled={busy} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save contact email"}</button></div>{message && <p className="mt-2 text-xs text-slate-500">{message}</p>}</form>;
}
