import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Eye,
  X,
  ShieldCheck,
  User,
  CalendarDays,
  Building2,
  MessageSquare,
  Filter,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

const initialRequests = [
  {
    id: "REQ-2026-1052",
    requester: "Rahul Sharma",
    email: "rahul@technova.com",
    department: "Engineering",
    resource: "GitHub Enterprise",
    category: "Development Tool",
    requestedOn: "05 Dec 2026",
    status: "Pending",
    priority: "High",
    reason:
      "I need access to the GitHub Enterprise organization to contribute to the new product development project.",
    approver: "Amit Sharma",
  },
  {
    id: "REQ-2026-1051",
    requester: "Priya Singh",
    email: "priya@technova.com",
    department: "Human Resources",
    resource: "HR Management Portal",
    category: "Internal Application",
    requestedOn: "04 Dec 2026",
    status: "Approved",
    priority: "Medium",
    reason:
      "Access is required to manage employee records and recruitment activities.",
    approver: "Sneha Gupta",
  },
  {
    id: "REQ-2026-1050",
    requester: "Aman Verma",
    email: "aman@technova.com",
    department: "Finance",
    resource: "Financial Dashboard",
    category: "Dashboard",
    requestedOn: "03 Dec 2026",
    status: "Pending",
    priority: "Medium",
    reason:
      "I need access to financial reports for the monthly analysis.",
    approver: "Rahul Verma",
  },
  {
    id: "REQ-2026-1049",
    requester: "Sneha Gupta",
    email: "sneha@technova.com",
    department: "Operations",
    resource: "AWS Console",
    category: "Cloud Platform",
    requestedOn: "02 Dec 2026",
    status: "Rejected",
    priority: "Low",
    reason:
      "Access requested for monitoring the cloud infrastructure.",
    approver: "Amit Sharma",
  },
  {
    id: "REQ-2026-1048",
    requester: "Karan Mehta",
    email: "karan@technova.com",
    department: "Engineering",
    resource: "Jira Workspace",
    category: "Project Management",
    requestedOn: "01 Dec 2026",
    status: "Pending",
    priority: "High",
    reason:
      "Required for tracking development tasks and collaborating with the engineering team.",
    approver: "Amit Sharma",
  },
  {
    id: "REQ-2026-1047",
    requester: "Anjali Verma",
    email: "anjali@technova.com",
    department: "Finance",
    resource: "Google Workspace",
    category: "Productivity Tool",
    requestedOn: "30 Nov 2026",
    status: "Approved",
    priority: "Medium",
    reason:
      "Access is needed for internal communication and document collaboration.",
    approver: "Rahul Verma",
  },
  {
    id: "REQ-2026-1046",
    requester: "Vikas Kumar",
    email: "vikas@technova.com",
    department: "Marketing",
    resource: "Analytics Dashboard",
    category: "Dashboard",
    requestedOn: "29 Nov 2026",
    status: "Pending",
    priority: "Low",
    reason:
      "I need access to campaign performance analytics.",
    approver: "Sneha Gupta",
  },
];

const departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Operations",
  "Marketing",
];

export default function AccessRequests() {
  const [requests, setRequests] = useState(initialRequests);
  const [apiError, setApiError] = useState("");

  const loadRequests = async () => {
    try {
      const { accessRequests } = await apiRequest("/getAllRequests");
      const live = accessRequests.map((item) => ({
        id: `API-${item.id}`, apiRequestId: item.id, requester: item.requestedBy.name, email: item.requestedBy.email,
        department: "Organization member", resource: item.resource.name,
        category: item.resource.provider === "GITHUB" ? "GitHub repository" : "Resource",
        requestedOn: new Date(item.requestedAt).toLocaleDateString(),
        status: item.status.charAt(0) + item.status.slice(1).toLowerCase(), priority: "Medium",
        reason: item.reason, approver: item.approval?.approvedById ? `User ${item.approval.approvedById}` : "—",
      }));
      setRequests([...live, ...initialRequests]);
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadRequests(); }, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionRequest, setActionRequest] = useState(null);
  const [actionType, setActionType] = useState("");

  // Statistics
  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const approvedRequests = requests.filter(
    (request) => request.status === "Approved"
  ).length;

  const rejectedRequests = requests.filter(
    (request) => request.status === "Rejected"
  ).length;

  // Search and Filters
  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const query = search.toLowerCase();

      const matchesSearch =
        request.id.toLowerCase().includes(query) ||
        request.requester.toLowerCase().includes(query) ||
        request.email.toLowerCase().includes(query) ||
        request.resource.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        request.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        request.department === departmentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment
      );
    });
  }, [requests, search, statusFilter, departmentFilter]);

  // Open confirmation modal
  const openActionModal = (request, action) => {
    setActionRequest(request);
    setActionType(action);
  };

  // Approve / Reject
  const handleAction = async () => {
    if (!actionRequest || !actionType) return;

    if (actionRequest.apiRequestId) {
      try {
        await apiRequest(`/${actionType === "Approved" ? "approval" : "rejected"}/${actionRequest.apiRequestId}`, { method: "POST", body: JSON.stringify({}) });
        await loadRequests();
      } catch (error) { setApiError(error.message); return; }
    }

    setRequests((prev) =>
      prev.map((request) =>
        request.id === actionRequest.id
          ? {
              ...request,
              status: actionType,
            }
          : request
      )
    );

    setSelectedRequest(null);
    setActionRequest(null);
    setActionType("");
  };

  const statCards = [
    {
      label: "Total Requests",
      value: totalRequests,
      icon: FileText,
      color: "blue",
    },
    {
      label: "Pending Requests",
      value: pendingRequests,
      icon: Clock,
      color: "orange",
    },
    {
      label: "Approved Requests",
      value: approvedRequests,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Rejected Requests",
      value: rejectedRequests,
      icon: XCircle,
      color: "red",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const statusStyles = {
    Pending: "bg-orange-50 text-orange-700",
    Approved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
    Revoked: "bg-slate-100 text-slate-600",
    Expired: "bg-amber-50 text-amber-700",
  };

  const priorityStyles = {
    High: "bg-red-50 text-red-600",
    Medium: "bg-orange-50 text-orange-600",
    Low: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Organization</span>
            <span>/</span>
            <span className="font-medium text-blue-600">
              Access Requests
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Access Requests
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage resource access requests from your members.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
          <Clock size={18} className="text-orange-600" />

          <span className="text-sm font-semibold text-orange-700">
            {pendingRequests} requests awaiting review
          </span>
        </div>
      </div>
      {apiError && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live request data: {apiError}</p>}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {card.value}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorStyles[card.color]}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review requests submitted by organization members.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">

            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by requester, resource or ID..."
                className={`${inputClass} pl-10`}
              />
            </div>

            {/* Department Filter */}
            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(e) =>
                  setDepartmentFilter(e.target.value)
                }
                className={`${inputClass} appearance-none pr-9 lg:w-52`}
              >
                <option value="All">All Departments</option>

                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${inputClass} appearance-none pr-9 lg:w-44`}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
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
          <table className="w-full min-w-[1000px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Requester</th>
                <th className="px-6 py-4">Resource</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Requested On</th>
                <th className="px-6 py-4">Priority</th>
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

                  {/* Requester */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {request.requester.charAt(0)}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {request.requester}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {request.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Resource */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {request.resource}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {request.category}
                    </p>
                  </td>

                  {/* Department */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {request.department}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {request.requestedOn}
                    </span>
                  </td>

                  {/* Priority */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[request.priority]}`}
                    >
                      {request.priority}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status]}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {request.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">

                      <button
                        onClick={() => setSelectedRequest(request)}
                        title="View request"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={17} />
                      </button>

                      {request.status === "Pending" && (
                        <>
                          <button
                            onClick={() =>
                              openActionModal(request, "Approved")
                            }
                            title="Approve request"
                            className="rounded-lg p-2 text-emerald-500 transition hover:bg-emerald-50"
                          >
                            <CheckCircle2 size={18} />
                          </button>

                          <button
                            onClick={() =>
                              openActionModal(request, "Rejected")
                            }
                            title="Reject request"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <FileText
                      size={36}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      No requests found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-100 px-6 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredRequests.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {requests.length}
            </span>{" "}
            requests
          </p>

          <p className="text-xs text-slate-400">
            Organization Access Management
          </p>
        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Request Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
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

              {/* Requester */}
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
                  {selectedRequest.requester.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selectedRequest.requester}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {selectedRequest.email}
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4 rounded-xl bg-slate-50 p-4">

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Building2 size={16} />
                    Department
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedRequest.department}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <ShieldCheck size={16} />
                    Resource
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedRequest.resource}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <CalendarDays size={16} />
                    Requested On
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedRequest.requestedOn}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <User size={16} />
                    Assigned Approver
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedRequest.approver}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Priority</span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[selectedRequest.priority]}`}
                  >
                    {selectedRequest.priority}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Status</span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedRequest.status]}`}
                  >
                    {selectedRequest.status}
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <MessageSquare size={16} />
                  Reason for Access
                </h4>

                <p className="rounded-xl border border-slate-100 bg-white p-4 text-sm leading-6 text-slate-600">
                  {selectedRequest.reason}
                </p>
              </div>

              {/* Actions */}
              {selectedRequest.status === "Pending" && (
                <div className="flex gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={() =>
                      openActionModal(selectedRequest, "Rejected")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>

                  <button
                    onClick={() =>
                      openActionModal(selectedRequest, "Approved")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve Request
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {actionRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">

            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                actionType === "Approved"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {actionType === "Approved" ? (
                <CheckCircle2 size={24} />
              ) : (
                <AlertCircle size={24} />
              )}
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              {actionType === "Approved"
                ? "Approve this request?"
                : "Reject this request?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to {actionType.toLowerCase()} the
              access request from{" "}
              <span className="font-semibold text-slate-700">
                {actionRequest.requester}
              </span>{" "}
              for{" "}
              <span className="font-semibold text-slate-700">
                {actionRequest.resource}
              </span>
              ?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setActionRequest(null);
                  setActionType("");
                }}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleAction}
                className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white ${
                  actionType === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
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
