import { Link } from "react-router-dom";
import { KeyRound, Globe, ShieldCheck, Users } from "lucide-react";

const items = [
  [KeyRound, "Application secrets", "JWT and GitHub App credentials are read from the backend environment and are never displayed in the browser."],
  [Globe, "Allowed web origins", "The backend accepts the configured FRONTEND_URL value. Update it in the backend environment before restarting the service."],
  [ShieldCheck, "Access policy", "Organization and role permissions are enforced by the API using each signed-in user's current database role."],
];

export default function Settings() {
  return <main className="min-h-screen bg-slate-50 p-6 lg:p-8"><header><p className="text-sm text-slate-500">System administration</p><h1 className="mt-1 text-3xl font-bold">Runtime settings</h1><p className="mt-2 text-slate-500">Sensitive service configuration is managed on the backend host.</p></header><section className="my-6 space-y-4">{items.map(([Icon,title,description])=><article key={title} className="flex gap-4 rounded-2xl border bg-white p-5"><Icon className="shrink-0 text-blue-600"/><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p></div></article>)}</section><Link to="/all-users" className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 font-medium hover:border-blue-300"><Users size={18}/>Manage users and roles</Link></main>;
}
