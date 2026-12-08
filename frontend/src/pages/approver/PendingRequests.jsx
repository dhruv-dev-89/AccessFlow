import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  CalendarDays,
  User,
  Mail,
  Building2,
  ShieldCheck,
  AlertCircle,
  Database,
  ChevronDown,
  Filter,
  FileText,
} from "lucide-react";

const initialRequests = [
  {
    id: "REQ-2026-1089",
    name: "Rahul Mehta",
    email: "rahul@company.com",
    initials: "RM",
    department: "Engineering",
    resource: "Production Database",
    access: "Read & Write",
    duration: "30 Days",
    priority: "High",
    date: "Dec 05, 2026",
    reason:
      "I need access to the production database to investigate and resolve a critical issue affecting the application.",
    status: "Pending",
  },
  {
    id: "REQ-2026-1088",
    name: "Priya Sharma",
    email: "priya@company.com",
    initials: "PS",
    department: "Analytics",
    resource: "Analytics Dashboard",
    access: "Read Only",
    duration: "90 Days",
    priority: "Medium",
    date: "Dec 05, 2026",
    reason:
      "Access required to analyze monthly business performance and prepare reports.",
    status: "Pending",
  },
  {
    id: "REQ-2026-1087",
    name: "Aman Verma",
    email: "aman@company.com",
    initials: "AV",
    department: "Human Resources",
    resource: "HR Management Portal",
    access: "Full Access",
    duration: "15 Days",
    priority: "Low",
    date: "Dec 04, 2026",
    reason:
      "Temporary access is required for employee onboarding activities.",
    status: "Pending",
  },
  {
    id: "REQ-2026-1086",
    name: "Neha Gupta",
    email: "neha@company.com",
    initials: "NG",
    department: "Operations",
    resource: "Customer Database",
    access: "Read Only",
    duration: "30 Days",
    priority: "Medium",
    date: "Dec 04, 2026",
    reason:
      "Need customer records for an ongoing operational analysis project.",
    status: "Pending",
  },
  {
    id: "REQ-2026-1085",
    name: "Vikram Singh",
    email: "vikram@company.com",
    initials: "VS",
    department: "Finance",
    resource: "Finance Portal",
    access: "Read & Write",
    duration: "7 Days",
    priority: "High",
    date: "Dec 03, 2026",
    reason:
      "Temporary access required to update financial records.",
    status: "Pending",
  },
  {
    id: "REQ-2026-1084",
    name: "Ananya Kapoor",
    email: "ananya@company.com",
    initials: "AK",
    department: "Engineering",
    resource: "Git Repository",
    access: "Read & Write",
    duration: "90 Days",
    priority: "Low",
    date: "Dec 03, 2026",
    reason:
      "Access needed to contribute to the current development project.",
    status: "Pending",
  },
];

const priorityStyles = {
  High: "bg-rose-50 text-rose-600",
  Medium: "bg-amber-50 text-amber-600",
  Low: "bg-slate-100 text-slate-600",
};

export default function PendingRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [apiError, setApiError] = useState("");
  const loadRequests = async () => {
    try {
      const { accessRequests } = await apiRequest("/getAllRequests");
      const live = accessRequests.filter((item) => item.status === "PENDING").map((item) => ({
        id: `API-${item.id}`, apiRequestId: item.id, name: item.requestedBy.name, email: item.requestedBy.email,
        initials: item.requestedBy.name.split(" ").map((part) => part[0]).join("").slice(0, 2),
        department: "Organization member", resource: item.resource.name,
        access: item.resource.provider === "GITHUB" ? "Read (pull)" : "As requested", duration: "Set at grant",
        priority: "Medium", date: new Date(item.requestedAt).toLocaleDateString(), reason: item.reason, status: "Pending",
      }));
      setRequests([...live, ...initialRequests]);
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadRequests(); }, []);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All Priorities");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const pendingCount = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const highPriorityCount = requests.filter(
    (request) =>
      request.priority === "High" && request.status === "Pending"
  ).length;

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch =
        request.name.toLowerCase().includes(search.toLowerCase()) ||
        request.email.toLowerCase().includes(search.toLowerCase()) ||
        request.resource.toLowerCase().includes(search.toLowerCase()) ||
        request.id.toLowerCase().includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === "All Priorities" ||
        request.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesPriority &&
        request.status === "Pending"
      );
    });
  }, [requests, search, priorityFilter]);

  const handleAction = async () => {
    if (!confirmation) return;

    const liveRequest = requests.find((request) => request.id === confirmation.id);
    if (liveRequest?.apiRequestId) {
      try {
        await apiRequest(`/${confirmation.action === "Approved" ? "approval" : "rejected"}/${liveRequest.apiRequestId}`, { method: "POST", body: JSON.stringify({ comment: rejectionReason }) });
        await loadRequests();
      } catch (error) { setApiError(error.message); return; }
    }

    setRequests((previous) =>
      previous.map((request) =>
        request.id === confirmation.id
          ? {
              ...request,
              status: confirmation.action,
              rejectionReason:
                confirmation.action === "Rejected"
                  ? rejectionReason
                  : "",
            }
          : request
      )
    );

    setConfirmation(null);
    setSelectedRequest(null);
    setRejectionReason("");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {apiError && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live requests: {apiError}</p>}

        {/* Header */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Approvals / Pending Requests
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Pending Requests
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage access requests assigned to you.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <StatCard
            title="Pending Requests"
            value={pendingCount}
            subtitle="Awaiting your review"
            icon={Clock}
            color="text-amber-600"
            bg="bg-amber-50"
          />

          <StatCard
            title="High Priority"
            value={highPriorityCount}
            subtitle="Require immediate attention"
            icon={AlertCircle}
            color="text-rose-600"
            bg="bg-rose-50"
          />

          <StatCard
            title="Total Assigned"
            value={requests.length}
            subtitle="Requests assigned to you"
            icon={FileText}
            color="text-blue-600"
            bg="bg-blue-50"
          />

        </div>

        {/* Requests Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

            <div>
              <h2 className="font-bold text-slate-900">
                All Pending Requests
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Review requests and take appropriate action.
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
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400 sm:w-44"
                >
                  <option>All Priorities</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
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
                    "Priority",
                    "Requested On",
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

                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    {/* Requester */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-600">
                          {request.initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {request.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {request.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Resource */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Database size={16} className="text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">
                          {request.resource}
                        </span>
                      </div>
                    </td>

                    {/* Access */}
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {request.access}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ${priorityStyles[request.priority]}`}
                      >
                        {request.priority}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {request.date}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={14} />
                        Review
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

            {filteredRequests.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <CheckCircle2 size={25} />
                </div>

                <h3 className="text-sm font-semibold text-slate-800">
                  No pending requests found
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  All requests are reviewed or no matching requests exist.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredRequests.length}
              </span>{" "}
              pending requests
            </p>
          </div>

        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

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
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">

              {/* Requester */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Requester Information
                </h3>

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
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

              {/* Details */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Access Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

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

                  <DetailItem
                    label="Priority"
                    value={selectedRequest.priority}
                    icon={AlertCircle}
                  />

                  <DetailItem
                    label="Requested On"
                    value={selectedRequest.date}
                    icon={Clock}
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

            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">

              <button
                onClick={() =>
                  setConfirmation({
                    id: selectedRequest.id,
                    action: "Rejected",
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <XCircle size={17} />
                Reject
              </button>

              <button
                onClick={() =>
                  setConfirmation({
                    id: selectedRequest.id,
                    action: "Approved",
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <CheckCircle2 size={17} />
                Approve Request
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              {confirmation.action === "Approved" ? (
                <CheckCircle2 size={23} />
              ) : (
                <XCircle size={23} />
              )}
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              {confirmation.action === "Approved"
                ? "Approve this request?"
                : "Reject this request?"}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {confirmation.action === "Approved"
                ? "Are you sure you want to approve this access request?"
                : "Please provide a reason for rejecting this request."}
            </p>

            {confirmation.action === "Rejected" && (
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                rows={3}
                className="mt-4 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400"
              />
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setConfirmation(null);
                  setRejectionReason("");
                }}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                disabled={
                  confirmation.action === "Rejected" &&
                  !rejectionReason.trim()
                }
                onClick={handleAction}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  confirmation.action === "Approved"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                Confirm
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${bg} ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
        <Icon size={14} />
        {label}
      </div>

      <p className="text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}
