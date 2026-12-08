import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  ScrollText,
  Users,
  ShieldCheck,
  FileText,
  Settings,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Eye,
  X,
  CalendarDays,
  Filter,
  ChevronDown,
  ArrowUpRight,
  UserPlus,
  UserMinus,
  KeyRound,
  Building2,
  RefreshCw,
  Activity,
  Globe,
} from "lucide-react";

const initialLogs = [
  {
    id: "LOG-2026-1089",
    user: "Aarav Sharma",
    email: "aarav@company.com",
    initials: "AS",
    action: "Access Request Approved",
    module: "Access Requests",
    description: "Approved access request for Production Database.",
    date: "Dec 05, 2026",
    time: "10:42 AM",
    ip: "192.168.1.104",
    status: "Success",
    type: "approval",
  },
  {
    id: "LOG-2026-1088",
    user: "Priya Verma",
    email: "priya@company.com",
    initials: "PV",
    action: "Member Added",
    module: "Members",
    description: "Added Rahul Mehta to the organization.",
    date: "Dec 05, 2026",
    time: "10:15 AM",
    ip: "192.168.1.108",
    status: "Success",
    type: "member",
  },
  {
    id: "LOG-2026-1087",
    user: "Rahul Mehta",
    email: "rahul@company.com",
    initials: "RM",
    action: "Access Grant Revoked",
    module: "Access Grants",
    description: "Revoked access to Customer Database.",
    date: "Dec 05, 2026",
    time: "09:38 AM",
    ip: "192.168.1.112",
    status: "Success",
    type: "security",
  },
  {
    id: "LOG-2026-1086",
    user: "Aarav Sharma",
    email: "aarav@company.com",
    initials: "AS",
    action: "Resource Created",
    module: "Resources",
    description: "Created a new resource named Analytics Dashboard.",
    date: "Dec 04, 2026",
    time: "04:20 PM",
    ip: "192.168.1.104",
    status: "Success",
    type: "resource",
  },
  {
    id: "LOG-2026-1085",
    user: "Neha Gupta",
    email: "neha@company.com",
    initials: "NG",
    action: "Access Request Rejected",
    module: "Access Requests",
    description: "Rejected request for HR Management Portal.",
    date: "Dec 04, 2026",
    time: "03:45 PM",
    ip: "192.168.1.115",
    status: "Success",
    type: "approval",
  },
  {
    id: "LOG-2026-1084",
    user: "Vikram Singh",
    email: "vikram@company.com",
    initials: "VS",
    action: "Approver Assigned",
    module: "Approvers",
    description: "Assigned Neha Gupta as an approver.",
    date: "Dec 04, 2026",
    time: "02:10 PM",
    ip: "192.168.1.120",
    status: "Success",
    type: "member",
  },
  {
    id: "LOG-2026-1083",
    user: "Priya Verma",
    email: "priya@company.com",
    initials: "PV",
    action: "Login Attempt Failed",
    module: "Authentication",
    description: "Failed login attempt due to invalid credentials.",
    date: "Dec 04, 2026",
    time: "11:32 AM",
    ip: "103.21.45.67",
    status: "Failed",
    type: "security",
  },
  {
    id: "LOG-2026-1082",
    user: "Aarav Sharma",
    email: "aarav@company.com",
    initials: "AS",
    action: "Organization Settings Updated",
    module: "Settings",
    description: "Updated organization notification preferences.",
    date: "Dec 03, 2026",
    time: "05:18 PM",
    ip: "192.168.1.104",
    status: "Success",
    type: "settings",
  },
  {
    id: "LOG-2026-1081",
    user: "Rahul Mehta",
    email: "rahul@company.com",
    initials: "RM",
    action: "Member Removed",
    module: "Members",
    description: "Removed a member from the organization.",
    date: "Dec 03, 2026",
    time: "01:25 PM",
    ip: "192.168.1.112",
    status: "Success",
    type: "member",
  },
];

const getTypeIcon = (type) => {
  switch (type) {
    case "member":
      return Users;
    case "approval":
      return CheckCircle2;
    case "security":
      return ShieldCheck;
    case "resource":
      return Building2;
    case "settings":
      return Settings;
    default:
      return Activity;
  }
};

const typeStyles = {
  member: "bg-blue-50 text-blue-600",
  approval: "bg-emerald-50 text-emerald-600",
  security: "bg-amber-50 text-amber-600",
  resource: "bg-violet-50 text-violet-600",
  settings: "bg-slate-100 text-slate-600",
};

export default function AuditLogs() {
  const [logs, setLogs] = useState(initialLogs);
  const [apiError, setApiError] = useState("");
  useEffect(() => {
    apiRequest("/audit-logs").then(({ auditLogs }) => {
      const live = auditLogs.map((item) => ({
        id: `API-${item.id}`, user: item.user.name, email: item.user.email,
        initials: item.user.name.split(" ").map((part) => part[0]).join("").slice(0, 2),
        action: item.action.replaceAll("_", " ").toLowerCase().replace(/^./, (letter) => letter.toUpperCase()),
        module: item.resource?.provider === "GITHUB" ? "GitHub" : "Access Management",
        description: `${item.action.replaceAll("_", " ")}${item.resource?.name ? ` for ${item.resource.name}` : ""}`,
        date: new Date(item.createdAt).toLocaleDateString(), time: new Date(item.createdAt).toLocaleTimeString(), ip: "—", status: "Success", type: "security",
      }));
      setLogs([...live, ...initialLogs]);
    }).catch((error) => setApiError(error.message));
  }, []);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All Modules");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedLog, setSelectedLog] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchMatch =
        log.user.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.id.toLowerCase().includes(search.toLowerCase()) ||
        log.module.toLowerCase().includes(search.toLowerCase());

      const moduleMatch =
        moduleFilter === "All Modules" || log.module === moduleFilter;

      const statusMatch =
        statusFilter === "All Status" || log.status === statusFilter;

      return searchMatch && moduleMatch && statusMatch;
    });
  }, [logs, search, moduleFilter, statusFilter]);

  const successCount = logs.filter((log) => log.status === "Success").length;
  const failedCount = logs.filter((log) => log.status === "Failed").length;

  const handleExport = () => {
    const headers = [
      "Log ID",
      "User",
      "Email",
      "Action",
      "Module",
      "Description",
      "Date",
      "Time",
      "IP Address",
      "Status",
    ];

    const rows = filteredLogs.map((log) => [
      log.id,
      log.user,
      log.email,
      log.action,
      log.module,
      log.description,
      log.date,
      log.time,
      log.ip,
      log.status,
    ]);

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "accessflow-audit-logs.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {apiError && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live audit data: {apiError}</p>}

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Monitoring</span>
              <span>/</span>
              <span className="font-medium text-blue-600">Audit Logs</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Audit Logs
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track and monitor all activities across your organization.
            </p>
          </div>

          <button
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Download size={17} />
            Export Logs
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Activities"
            value={logs.length}
            subtitle="Recorded activities"
            icon={ScrollText}
            iconBg="bg-blue-50"
            iconColor="text-blue-600"
          />

          <StatCard
            title="Successful Actions"
            value={successCount}
            subtitle="Successfully completed"
            icon={CheckCircle2}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
          />

          <StatCard
            title="Failed Actions"
            value={failedCount}
            subtitle="Actions requiring attention"
            icon={XCircle}
            iconBg="bg-rose-50"
            iconColor="text-rose-600"
          />

          <StatCard
            title="Active Modules"
            value={new Set(logs.map((log) => log.module)).size}
            subtitle="Modules generating activity"
            icon={Activity}
            iconBg="bg-violet-50"
            iconColor="text-violet-600"
          />
        </div>

        {/* Main Content */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                A detailed record of organization activities.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white sm:w-64"
                />
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400"
                  >
                    <option>All Modules</option>
                    <option>Members</option>
                    <option>Resources</option>
                    <option>Approvers</option>
                    <option>Access Requests</option>
                    <option>Access Grants</option>
                    <option>Authentication</option>
                    <option>Settings</option>
                  </select>
                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                <div className="relative flex-1">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400"
                  >
                    <option>All Status</option>
                    <option>Success</option>
                    <option>Failed</option>
                  </select>
                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Activity
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    User
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Module
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Date & Time
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => {
                  const TypeIcon = getTypeIcon(log.type);

                  return (
                    <tr
                      key={log.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              typeStyles[log.type]
                            }`}
                          >
                            <TypeIcon size={18} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {log.action}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {log.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {log.initials}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              {log.user}
                            </p>
                            <p className="text-xs text-slate-400">
                              {log.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                          {log.module}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-700">
                          {log.date}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {log.time}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                            log.status === "Success"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {log.status === "Success" ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}
                          {log.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredLogs.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search size={24} />
                </div>
                <h3 className="text-sm font-semibold text-slate-800">
                  No activities found
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredLogs.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {logs.length}
              </span>{" "}
              activities
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Logs are read-only
            </div>
          </div>
        </div>

        {/* Information Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <ShieldCheck size={19} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Your organization's activity is being monitored
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Audit logs provide a transparent history of actions performed
              within your organization. These records are read-only and cannot
              be modified from this dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Activity Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedLog.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    typeStyles[selectedLog.type]
                  }`}
                >
                  {React.createElement(getTypeIcon(selectedLog.type), {
                    size: 22,
                  })}
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900">
                    {selectedLog.action}
                  </h3>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                      selectedLog.status === "Success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {selectedLog.status}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selectedLog.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Performed By"
                  value={selectedLog.user}
                  icon={Users}
                />
                <DetailItem
                  label="Module"
                  value={selectedLog.module}
                  icon={Building2}
                />
                <DetailItem
                  label="Date"
                  value={selectedLog.date}
                  icon={CalendarDays}
                />
                <DetailItem
                  label="Time"
                  value={selectedLog.time}
                  icon={Clock}
                />
                <DetailItem
                  label="IP Address"
                  value={selectedLog.ip}
                  icon={Globe}
                />
                <DetailItem
                  label="Log ID"
                  value={selectedLog.id}
                  icon={FileText}
                />
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedLog(null)}
                className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-400">
        <Icon size={13} />
        {label}
      </div>
      <p className="break-words text-sm font-medium text-slate-700">
        {value}
      </p>
    </div>
  );
}
