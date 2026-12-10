"use client"

import { NavUser } from "@/components/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
} from "@/components/ui/sidebar"
import { ShieldCheck, LayoutDashboard, Building2Icon, UsersIcon, FrameIcon, ChartNoAxesColumn, ScrollTextIcon, UserIcon, GitBranch, ClipboardCheck, History } from "lucide-react"
import { NavManage } from "./nav-manage"
import { useAuth } from "@/lib/AuthContext"

export const navByRole = {
    super_admin: [
        {
            title: "Overview",
            items: [
                { name: "Overview", url: "/dashboard", icon: <LayoutDashboard /> },
            ],
        },
        {
            title: "Management",
            items: [
                { name: "Organizations", url: "/organizations", icon: <Building2Icon /> },
                { name: "All Users", url: "/all-users", icon: <UsersIcon /> },
            ],
        },
        { title: "Account", items: [{ name: "Profile", url: "/profile", icon: <UserIcon /> }] },
    ],

    org_admin: [
        {
            title: "Overview",
            items: [
                { name: "Dashboard", url: "/org-admin/dashboard", icon: <LayoutDashboard /> },
            ],
        },
        {
            title: "Management",
            items: [
                { name: "Members", url: "/org/members", icon: <UsersIcon /> },
                { name: "Resources", url: "/org/resources", icon: <GitBranch /> },
                { name: "Approvers", url: "/org/approvers", icon: <UsersIcon /> },
                { name: "Join Requests", url: "/org/join-requests", icon: <UserIcon /> },
            ],
        },
        {
            title: "Access Management",
            items: [
                { name: "Access Requests", url: "/access-requests", icon: <FrameIcon /> },
                { name: "Access Grants", url: "/access-grants", icon: <ChartNoAxesColumn /> },
            ],
        },
        {
            title: "Monitoring",
            items: [
            { name: "Audit Logs", url: "/org/audit-logs", icon: <ScrollTextIcon /> },
            ],
        },
        { title: "Account", items: [{ name: "Profile", url: "/profile", icon: <UserIcon /> }] },
    ],

    approver: [
        {
            title: "Overview",
            items: [
                { name: "Dashboard", url: "/approver/dashboard", icon: <LayoutDashboard /> },
            ],
        },
        {
            title: "My Access",
            items: [
                { name: "Available Resources", url: "/member/resources", icon: <GitBranch /> },
                { name: "My Access Requests", url: "/member/requests", icon: <FrameIcon /> },
                { name: "My Grants", url: "/member/grants", icon: <ChartNoAxesColumn /> },
                { name: "My Logs", url: "/member/logs", icon: <ScrollTextIcon /> },
            ],
        },
        {
            title: "Approvals",
            items: [
                { name: "Pending Approvals", url: "/approver/requests", icon: <ClipboardCheck /> },
                { name: "Approval History", url: "/approver/history", icon: <History /> },
            ],
        },
        {
            title: "Account",
            items: [
                { name: "Profile", url: "/profile", icon: <UserIcon /> },
            ],
        }
    ],

    member: [
        {
            title: "Overview",
            items: [
                { name: "Dashboard", url: "/member/dashboard", icon: <LayoutDashboard /> },
            ],
        },
        {
            title: "My Access",
            items: [
                { name: "Available Resources", url: "/member/resources", icon: <GitBranch /> },
                { name: "My Requests", url: "/member/requests", icon: <FrameIcon /> },
                { name: "My Grants", url: "/member/grants", icon: <ChartNoAxesColumn /> },
                { name: "My Logs", url: "/member/logs", icon: <ScrollTextIcon /> },
            ],
        },
        { title: "Account", items: [{ name: "Profile", url: "/profile", icon: <UserIcon /> }] },
    ],
};


export function AppSidebar({ ...props }) {
    const { user } = useAuth()
    const role = ({ SUPER_ADMIN: "super_admin", ADMIN: "org_admin", APPROVER: "approver", MEMBER: "member" })[user?.role]
    const visibleGroups = (navByRole[role] || []).flatMap((group) => {
        if (user?.role !== "MEMBER" || user.organizationId || group.title === "Overview") return [group]
        if (group.title === "My Access") {
            const myLogsOnly = group.items.filter((item) => item.name === "My Logs")
            return myLogsOnly.length ? [{ ...group, items: myLogsOnly }] : []
        }
        return []
    })
    return (
        <Sidebar collapsible="icon" {...props}>
    <SidebarHeader className="sidebar-brand-wrap">
                <div className="flex items-center gap-3 px-1 py-1">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d7ef9b] text-[#17202b]"><ShieldCheck size={19} /></span>
                    <span className="sidebar-brand-name">AccessFlow<span>ACCESS MANAGEMENT</span></span>
                </div>
                <div className="workspace-context mx-1 mt-3 flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.045] px-2.5 py-2">
                    <span className="workspace-context-mark">{user?.organization?.name?.slice(0, 1)?.toUpperCase() || "A"}</span>
                    <span className="min-w-0 flex-1"><strong className="block truncate">{user?.organization?.name || (user?.organizationId ? "Organization workspace" : "Personal workspace")}</strong><small>{user?.role?.replaceAll("_", " ") || "Workspace"}</small></span>
                </div>
            </SidebarHeader>
            <SidebarContent>
                {visibleGroups.map((group) => (
                    <NavManage
                        key={group.title}
                        title={group.title}
                        items={group.items}
                    />
                ))}
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={{ name: user?.name || "Account", email: user?.email || "", avatar: "" }} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
