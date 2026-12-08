import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  CalendarDays,
  User,
  Database,
  Filter,
  ChevronDown,
  KeyRound,
  Building2,
  AlertTriangle,
  LockKeyhole,
  RefreshCw,
} from "lucide-react";

const initialGrants = [
  {
    id: "GR-2026-1001",
    resource: "Production Database",
    category: "Database",
    access: "Read Only",
    grantedOn: "Nov 15, 2026",
    expiresOn: "Dec 15, 2026",
    status: "Active",
    grantedBy: "Rahul Sharma",
    department: "Engineering",
    reason: "Required for production monitoring and debugging.",
  },
  {
    id: "GR-2026-1002",
    resource: "Git Repository",
    category: "Development",
    access: "Read & Write",
    grantedOn: "Nov 20, 2026",
    expiresOn: "Feb 20, 2027",
    status: "Active",
    grantedBy: "Ankit Verma",
    department: "Engineering",
    reason: "Required for contributing to the development project.",
  },
  {
    id: "GR-2026-1003",
    resource: "Analytics Dashboard",
    category: "Analytics",
    access: "Read Only",
    grantedOn: "Oct 10, 2026",
    expiresOn: "Dec 10, 2026",
    status: "Active",
    grantedBy: "Priya Singh",
    department: "Analytics",
    reason: "Required for reviewing business performance reports.",
  },
  {
    id: "GR-2026-1004",
    resource: "HR Management Portal",
    category: "HR",
    access: "Full Access",
    grantedOn: "Aug 10, 2026",
    expiresOn: "Nov 10, 2026",
    status: "Expired",
    grantedBy: "Priya Singh",
    department: "Human Resources",
    reason: "Required for employee onboarding activities.",
  },
  {
    id: "GR-2026-1005",
    resource: "Finance Portal",
    category: "Finance",
    access: "Read Only",
    grantedOn: "Sep 05, 2026",
    expiresOn: "Dec 01, 2026",
    status: "Expired",
    grantedBy: "Rahul Sharma",
    department: "Finance",
    reason: "Required for reviewing project expense reports.",
  },
  {
    id: "GR-2026-1006",
    resource: "Customer Database",
    category: "Database",
    access: "Read Only",
    grantedOn: "Oct 01, 2026",
    expiresOn: "Dec 01, 2026",
    status: "Revoked",
    grantedBy: "Ankit Verma",
    department: "Operations",
    reason: "Required for customer support operations.",
  },
  {
    id: "GR-2026-1007",
    resource: "Project Management",
    category: "Productivity",
    access: "Full Access",
    grantedOn: "Nov 25, 2026",
    expiresOn: "Jan 25, 2027",
    status: "Active",
    grantedBy: "Rahul Sharma",
    department: "Engineering",
    reason: "Required for managing project tasks.",
  },
];

const statusConfig = {
  Active: {
    icon: CheckCircle2,
    style: "bg-emerald-50 text-emerald-700",
  },
  Expired: {
    icon: Clock,
    style: "bg-amber-50 text-amber-700",
  },
  Revoked: {
    icon: XCircle,
    style: "bg-rose-50 text-rose-700",
  },
};

export default function MyGrants() {
  const [grants, setGrants] = useState(initialGrants);
  const [apiError, setApiError] = useState("");
  useEffect(() => {
    apiRequest("/my/access-grants").then(({ accessGrants }) => {
      const live = accessGrants.map((item) => ({
        id: `API-${item.id}`, resource: item.resource.name, category: item.resource.provider === "GITHUB" ? "GitHub repository" : "Resource",
        access: item.resource.provider === "GITHUB" ? "Read (pull)" : "Granted", grantedOn: new Date(item.grantedAt).toLocaleDateString(),
        expiresOn: new Date(item.expiresAt).toLocaleDateString(),
        status: item.revokedAt ? "Revoked" : item.accessRequest.status === "EXPIRED" || new Date(item.expiresAt) <= new Date() ? "Expired" : "Active",
        grantedBy: "AccessFlow", department: "Organization", reason: item.accessRequest.reason,
      }));
      setGrants([...live, ...initialGrants]);
    }).catch((error) => setApiError(error.message));
  }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedGrant, setSelectedGrant] = useState(null);

  const stats = [
    {
      title: "Total Grants",
      value: grants.length,
      icon: ShieldCheck,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Active Grants",
      value: grants.filter((g) => g.status === "Active").length,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Expired Grants",
      value: grants.filter((g) => g.status === "Expired").length,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Revoked Grants",
      value: grants.filter((g) => g.status === "Revoked").length,
      icon: XCircle,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  const filteredGrants = useMemo(() => {
    return grants.filter((grant) => {
      const matchesSearch =
        grant.resource.toLowerCase().includes(search.toLowerCase()) ||
        grant.id.toLowerCase().includes(search.toLowerCase()) ||
        grant.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || grant.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [grants, search, statusFilter]);

  const expiringSoon = grants.filter((grant) => {
    if (grant.status !== "Active") return false;

    const expiry = new Date(grant.expiresOn);
    const today = new Date("Dec 05, 2026");

    const difference = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    return difference >= 0 && difference <= 15;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {apiError && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live grants: {apiError}</p>}

        {/* Header */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            My Access / My Grants
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                My Grants
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                View and track all access permissions assigned to you.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
              <ShieldCheck size={17} />
              Access Overview
            </div>
          </div>
        </div>

        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2539c9] to-[#5141d8] p-6 text-white sm:p-7">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <LockKeyhole size={14} />
              Permission Management
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Your access, your control.
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-blue-100">
              Keep track of your assigned permissions, check expiry dates
              and stay informed about your organization's access grants.
            </p>
          </div>

          <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-32 right-40 h-64 w-64 rounded-full border-[30px] border-white/10" />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-3 text-3xl font-bold text-slate-900">
                      {stat.value.toString().padStart(2, "0")}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Expiring Soon Alert */}
        {expiringSoon.length > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <AlertTriangle size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-amber-900">
                  Access Expiring Soon
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  You have {expiringSoon.length} active access grant(s)
                  expiring within the next 15 days.
                </p>
              </div>
            </div>

            <button
              onClick={() => setStatusFilter("Active")}
              className="shrink-0 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              View Active Grants
            </button>
          </div>
        )}

        {/* Grants Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                All Access Grants
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review your assigned permissions and their status.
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search grants..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400 sm:w-44"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                  <option value="Revoked">Revoked</option>
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Resource</th>
                  <th className="px-6 py-4">Access Level</th>
                  <th className="px-6 py-4">Granted On</th>
                  <th className="px-6 py-4">Expires On</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredGrants.map((grant) => (
                  <tr
                    key={grant.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                          <Database size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {grant.resource}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {grant.id} · {grant.category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {grant.access}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {grant.grantedOn}
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {grant.expiresOn}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={grant.status} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button
                          onClick={() => setSelectedGrant(grant)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title="View Details"
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredGrants.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16">
              <ShieldCheck size={30} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-slate-800">
                No grants found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
            </div>
          )}

          <div className="border-t border-slate-100 px-6 py-4">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredGrants.length}
              </span>{" "}
              of {grants.length} grants
            </p>
          </div>
        </div>
      </div>

      {/* Grant Details Modal */}
      {selectedGrant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedGrant(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Grant Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedGrant.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedGrant(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">
                    {selectedGrant.resource}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedGrant.category}
                  </p>
                </div>

                <StatusBadge status={selectedGrant.status} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  icon={KeyRound}
                  label="Access Level"
                  value={selectedGrant.access}
                />

                <DetailItem
                  icon={Building2}
                  label="Department"
                  value={selectedGrant.department}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Granted On"
                  value={selectedGrant.grantedOn}
                />

                <DetailItem
                  icon={Clock}
                  label="Expires On"
                  value={selectedGrant.expiresOn}
                />

                <DetailItem
                  icon={User}
                  label="Granted By"
                  value={selectedGrant.grantedBy}
                />

                <DetailItem
                  icon={ShieldCheck}
                  label="Grant ID"
                  value={selectedGrant.id}
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Grant Purpose
                </p>

                <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                  {selectedGrant.reason}
                </div>
              </div>

              {selectedGrant.status === "Expired" && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <AlertTriangle
                    size={17}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />

                  <p className="text-xs leading-relaxed text-amber-800">
                    This access grant has expired. You may need to submit
                    a new access request to regain access.
                  </p>
                </div>
              )}

              {selectedGrant.status === "Revoked" && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3">
                  <XCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-rose-600"
                  />

                  <p className="text-xs leading-relaxed text-rose-800">
                    This access grant has been revoked and is no longer active.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-right">
              <button
                onClick={() => setSelectedGrant(null)}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.Active;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${config.style}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-2 flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <span className="text-xs">{label}</span>
      </div>

      <p className="break-words text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}
