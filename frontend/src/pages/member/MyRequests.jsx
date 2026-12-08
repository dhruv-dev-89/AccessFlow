import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  CalendarDays,
  User,
  Database,
  Filter,
  ChevronDown,
  Ban,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";

const initialRequests = [
  {
    id: "REQ-2026-1092",
    resource: "Production Database",
    category: "Database",
    access: "Read Only",
    date: "Dec 05, 2026",
    status: "Pending",
    duration: "30 Days",
    approver: "Rahul Sharma",
    reason: "Required for debugging and monitoring production issues.",
    comments: "Awaiting approver review.",
  },
  {
    id: "REQ-2026-1078",
    resource: "Analytics Dashboard",
    category: "Analytics",
    access: "Read & Write",
    date: "Dec 04, 2026",
    status: "Approved",
    duration: "60 Days",
    approver: "Ankit Verma",
    reason: "Need access to analyze business performance reports.",
    comments: "Access approved successfully.",
  },
  {
    id: "REQ-2026-1065",
    resource: "HR Management Portal",
    category: "HR",
    access: "Full Access",
    date: "Dec 02, 2026",
    status: "Rejected",
    duration: "30 Days",
    approver: "Priya Singh",
    reason: "Required for employee onboarding activities.",
    comments: "Access is restricted to HR department members.",
  },
  {
    id: "REQ-2026-1051",
    resource: "Git Repository",
    category: "Development",
    access: "Read & Write",
    date: "Nov 28, 2026",
    status: "Approved",
    duration: "90 Days",
    approver: "Rahul Sharma",
    reason: "Required for contributing to the development project.",
    comments: "Request approved.",
  },
  {
    id: "REQ-2026-1042",
    resource: "Finance Portal",
    category: "Finance",
    access: "Read Only",
    date: "Nov 25, 2026",
    status: "Pending",
    duration: "15 Days",
    approver: "Ankit Verma",
    reason: "Need to review project expense reports.",
    comments: "Waiting for approval.",
  },
  {
    id: "REQ-2026-1035",
    resource: "Customer Database",
    category: "Database",
    access: "Read Only",
    date: "Nov 20, 2026",
    status: "Approved",
    duration: "30 Days",
    approver: "Priya Singh",
    reason: "Required for customer support operations.",
    comments: "Access granted.",
  },
];

const statusConfig = {
  Pending: {
    icon: Clock,
    style: "bg-amber-50 text-amber-700",
  },
  Approved: {
    icon: CheckCircle2,
    style: "bg-emerald-50 text-emerald-700",
  },
  Rejected: {
    icon: XCircle,
    style: "bg-rose-50 text-rose-700",
  },
  Cancelled: {
    icon: Ban,
    style: "bg-slate-100 text-slate-600",
  },
  Revoked: {
    icon: Ban,
    style: "bg-slate-100 text-slate-600",
  },
  Expired: {
    icon: Clock,
    style: "bg-amber-50 text-amber-700",
  },
};

export default function MyRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [apiError, setApiError] = useState("");
  const loadRequests = async () => {
    try {
      const { requestsMadeByUser } = await apiRequest("/getAllRequestsMadeByUser");
      const live = requestsMadeByUser.map((item) => ({
        id: `API-${item.id}`, apiRequestId: item.id, resource: item.resource.name,
        category: item.resource.provider === "GITHUB" ? "GitHub repository" : "Resource", access: item.resource.provider === "GITHUB" ? "Read (pull)" : "Requested",
        date: new Date(item.requestedAt).toLocaleDateString(), status: item.status.charAt(0) + item.status.slice(1).toLowerCase(),
        duration: "Set at grant", approver: item.approval?.approvedBy?.name || "Pending review", reason: item.reason,
        comments: item.approval?.comment || (item.status === "PENDING" ? "Awaiting review." : ""),
      }));
      setRequests([...live, ...initialRequests]);
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadRequests(); }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [cancelRequest, setCancelRequest] = useState(null);

  const stats = [
    {
      title: "Total Requests",
      value: requests.length,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: requests.filter((r) => r.status === "Pending").length,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Approved",
      value: requests.filter((r) => r.status === "Approved").length,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Rejected",
      value: requests.filter((r) => r.status === "Rejected").length,
      icon: XCircle,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch =
        request.resource.toLowerCase().includes(search.toLowerCase()) ||
        request.id.toLowerCase().includes(search.toLowerCase()) ||
        request.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const handleCancel = async () => {
    if (cancelRequest.apiRequestId) {
      try { await apiRequest(`/access-request/${cancelRequest.apiRequestId}`, { method: "DELETE" }); await loadRequests(); }
      catch (error) { setApiError(error.message); return; }
    }
    setRequests((previous) =>
      previous.map((request) =>
        request.id === cancelRequest.id
          ? { ...request, status: "Cancelled" }
          : request
      )
    );

    setCancelRequest(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {apiError && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live requests: {apiError}</p>}

        {/* Header */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Requests / My Requests
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                My Requests
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Track and manage all your submitted access requests.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700">
              <ShieldCheck size={17} />
              Request Tracking
            </div>
          </div>
        </div>

        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2539c9] to-[#5141d8] p-6 text-white sm:p-7">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <FileText size={14} />
              Access Request Management
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Stay updated on your requests.
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-blue-100">
              Keep track of approval progress, review decisions and manage
              your pending access requests from one place.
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

        {/* Requests Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                All Requests
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                View the status and details of your requests.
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
                  placeholder="Search requests..."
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
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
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
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Request Details</th>
                  <th className="px-6 py-4">Access Level</th>
                  <th className="px-6 py-4">Submitted On</th>
                  <th className="px-6 py-4">Approver</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                          <Database size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {request.resource}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {request.id} · {request.category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {request.access}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {request.date}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
                          {request.approver
                            .split(" ")
                            .map((word) => word[0])
                            .join("")}
                        </div>

                        <span className="text-sm text-slate-600">
                          {request.approver}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={request.status} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title="View Details"
                        >
                          <Eye size={17} />
                        </button>

                        {request.status === "Pending" && (
                          <button
                            onClick={() => setCancelRequest(request)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Cancel Request"
                          >
                            <Ban size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredRequests.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16">
              <FileText size={30} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-slate-800">
                No requests found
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
                {filteredRequests.length}
              </span>{" "}
              of {requests.length} requests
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
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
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

            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800">
                  {selectedRequest.resource}
                </h3>

                <StatusBadge status={selectedRequest.status} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  icon={ShieldCheck}
                  label="Access Level"
                  value={selectedRequest.access}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Duration"
                  value={selectedRequest.duration}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Submitted On"
                  value={selectedRequest.date}
                />

                <DetailItem
                  icon={User}
                  label="Approver"
                  value={selectedRequest.approver}
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Reason for Request
                </p>

                <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                  {selectedRequest.reason}
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <MessageSquare size={14} />
                  Approval Comments
                </p>

                <div className="rounded-xl border border-slate-100 p-4 text-sm text-slate-600">
                  {selectedRequest.comments}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-right">
              <button
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelRequest && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setCancelRequest(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Ban size={23} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Cancel this request?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Are you sure you want to cancel your request for{" "}
              <span className="font-semibold text-slate-700">
                {cancelRequest.resource}
              </span>
              ? This action will update its status to Cancelled.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setCancelRequest(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Keep Request
              </button>

              <button
                onClick={handleCancel}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.Pending;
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

      <p className="text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}
