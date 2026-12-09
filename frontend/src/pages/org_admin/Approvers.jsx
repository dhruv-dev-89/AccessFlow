import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Pencil,
  X,
  Mail,
  BriefcaseBusiness,
  ChevronDown,
  ShieldCheck,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Operations",
  "Marketing",
  "IT",
];

const emptyForm = {
  name: "",
  email: "",
  department: "Engineering",
  password: "",
};

export default function Approvers() {
  const [approvers, setApprovers] = useState([]);
  const [apiError, setApiError] = useState("");
  const loadApprovers = async () => {
    try {
      const [{ users }, { accessRequests }] = await Promise.all([apiRequest("/organization/users?role=APPROVER"), apiRequest("/getAllRequests")]);
      setApprovers(users.map((user) => ({ apiId: user.id, id: String(user.id), name: user.name, email: user.email, department: "—", pending: accessRequests.filter((request) => request.approverId === user.id && request.status === "PENDING").length, handled: accessRequests.filter((request) => request.approval?.approvedById === user.id).length, joined: new Date(user.createdAt).toLocaleDateString(), status: user.isActive ? "Active" : "Inactive" })));
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadApprovers(); }, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedApprover, setSelectedApprover] = useState(null);
  const [editingApprover, setEditingApprover] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [eligibleUsers, setEligibleUsers] = useState([]);
  const [eligibleSearch, setEligibleSearch] = useState("");
  const [eligiblePage, setEligiblePage] = useState(1);
  const [eligiblePagination, setEligiblePagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [eligibleLoading, setEligibleLoading] = useState(false);
  const [assigningUserId, setAssigningUserId] = useState(null);

  useEffect(() => {
    if (!showModal || editingApprover) return;
    let cancelled = false;
    setEligibleLoading(true);
    const query = new URLSearchParams({ page: String(eligiblePage), limit: "10", ...(eligibleSearch.trim() ? { search: eligibleSearch.trim() } : {}) });
    apiRequest(`/organization/eligible-approvers?${query.toString()}`).then(({ users, pagination }) => {
      if (cancelled) return;
      setEligibleUsers(users || []); setEligiblePagination(pagination);
    }).catch((error) => { if (!cancelled) setApiError(error.message); })
      .finally(() => { if (!cancelled) setEligibleLoading(false); });
    return () => { cancelled = true; };
  }, [showModal, editingApprover, eligibleSearch, eligiblePage]);

  // Statistics
  const activeCount = approvers.filter(
    (approver) => approver.status === "Active"
  ).length;

  const inactiveCount = approvers.length - activeCount;

  const totalPending = approvers.reduce(
    (sum, approver) => sum + approver.pending,
    0
  );

  const totalHandled = approvers.reduce(
    (sum, approver) => sum + approver.handled,
    0
  );

  // Filtering
  const filteredApprovers = useMemo(() => {
    return approvers.filter((approver) => {
      const query = search.toLowerCase();

      const matchesSearch =
        approver.name.toLowerCase().includes(query) ||
        approver.email.toLowerCase().includes(query) ||
        approver.id.toLowerCase().includes(query) ||
        approver.department.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        approver.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        approver.department === departmentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment
      );
    });
  }, [approvers, search, statusFilter, departmentFilter]);

  // Add Approver
  const openAddModal = () => {
    setEditingApprover(null);
    setForm(emptyForm);
    setEligibleSearch(""); setEligiblePage(1); setApiError("");
    setShowModal(true);
  };

  const assignApprover = async (user) => {
    setAssigningUserId(user.id); setApiError("");
    try {
      await apiRequest(`/organization/approvers/${user.id}/assign`, { method: "POST" });
      setShowModal(false); await loadApprovers();
    } catch (error) { setApiError(error.message); }
    finally { setAssigningUserId(null); }
  };

  const removeApproverRole = async (approver) => {
    if (!window.confirm(`Remove ${approver.name} from the approver role? Their account will remain an organization member.`)) return;
    setApiError("");
    try { await apiRequest(`/organization/approvers/${approver.apiId}`, { method: "DELETE" }); await loadApprovers(); }
    catch (error) { setApiError(error.message); }
  };

  // Edit Approver
  const openEditModal = (approver) => {
    setEditingApprover(approver);

    setForm({
      name: approver.name,
      email: approver.email,
      department: approver.department,
      password: "",
    });

    setShowModal(true);
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setApiError("");
    try {
      if (editingApprover) await apiRequest(`/organization/users/${editingApprover.apiId}`, { method: "PATCH", body: JSON.stringify({ name: form.name, email: form.email, ...(form.password ? { password: form.password } : {}) }) });
      else return;
      await loadApprovers();
    } catch (error) { setApiError(error.message); return; }

    if (editingApprover) {
      setApprovers((prev) =>
        prev.map((approver) =>
          approver.id === editingApprover.id
            ? { ...approver, ...form }
            : approver
        )
      );
    } else {
      // The API response has been reloaded above.
    }

    setShowModal(false);
    setEditingApprover(null);
    setForm(emptyForm);
  };

  // Activate / Deactivate
  const toggleStatus = async (id) => {
    const approver = approvers.find((item) => item.id === id);
    if (!approver) return;
    try { await apiRequest(`/organization/users/${approver.apiId}/status`, { method: "PATCH", body: JSON.stringify({ isActive: approver.status !== "Active" }) }); await loadApprovers(); }
    catch (error) { setApiError(error.message); return; }
    setApprovers((prev) =>
      prev.map((approver) =>
        approver.id === id
          ? {
              ...approver,
              status:
                approver.status === "Active"
                  ? "Inactive"
                  : "Active",
            }
          : approver
      )
    );

    setSelectedApprover(null);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const statCards = [
    {
      label: "Total Approvers",
      value: approvers.length,
      icon: Users,
      color: "blue",
    },
    {
      label: "Active Approvers",
      value: activeCount,
      icon: UserCheck,
      color: "green",
    },
    {
      label: "Pending Approvals",
      value: totalPending,
      icon: Clock,
      color: "orange",
    },
    {
      label: "Requests Handled",
      value: totalHandled,
      icon: ClipboardCheck,
      color: "purple",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">
      {apiError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</p>}

      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Organization</span>
            <span>/</span>
            <span className="font-medium text-blue-600">
              Approvers
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Approver Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage approval responsibilities across your organization.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Approver
        </button>
      </div>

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

      {/* Approvers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Approvers
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage your organization's approvers.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search approvers..."
                className={`${inputClass} pl-10 sm:w-64`}
              />
            </div>

            {/* Department Filter */}
            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(e) =>
                  setDepartmentFilter(e.target.value)
                }
                className={`${inputClass} appearance-none pr-9 sm:w-48`}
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
                className={`${inputClass} appearance-none pr-9 sm:w-36`}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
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
                <th className="px-6 py-4">Approver</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Pending</th>
                <th className="px-6 py-4">Handled</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredApprovers.map((approver) => (
                <tr
                  key={approver.id}
                  className="transition hover:bg-slate-50/70"
                >
                  {/* Approver */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {approver.name.charAt(0)}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {approver.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {approver.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BriefcaseBusiness
                        size={15}
                        className="text-slate-400"
                      />
                      {approver.department}
                    </div>
                  </td>

                  {/* Pending */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        approver.pending > 0
                          ? "bg-orange-50 text-orange-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {approver.pending}
                    </span>
                  </td>

                  {/* Handled */}
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-700">
                      {approver.handled}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        approver.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          approver.status === "Active"
                            ? "bg-emerald-500"
                            : "bg-slate-400"
                        }`}
                      />

                      {approver.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() =>
                          setSelectedApprover(approver)
                        }
                        title="View details"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        onClick={() => openEditModal(approver)}
                        title="Edit approver"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => toggleStatus(approver.id)}
                        title={
                          approver.status === "Active"
                            ? "Deactivate"
                            : "Activate"
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                      >
                        {approver.status === "Active" ? (
                          <XCircle size={17} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                      </button>
                      <button onClick={() => removeApproverRole(approver)} title="Remove approver role" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"><UserX size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredApprovers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Users
                      size={34}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      No approvers found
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
              {filteredApprovers.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {approvers.length}
            </span>{" "}
            approvers
          </p>

          <p className="text-xs text-slate-400">
            Organization Approvers
          </p>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingApprover
                    ? "Edit Approver"
                    : "Add New Approver"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">{editingApprover ? "Update this organization's approver account." : "Choose an active member from this organization."}</p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            {!editingApprover ? <div className="space-y-4 p-6">
              {apiError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{apiError}</p>}
              <label className="block text-sm font-medium text-slate-700">Search users from your organization<div className="relative mt-2"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={eligibleSearch} onChange={(event) => { setEligibleSearch(event.target.value); setEligiblePage(1); }} placeholder="Search users from your organization" className={`${inputClass} pl-10`}/></div></label>
              <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">{eligibleLoading ? <p className="p-6 text-center text-sm text-slate-500">Loading eligible members…</p> : eligibleUsers.map((user) => <div key={user.id} className="flex items-center justify-between gap-3 p-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div><button disabled={assigningUserId === user.id} onClick={() => assignApprover(user)} className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{assigningUserId === user.id ? "Assigning…" : "Assign approver"}</button></div>)}{!eligibleLoading && eligibleUsers.length === 0 && <p className="p-6 text-center text-sm text-slate-500">{eligibleSearch ? "No active members match that search." : "No eligible members in this organization."}</p>}</div>
              <div className="flex items-center justify-between"><button disabled={eligiblePage <= 1 || eligibleLoading} onClick={() => setEligiblePage((value) => value - 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft size={16}/>Previous</button><span className="text-xs text-slate-500">Page {eligiblePagination.totalPages ? eligiblePagination.page : 0} of {eligiblePagination.totalPages} · {eligiblePagination.total} members</span><button disabled={eligiblePage >= eligiblePagination.totalPages || eligibleLoading} onClick={() => setEligiblePage((value) => value + 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next<ChevronRight size={16}/></button></div>
            </div> : <form onSubmit={handleSubmit} className="space-y-5 p-6">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="name@company.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Department
                </label>

                <select
                  value={form.department}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      department: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingApprover
                    ? "Save Changes"
                    : "Add Approver"}
                </button>
              </div>
            </form>}
          </div>
        </div>
      )}

      {/* Approver Details Modal */}
      {selectedApprover && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Approver Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedApprover.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedApprover(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">

              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-xl font-bold text-blue-600">
                  {selectedApprover.name.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selectedApprover.name}
                  </h3>

                  <p className="flex items-center gap-1 text-sm text-blue-600">
                    <ShieldCheck size={14} />
                    Organization Approver
                  </p>
                </div>
              </div>

              {!editingApprover && <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Temporary password</label>
                <input required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
                <p className="mt-1 text-xs text-slate-500">Share it securely with the approver; they can change it with an admin.</p>
              </div>}

              <div className="space-y-4 rounded-xl bg-slate-50 p-4">

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Mail size={16} />
                    Email
                  </span>

                  <span className="break-all text-right font-medium text-slate-800">
                    {selectedApprover.email}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <BriefcaseBusiness size={16} />
                    Department
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedApprover.department}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Clock size={16} />
                    Pending Requests
                  </span>

                  <span className="font-semibold text-orange-600">
                    {selectedApprover.pending}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <CheckCircle2 size={16} />
                    Requests Handled
                  </span>

                  <span className="font-semibold text-emerald-600">
                    {selectedApprover.handled}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Joined</span>

                  <span className="font-medium text-slate-800">
                    {selectedApprover.joined}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Status</span>

                  <span
                    className={`font-semibold ${
                      selectedApprover.status === "Active"
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {selectedApprover.status}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    openEditModal(selectedApprover);
                    setSelectedApprover(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Pencil size={16} />
                  Edit Approver
                </button>

                <button
                  onClick={() =>
                    toggleStatus(selectedApprover.id)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {selectedApprover.status === "Active"
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
