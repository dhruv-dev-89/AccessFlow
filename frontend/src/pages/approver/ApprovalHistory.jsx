import React, { useMemo, useState } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  Eye,
  X,
  CalendarDays,
  Database,
  Building2,
  Clock,
  ShieldCheck,
  ChevronDown,
  FileText,
  User,
  MessageSquare,
} from "lucide-react";

const initialHistory = [
  {
    id: "REQ-2026-1078",
    name: "Rohit Sharma",
    email: "rohit@company.com",
    initials: "RS",
    department: "Engineering",
    resource: "Production Database",
    access: "Read Only",
    duration: "30 Days",
    date: "Dec 04, 2026",
    reviewedAt: "Dec 04, 2026 · 04:32 PM",
    status: "Approved",
    reason:
      "Required access to review production database records for debugging an application issue.",
    comments: "Access approved for the requested duration.",
  },
  {
    id: "REQ-2026-1075",
    name: "Ananya Kapoor",
    email: "ananya@company.com",
    initials: "AK",
    department: "Analytics",
    resource: "Analytics Dashboard",
    access: "Read & Write",
    duration: "90 Days",
    date: "Dec 03, 2026",
    reviewedAt: "Dec 03, 2026 · 02:15 PM",
    status: "Rejected",
    reason:
      "Requested access to update analytics reports and business metrics.",
    comments:
      "Read and Write access was not justified. Please submit a Read Only request.",
  },
  {
    id: "REQ-2026-1072",
    name: "Vikram Singh",
    email: "vikram@company.com",
    initials: "VS",
    department: "Finance",
    resource: "Finance Portal",
    access: "Read Only",
    duration: "15 Days",
    date: "Dec 02, 2026",
    reviewedAt: "Dec 02, 2026 · 11:45 AM",
    status: "Approved",
    reason:
      "Temporary access required to verify financial reports.",
    comments: "Approved for 15 days.",
  },
  {
    id: "REQ-2026-1069",
    name: "Neha Gupta",
    email: "neha@company.com",
    initials: "NG",
    department: "Human Resources",
    resource: "HR Management Portal",
    access: "Full Access",
    duration: "30 Days",
    date: "Dec 01, 2026",
    reviewedAt: "Dec 01, 2026 · 10:20 AM",
    status: "Rejected",
    reason:
      "Requested access to manage employee onboarding records.",
    comments:
      "Full access is not required for the assigned responsibilities.",
  },
  {
    id: "REQ-2026-1065",
    name: "Aman Verma",
    email: "aman@company.com",
    initials: "AV",
    department: "Engineering",
    resource: "Git Repository",
    access: "Read & Write",
    duration: "90 Days",
    date: "Nov 29, 2026",
    reviewedAt: "Nov 29, 2026 · 03:10 PM",
    status: "Approved",
    reason:
      "Required access to contribute to the current development project.",
    comments: "Approved based on project requirements.",
  },
  {
    id: "REQ-2026-1061",
    name: "Priya Sharma",
    email: "priya@company.com",
    initials: "PS",
    department: "Operations",
    resource: "Customer Database",
    access: "Read Only",
    duration: "7 Days",
    date: "Nov 27, 2026",
    reviewedAt: "Nov 27, 2026 · 12:30 PM",
    status: "Approved",
    reason:
      "Temporary access needed for customer data verification.",
    comments: "Approved for temporary verification work.",
  },
];

export default function ApprovalHistory() {
  const [history] = useState(initialHistory);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedRequest, setSelectedRequest] = useState(null);

  const approvedCount = history.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = history.filter(
    (item) => item.status === "Rejected"
  ).length;

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase()) ||
        item.resource.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All Status" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [history, search, statusFilter]);

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Header */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Approvals / Approval History
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Approval History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review all access requests you have previously processed.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Reviewed"
            value={history.length}
            subtitle="All processed requests"
            icon={ClipboardCheck}
            color="text-blue-600"
            bg="bg-blue-50"
          />

          <StatCard
            title="Approved"
            value={approvedCount}
            subtitle="Successfully approved"
            icon={CheckCircle2}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />

          <StatCard
            title="Rejected"
            value={rejectedCount}
            subtitle="Requests rejected"
            icon={XCircle}
            color="text-rose-600"
            bg="bg-rose-50"
          />
        </div>

        {/* History Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

            <div>
              <h2 className="font-bold text-slate-900">
                Processed Requests
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Your previous approval decisions.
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
                  placeholder="Search requests..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white sm:w-64"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400 sm:w-44"
                >
                  <option>All Status</option>
                  <option>Approved</option>
                  <option>Rejected</option>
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
            <table className="w-full min-w-[950px] text-left">

              <thead className="bg-slate-50">
                <tr className="border-b border-slate-100">
                  {[
                    "Requester",
                    "Resource",
                    "Access Level",
                    "Decision",
                    "Reviewed On",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredHistory.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50/70"
                  >

                    {/* Requester */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-600">
                          {item.initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {item.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Resource */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Database size={16} className="text-slate-400" />

                        <span className="text-sm font-medium text-slate-700">
                          {item.resource}
                        </span>
                      </div>
                    </td>

                    {/* Access */}
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {item.access}
                      </span>
                    </td>

                    {/* Decision */}
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {item.date}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.reviewedAt.split("·")[1]}
                      </p>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedRequest(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={14} />
                        Details
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

            {filteredHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search size={24} />
                </div>

                <h3 className="text-sm font-semibold text-slate-800">
                  No records found
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Try changing your search or status filter.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredHistory.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {history.length}
              </span>{" "}
              records
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={14} />
              Historical records are read-only
            </div>
          </div>
        </div>

      </div>

      {/* Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Request Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedRequest.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">

              {/* Decision */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-400">
                    Final Decision
                  </p>

                  <div className="mt-2">
                    <StatusBadge status={selectedRequest.status} />
                  </div>
                </div>

                {selectedRequest.status === "Approved" ? (
                  <CheckCircle2
                    size={30}
                    className="text-emerald-500"
                  />
                ) : (
                  <XCircle size={30} className="text-rose-500" />
                )}
              </div>

              {/* Requester */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Requester Information
                </h3>

                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-600">
                    {selectedRequest.initials}
                  </div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      {selectedRequest.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {selectedRequest.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Access Information */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Access Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DetailItem
                    label="Department"
                    value={selectedRequest.department}
                    icon={Building2}
                  />

                  <DetailItem
                    label="Resource"
                    value={selectedRequest.resource}
                    icon={Database}
                  />

                  <DetailItem
                    label="Access Level"
                    value={selectedRequest.access}
                    icon={ShieldCheck}
                  />

                  <DetailItem
                    label="Duration"
                    value={selectedRequest.duration}
                    icon={CalendarDays}
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Request Reason
                </h3>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {selectedRequest.reason}
                  </p>
                </div>
              </div>

              {/* Approver Comments */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Approver Comments
                </h3>

                <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                  <MessageSquare
                    size={17}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <p className="text-sm leading-relaxed text-slate-600">
                    {selectedRequest.comments}
                  </p>
                </div>
              </div>

              {/* Review Date */}
              <DetailItem
                label="Reviewed On"
                value={selectedRequest.reviewedAt}
                icon={Clock}
              />

            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedRequest(null)}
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

function StatCard({ title, value, subtitle, icon: Icon, color, bg }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {subtitle}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${bg} ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const approved = status === "Approved";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
        approved
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      {approved ? (
        <CheckCircle2 size={13} />
      ) : (
        <XCircle size={13} />
      )}

      {status}
    </span>
  );
}

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
        <Icon size={14} />
        {label}
      </div>

      <p className="break-words text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}