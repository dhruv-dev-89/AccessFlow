import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Mail,
  Building2,
  MoreHorizontal,
  Pencil,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Trash2,
  BriefcaseBusiness,
} from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  department: "Engineering",
  password: "",
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [apiError, setApiError] = useState("");
  const loadMembers = async () => {
    try {
      const { users } = await apiRequest("/organization/users?role=MEMBER");
      setMembers(users.map((user) => ({ apiId: user.id, id: String(user.id), name: user.name, email: user.email, department: "—", role: "Member", joined: new Date(user.createdAt).toLocaleDateString(), status: user.isActive ? "Active" : "Inactive" })));
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadMembers(); }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [availableMembers, setAvailableMembers] = useState([]);
  const [availableMembersLoading, setAvailableMembersLoading] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState(null);
  const [availableSearch, setAvailableSearch] = useState("");
  const [availablePage, setAvailablePage] = useState(1);
  const [availablePagination, setAvailablePagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });

  useEffect(() => {
    if (!showModal || editingMember) return;
    let cancelled = false;
    setAvailableMembersLoading(true);
    const query = new URLSearchParams({ page: String(availablePage), limit: "10", ...(availableSearch.trim() ? { search: availableSearch.trim() } : {}) });
    apiRequest(`/organization/available-members?${query.toString()}`).then(({ users, pagination }) => {
      if (cancelled) return;
      setAvailableMembers(users || []); setAvailablePagination(pagination);
    }).catch((error) => { if (!cancelled) setApiError(error.message); })
      .finally(() => { if (!cancelled) setAvailableMembersLoading(false); });
    return () => { cancelled = true; };
  }, [showModal, editingMember, availableSearch, availablePage]);

  const activeCount = members.filter(
    (member) => member.status === "Active"
  ).length;

  const inactiveCount = members.length - activeCount;

  const departments = [
    ...new Set(members.map((member) => member.department)),
  ];

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const query = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.id.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || member.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        member.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [members, search, statusFilter, departmentFilter]);

  const openAddModal = () => {
    setEditingMember(null);
    setApiError("");
    setAvailableSearch("");
    setAvailablePage(1);
    setShowModal(true);
  };

  const addExistingMember = async (user) => {
    setApiError("");
    setBusyMemberId(user.id);
    try {
      await apiRequest(`/organization/users/${user.id}/assign`, { method: "POST" });
      setAvailableMembers((current) => current.filter((candidate) => candidate.id !== user.id));
      setAvailablePagination((current) => ({ ...current, total: Math.max(0, current.total - 1), totalPages: Math.ceil(Math.max(0, current.total - 1) / current.pageSize) }));
      await loadMembers();
    } catch (error) { setApiError(error.message); }
    finally { setBusyMemberId(null); }
  };

  const openEditModal = (member) => {
    setEditingMember(member);

    setForm({
      name: member.name,
      email: member.email,
      department: member.department,
      password: "",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingMember) return;

    setApiError("");
    try {
      await apiRequest(`/organization/users/${editingMember.apiId}`, { method: "PATCH", body: JSON.stringify({ name: form.name, email: form.email, ...(form.password ? { password: form.password } : {}) }) });
      await loadMembers();
    } catch (error) { setApiError(error.message); return; }

    if (editingMember) {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === editingMember.id
            ? { ...member, ...form }
            : member
        )
      );
    } else {
      // Fresh data is loaded from the organization API after creation.
    }

    setShowModal(false);
    setEditingMember(null);
    setForm(emptyForm);
  };

  const toggleStatus = async (id) => {
    const member = members.find((item) => item.id === id);
    if (!member) return;
    try { await apiRequest(`/organization/users/${member.apiId}/status`, { method: "PATCH", body: JSON.stringify({ isActive: member.status !== "Active" }) }); await loadMembers(); }
    catch (error) { setApiError(error.message); return; }
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id
          ? {
              ...member,
              status:
                member.status === "Active" ? "Inactive" : "Active",
            }
          : member
      )
    );

    setSelectedMember(null);
  };

  const deleteMember = async (id) => {
    const member = members.find((item) => item.id === id);
    if (!member || !window.confirm(`Deactivate ${member.name}'s account?`)) return;
    try { await apiRequest(`/user/${member.apiId}`, { method: "DELETE" }); await loadMembers(); }
    catch (error) { setApiError(error.message); return; }
    setSelectedMember(null);
  };

  const statCards = [
    {
      label: "Total Members",
      value: members.length,
      icon: Users,
      color: "blue",
    },
    {
      label: "Active Members",
      value: activeCount,
      icon: UserCheck,
      color: "green",
    },
    {
      label: "Inactive Members",
      value: inactiveCount,
      icon: UserX,
      color: "orange",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="admin-members-page min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">

      {apiError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</p>}

      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Organization</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Members</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Members
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's team members and their access.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-summary mb-4">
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

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Members
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage and monitor your organization members.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className={`${inputClass} pl-10 sm:w-64`}
              />
            </div>

            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className={`${inputClass} appearance-none pr-9 sm:w-44`}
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
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((member) => (
                <tr
                  key={member.id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {member.name.charAt(0)}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {member.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BriefcaseBusiness
                        size={15}
                        className="text-slate-400"
                      />
                      {member.department}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {member.role}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {member.joined}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        member.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          member.status === "Active"
                            ? "bg-emerald-500"
                            : "bg-slate-400"
                        }`}
                      />
                      {member.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedMember(member)}
                        title="View details"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        onClick={() => openEditModal(member)}
                        title="Edit member"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => toggleStatus(member.id)}
                        title={
                          member.status === "Active"
                            ? "Deactivate member"
                            : "Activate member"
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                      >
                        {member.status === "Active" ? (
                          <XCircle size={17} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Users
                      size={34}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-700">
                      No members found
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
              {filteredMembers.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {members.length}
            </span>{" "}
            members
          </p>

          <p className="text-xs text-slate-400">
            Organization Members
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
                  {editingMember ? "Edit Member" : "Add Existing Member"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingMember ? "Update this organization member." : "Choose a registered AccessFlow member to add to this organization."}
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            {editingMember ? <form onSubmit={handleSubmit} className="space-y-5 p-6">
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
                    setForm({ ...form, department: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>Engineering</option>
                  <option>Design</option>
                  <option>Human Resources</option>
                  <option>Finance</option>
                  <option>Marketing</option>
                  <option>Operations</option>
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
                  {editingMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form> : <div className="space-y-4 p-6">
              {apiError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</p>}
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={availableSearch} onChange={(event) => { setAvailableSearch(event.target.value); setAvailablePage(1); }} placeholder="Search existing users..." className={`${inputClass} pl-10`} />
              </div>
              <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                {availableMembersLoading ? <p className="p-6 text-center text-sm text-slate-500">Loading existing accounts…</p>
                  : availableMembers.map((user) => <div key={user.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{user.name}</p><p className="truncate text-sm text-slate-500">{user.email}</p></div>
                    <button type="button" disabled={busyMemberId === user.id} onClick={() => addExistingMember(user)} className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busyMemberId === user.id ? "Adding…" : "Add to organization"}</button>
                  </div>)}
                {!availableMembersLoading && availableMembers.length === 0 && <p className="p-6 text-center text-sm text-slate-500">{availableSearch ? "No accounts match your search." : "No unassigned member accounts are available yet."}</p>}
              </div>
              {availablePagination.totalPages > 1 && <div className="flex items-center justify-between"><button disabled={availablePage <= 1 || availableMembersLoading} onClick={() => setAvailablePage((page) => page - 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-xs text-slate-500">Page {availablePagination.page} of {availablePagination.totalPages} · {availablePagination.total} eligible accounts</span><button disabled={availablePage >= availablePagination.totalPages || availableMembersLoading} onClick={() => setAvailablePage((page) => page + 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next</button></div>}
              <div className="flex justify-end border-t border-slate-100 pt-4"><button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Done</button></div>
            </div>}
          </div>
        </div>
      )}

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Member Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedMember.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedMember(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-xl font-bold text-blue-600">
                  {selectedMember.name.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selectedMember.name}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {selectedMember.role}
                  </p>
                </div>
              </div>

              {!editingMember && <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Temporary password</label>
                <input required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" className={inputClass} />
                <p className="mt-1 text-xs text-slate-500">Share this securely with the member; they can sign in and change it with an admin.</p>
              </div>}

              <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Mail size={16} />
                    Email
                  </span>
                  <span className="break-all text-right font-medium text-slate-800">
                    {selectedMember.email}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <BriefcaseBusiness size={16} />
                    Department
                  </span>
                  <span className="font-medium text-slate-800">
                    {selectedMember.department}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Building2 size={16} />
                    Organization
                  </span>
                  <span className="font-medium text-slate-800">
                    TechNova
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Joined</span>
                  <span className="font-medium text-slate-800">
                    {selectedMember.joined}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Status</span>
                  <span
                    className={`font-semibold ${
                      selectedMember.status === "Active"
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {selectedMember.status}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    openEditModal(selectedMember);
                    setSelectedMember(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Pencil size={16} />
                  Edit Member
                </button>

                <button
                  onClick={() => deleteMember(selectedMember.id)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
