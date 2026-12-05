import React, { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Activity,
  ShieldCheck,
  ShieldAlert,
  Users,
  Building2,
  CalendarDays,
} from "lucide-react";

// Dummy audit log data
const initialLogs = [
  {
    id: 1,
    user: "Rahul Sharma",
    email: "rahul@techcorp.com",
    organization: "TechCorp",
    action: "Organization Created",
    category: "Organization",
    description: "Created a new organization named TechCorp.",
    date: "2026-11-23T10:30:00",
    ip: "192.168.1.10",
  },
  {
    id: 2,
    user: "Priya Singh",
    email: "priya@cloudsync.com",
    organization: "CloudSync",
    action: "Request Approved",
    category: "Access",
    description: "Approved an access request for AWS Developer access.",
    date: "2026-11-22T15:45:00",
    ip: "192.168.1.15",
  },
  {
    id: 3,
    user: "Aman Verma",
    email: "aman@innovatex.com",
    organization: "InnovateX",
    action: "User Suspended",
    category: "User",
    description: "User account was suspended by the organization admin.",
    date: "2026-11-21T12:20:00",
    ip: "192.168.1.18",
  },
  {
    id: 4,
    user: "Neha Sharma",
    email: "neha@pixelworks.com",
    organization: "PixelWorks",
    action: "Resource Added",
    category: "Resource",
    description: "Added GitHub Repository as a new resource.",
    date: "2026-11-20T09:15:00",
    ip: "192.168.1.22",
  },
  {
    id: 5,
    user: "Vikas Yadav",
    email: "vikas@codecraft.com",
    organization: "CodeCraft",
    action: "Request Rejected",
    category: "Access",
    description: "Rejected a request for production database access.",
    date: "2026-11-18T17:10:00",
    ip: "192.168.1.25",
  },
  {
    id: 6,
    user: "Super Admin",
    email: "admin@accessflow.com",
    organization: "Platform",
    action: "Organization Suspended",
    category: "Organization",
    description: "Suspended an organization due to a policy violation.",
    date: "2026-11-17T11:00:00",
    ip: "10.0.0.1",
  },
  {
    id: 7,
    user: "Arjun Kumar",
    email: "arjun@devsphere.com",
    organization: "DevSphere",
    action: "User Created",
    category: "User",
    description: "A new member account was created.",
    date: "2026-11-15T14:30:00",
    ip: "192.168.1.30",
  },
  {
    id: 8,
    user: "Priya Singh",
    email: "priya@cloudsync.com",
    organization: "CloudSync",
    action: "Role Updated",
    category: "User",
    description: "Changed a member's role to Approver.",
    date: "2026-11-12T16:25:00",
    ip: "192.168.1.15",
  },
  {
    id: 9,
    user: "Rahul Sharma",
    email: "rahul@techcorp.com",
    organization: "TechCorp",
    action: "Request Submitted",
    category: "Access",
    description: "Submitted a request for Jira access.",
    date: "2026-11-08T10:00:00",
    ip: "192.168.1.10",
  },
  {
    id: 10,
    user: "Super Admin",
    email: "admin@accessflow.com",
    organization: "Platform",
    action: "Organization Activated",
    category: "Organization",
    description: "Activated an organization on the AccessFlow platform.",
    date: "2026-11-02T13:40:00",
    ip: "10.0.0.1",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getActionStyle = (action) => {
  if (action.includes("Approved") || action.includes("Activated")) {
    return "bg-green-50 text-green-700";
  }

  if (action.includes("Rejected") || action.includes("Suspended")) {
    return "bg-red-50 text-red-700";
  }

  if (action.includes("Created") || action.includes("Added")) {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-gray-100 text-gray-700";
};

const StatCard = ({ title, value, icon: Icon, iconStyle }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div className={`rounded-xl p-2.5 ${iconStyle}`}>
        <Icon size={20} />
      </div>
    </div>
    <h2 className="mt-4 text-3xl font-bold text-gray-900">{value}</h2>
  </div>
);

const AuditLogs = () => {
  const [logs] = useState(initialLogs);
  const [search, setSearch] = useState("");
  const [organizationFilter, setOrganizationFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [selectedLog, setSelectedLog] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 5;

  const organizations = [
    "All",
    ...new Set(logs.map((log) => log.organization)),
  ];

  const actions = ["All", ...new Set(logs.map((log) => log.category))];

  const filteredLogs = useMemo(() => {
    const now = new Date();

    return logs.filter((log) => {
      const query = search.toLowerCase();

      const matchesSearch =
        log.user.toLowerCase().includes(query) ||
        log.email.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.organization.toLowerCase().includes(query);

      const matchesOrganization =
        organizationFilter === "All" ||
        log.organization === organizationFilter;

      const matchesAction =
        actionFilter === "All" || log.category === actionFilter;

      const logDate = new Date(log.date);
      let matchesDate = true;

      if (dateFilter === "Today") {
        matchesDate = logDate.toDateString() === now.toDateString();
      } else if (dateFilter === "Last 7 days") {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);
        matchesDate = logDate >= sevenDaysAgo && logDate <= now;
      } else if (dateFilter === "Last 30 days") {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        matchesDate = logDate >= thirtyDaysAgo && logDate <= now;
      }

      return (
        matchesSearch &&
        matchesOrganization &&
        matchesAction &&
        matchesDate
      );
    });
  }, [logs, search, organizationFilter, actionFilter, dateFilter]);

  const totalPages = Math.ceil(filteredLogs.length / rowsPerPage);

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const resetPage = (callback, value) => {
    callback(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen space-y-7 bg-gray-50 p-5 md:p-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Audit Logs
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and review activities across the AccessFlow platform.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Activities"
          value={logs.length}
          icon={Activity}
          iconStyle="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Access Activities"
          value={logs.filter((log) => log.category === "Access").length}
          icon={ShieldCheck}
          iconStyle="bg-green-50 text-green-600"
        />
        <StatCard
          title="User Activities"
          value={logs.filter((log) => log.category === "User").length}
          icon={Users}
          iconStyle="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Organization Activities"
          value={logs.filter((log) => log.category === "Organization").length}
          icon={Building2}
          iconStyle="bg-orange-50 text-orange-600"
        />
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Platform Activity
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review actions performed by users and administrators.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search activities..."
                value={search}
                onChange={(e) => resetPage(setSearch, e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={organizationFilter}
              onChange={(e) =>
                resetPage(setOrganizationFilter, e.target.value)
              }
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {organizations.map((org) => (
                <option key={org} value={org}>
                  {org === "All" ? "All Organizations" : org}
                </option>
              ))}
            </select>

            <select
              value={actionFilter}
              onChange={(e) => resetPage(setActionFilter, e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {actions.map((action) => (
                <option key={action} value={action}>
                  {action === "All" ? "All Activity Types" : action}
                </option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(e) => resetPage(setDateFilter, e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Time</option>
              <option value="Today">Today</option>
              <option value="Last 7 days">Last 7 Days</option>
              <option value="Last 30 days">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Organization</th>
                <th className="px-5 py-4">Activity</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedLogs.length > 0 ? (
                paginatedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {log.user}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {log.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {log.organization}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getActionStyle(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(log.date)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    No audit logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing{" "}
            {filteredLogs.length === 0
              ? 0
              : (currentPage - 1) * rowsPerPage + 1}
            {" - "}
            {Math.min(currentPage * rowsPerPage, filteredLogs.length)} of{" "}
            {filteredLogs.length} activities
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm text-gray-600">
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Activity Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Activity Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Audit Log ID: #{selectedLog.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-xs font-medium uppercase text-gray-400">
                  Activity
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-medium ${getActionStyle(
                    selectedLog.action
                  )}`}
                >
                  {selectedLog.action}
                </span>
              </div>

              <div>
                <p className="text-xs font-medium uppercase text-gray-400">
                  Description
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedLog.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Performed By
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedLog.user}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedLog.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Organization
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedLog.organization}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Date & Time
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatDate(selectedLog.date)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    IP Address
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {selectedLog.ip}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 p-5">
              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
