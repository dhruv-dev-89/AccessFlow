import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowUp, ArrowDown, CornerDownLeft, Command } from "lucide-react";
import { navByRole } from "@/components/app-sidebar";
import { useAuth } from "@/lib/AuthContext";

export default function CommandPalette({ open, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const roleKey = ({ SUPER_ADMIN: "super_admin", ADMIN: "org_admin", APPROVER: "approver", MEMBER: "member" })[user?.role];
  const commands = useMemo(() => (navByRole[roleKey] || []).flatMap((group) => {
    if (user?.role === "MEMBER" && !user.organizationId && group.title === "My Access") return group.items.filter((item) => item.name === "My Logs").map((item) => ({ ...item, group: group.title }));
    if (user?.role === "MEMBER" && !user.organizationId && group.title !== "Overview" && group.title !== "Account") return [];
    return group.items.map((item) => ({ ...item, group: group.title }));
  }), [roleKey, user?.role, user?.organizationId]);
  const filtered = commands.filter((item) => `${item.name} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    if (!open) { setQuery(""); setActive(0); return undefined; }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key === "ArrowDown" && filtered.length) { event.preventDefault(); setActive((index) => Math.min(index + 1, filtered.length - 1)); }
      if (event.key === "ArrowUp" && filtered.length) { event.preventDefault(); setActive((index) => Math.max(index - 1, 0)); }
      if (event.key === "Enter" && filtered[active]) { event.preventDefault(); navigate(filtered[active].url); onClose(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, navigate, filtered, active]);

  if (!open) return null;
  return <div className="command-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="command-panel" role="dialog" aria-modal="true" aria-label="Quick navigation">
      <label className="command-search"><Search size={18}/><input ref={inputRef} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} placeholder="Search pages and actions…"/><kbd>ESC</kbd></label>
      <div className="command-results" role="listbox">{filtered.length ? filtered.map((item, index) => <button key={`${item.url}-${item.name}`} role="option" aria-selected={active === index} className="command-item" onMouseEnter={() => setActive(index)} onClick={() => { navigate(item.url); onClose(); }}><span className="command-item-icon">{item.icon}</span><span className="command-item-label">{item.name}</span><span className="command-item-group">{item.group}</span><CornerDownLeft size={14} className="command-enter"/></button>) : <p className="command-empty">No matching pages in your workspace.</p>}</div>
      <footer className="command-footer"><span><kbd><ArrowUp size={11}/></kbd><kbd><ArrowDown size={11}/></kbd> to navigate</span><span><kbd><CornerDownLeft size={11}/></kbd> to open</span><span className="ml-auto"><kbd><Command size={11}/></kbd> K</span></footer>
    </section>
  </div>;
}
