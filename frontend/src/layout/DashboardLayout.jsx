import { useEffect, useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Bell, ChevronRight, Search } from "lucide-react"
import { apiRequest } from "@/lib/api"
import { useAuth } from "@/lib/AuthContext"
import CommandPalette from "@/components/CommandPalette"

const pageNames = {
  dashboard: "Overview", organizations: "Organizations", "all-users": "All users",
  members: "Members", resources: "Resources", approvers: "Approvers",
  "join-requests": "Join requests", "access-requests": "Access requests",
  "access-grants": "Access grants", "audit-logs": "Audit logs", requests: "My requests",
  grants: "My grants", logs: "My logs", history: "Approval history", profile: "Profile",
}

export default function DashboardLayout() {
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const pageName = pageNames[location.pathname.split("/").filter(Boolean).at(-1)] || "Workspace"
  const roleName = ({ SUPER_ADMIN: "Platform admin", ADMIN: "Organization admin", APPROVER: "Approver", MEMBER: "Member" })[user?.role] || "Workspace"
  const loadNotifications = async () => {
    try { const data = await apiRequest("/notifications"); setNotifications(data.notifications || []) } catch { /* notifications should not block the workspace */ }
  }
  useEffect(() => {
    loadNotifications()
    const timer = window.setInterval(loadNotifications, 60000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setCommandOpen(true); }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [])
  const unreadCount = notifications.filter((item) => !item.readAt).length
  const initials = (user?.name || user?.email || "U").split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
  const markRead = async (item) => {
    if (!item.readAt) {
      try { await apiRequest(`/notifications/${item.id}/read`, { method: "PATCH" }); await loadNotifications() } catch { /* keep the item unread if the API failed */ }
    }
  }
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="workspace-main">
        <div className="workspace-topbar">
          <div className="flex min-w-0 items-center gap-3"><SidebarTrigger className="workspace-menu-trigger" /><div className="hidden min-w-0 items-center gap-2 text-sm sm:flex"><span className="topbar-workspace-label">{user?.organization?.name || roleName}</span><ChevronRight size={14} className="text-slate-400"/><span className="truncate font-medium text-slate-800">{pageName}</span></div><span className="truncate text-sm font-semibold text-slate-800 sm:hidden">{pageName}</span></div>
          <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCommandOpen(true)} className="command-trigger"><Search size={14}/><span className="hidden sm:inline">Search workspace</span><kbd>Ctrl K</kbd></button>
          <div className="relative">
            <button type="button" onClick={() => setOpen((value) => !value)} aria-label={`${unreadCount} unread notifications`} className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50">
              <Bell size={18} />
              {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-blue-600 px-1 text-center text-[10px] font-semibold leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </button>
            {open && <section className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <header className="border-b border-slate-100 px-4 py-3"><h2 className="font-semibold text-slate-900">Notifications</h2><p className="text-xs text-slate-500">{unreadCount} unread</p></header>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length ? notifications.map((item) => <button key={item.id} type="button" onClick={() => markRead(item)} className={`block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 ${item.readAt ? "opacity-70" : "bg-blue-50/50"}`}>
                  <span className="block text-sm font-semibold text-slate-800">{item.title}</span><span className="mt-1 block text-xs leading-5 text-slate-600">{item.message}</span><time className="mt-1 block text-[11px] text-slate-400">{new Date(item.createdAt).toLocaleString()}</time>
                </button>) : <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet.</p>}
              </div>
            </section>}
          </div>
          <Link to="/profile" className="workspace-account-link" aria-label={`Account: ${user?.name || user?.email || "Profile"}`}>
            <span className="workspace-account-avatar">{initials}</span>
            <span className="hidden min-w-0 text-left sm:block"><strong>{user?.name || "Account"}</strong><small>{roleName}</small></span>
          </Link>
          </div>
        </div>
        <div className="workspace-page"><Outlet /></div>
      </div>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </SidebarProvider>
  )
}
