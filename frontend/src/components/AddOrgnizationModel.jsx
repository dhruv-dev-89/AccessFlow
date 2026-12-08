import { useState } from "react";
import { Building2, X } from "lucide-react";

export default function AddOrganizationModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!isOpen) return null;
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try { await onCreate({ name, adminEmail }); setName(""); setAdminEmail(""); onClose(); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"><div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
    <div className="flex items-center justify-between border-b border-gray-100 p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-blue-50 p-3 text-blue-600"><Building2 size={24}/></div><div><h2 className="text-xl font-bold text-gray-900">Add New Organization</h2><p className="mt-1 text-sm text-gray-500">Register an organization on AccessFlow.</p></div></div><button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X size={22}/></button></div>
    <form onSubmit={submit} className="space-y-5 p-6"><label className="block text-sm font-semibold text-gray-700">Organization name<input required minLength={2} value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-blue-500"/></label><label className="block text-sm font-semibold text-gray-700">Initial administrator email (optional)<input type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="Registered, unassigned user" className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-blue-500"/><span className="mt-1 block text-xs font-normal text-gray-500">If provided, this must be an active account that is not already in an organization.</span></label>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<div className="flex justify-end gap-3 border-t border-gray-100 pt-5"><button type="button" onClick={onClose} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600">Cancel</button><button disabled={busy} type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50">{busy ? "Creating…" : "Create Organization"}</button></div></form>
  </div></div>;
}
