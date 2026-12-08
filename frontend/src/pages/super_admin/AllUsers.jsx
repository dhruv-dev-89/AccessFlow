import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    UserCheck,
    UserX,
    Search,
    MoreHorizontal,
    Eye,
    Ban,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ArrowUpDown,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const AllUsers = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [apiError, setApiError] = useState("");
    const loadUsers = async () => {
        try {
            const [{ users: rows }, { organizations: orgRows }] = await Promise.all([apiRequest("/admin/users"), apiRequest("/admin/organizations")]);
            setOrganizations(orgRows);
            setUsers(rows.map((user) => ({ ...user, systemRole: user.role, organization: user.organization?.name || "Platform", role: ({ SUPER_ADMIN: "Super Admin", ADMIN: "Org Admin", APPROVER: "Approver", MEMBER: "Member" })[user.role], status: user.isActive ? "Active" : "Suspended", joinedAt: user.createdAt })));
        } catch (error) { setApiError(error.message); }
    };
    useEffect(() => { loadUsers(); }, []);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [openMenu, setOpenMenu] = useState(null);
    const [editingRole, setEditingRole] = useState(null);
    const [roleForm, setRoleForm] = useState({ role: "MEMBER", organizationId: "" });

    const itemsPerPage = 5;

    const filteredUsers = useMemo(() => {
        const result = users.filter((user) => {
            const matchesSearch =
                user.name.toLowerCase().includes(search.toLowerCase()) ||
                user.email.toLowerCase().includes(search.toLowerCase()) ||
                user.organization.toLowerCase().includes(search.toLowerCase());

            const matchesRole =
                roleFilter === "All" || user.role === roleFilter;

            const matchesStatus =
                statusFilter === "All" || user.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });

        result.sort((a, b) =>
            sortOrder === "newest"
                ? new Date(b.joinedAt) - new Date(a.joinedAt)
                : new Date(a.joinedAt) - new Date(b.joinedAt)
        );

        return result;
    }, [users, search, roleFilter, statusFilter, sortOrder]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;

    const currentUsers = filteredUsers.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    const activeCount = users.filter(
        (user) => user.status === "Active"
    ).length;

    const suspendedCount = users.filter(
        (user) => user.status === "Suspended"
    ).length;

    const toggleStatus = async (id) => {
        const user = users.find((item) => item.id === id);
        if (!user) return;
        setApiError("");
        try { await apiRequest(`/admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: user.status !== "Active" }) }); await loadUsers(); }
        catch (error) { setApiError(error.message); }
        setOpenMenu(null);
    };

    const saveRole = async (event) => {
        event.preventDefault();
        if (!editingRole) return;
        setApiError("");
        try {
            await apiRequest(`/admin/users/${editingRole.id}/role`, { method: "PATCH", body: JSON.stringify({ role: roleForm.role, organizationId: roleForm.role === "SUPER_ADMIN" ? null : Number(roleForm.organizationId) }) });
            setEditingRole(null);
            await loadUsers();
        } catch (error) { setApiError(error.message); }
    };

    const formatDate = (date) =>
        new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    return (
        <div
            className="min-h-screen bg-gray-50 p-5 md:p-8"
            onClick={() => openMenu !== null && setOpenMenu(null)}
        >
            {apiError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</p>}
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        All Users
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Manage and monitor all registered platform users.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">
                            Total Users
                        </p>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <Users size={21} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mt-5">
                        {users.length}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">
                            Active Users
                        </p>
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <UserCheck size={21} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mt-5">
                        {activeCount}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">
                            Suspended Users
                        </p>
                        <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                            <UserX size={21} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mt-5">
                        {suspendedCount}
                    </h2>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                {/* Filters */}
                <div className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="relative w-full lg:max-w-sm">
                        <Search
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="text"
                            placeholder="Search by name, email or organization..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <select
                            value={roleFilter}
                            onChange={(e) => {
                                setRoleFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 outline-none"
                        >
                            <option value="All">All Roles</option>
                            <option value="Org Admin">Org Admin</option>
                            <option value="Approver">Approver</option>
                            <option value="Member">Member</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 outline-none"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Suspended">Suspended</option>
                        </select>

                        <button
                            onClick={() =>
                                setSortOrder((prev) =>
                                    prev === "newest" ? "oldest" : "newest"
                                )
                            }
                            className="flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
                        >
                            <ArrowUpDown size={16} />
                            {sortOrder === "newest" ? "Newest First" : "Oldest First"}
                        </button>
                    </div>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-y border-gray-200">
                            <tr className="text-sm text-gray-600">
                                <th className="px-6 py-4 font-semibold">User</th>
                                <th className="px-6 py-4 font-semibold">Organization</th>
                                <th className="px-6 py-4 font-semibold">Role</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Joined At</th>
                                <th className="px-6 py-4 font-semibold text-center">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {currentUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="hover:bg-gray-50 transition"
                                >
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm text-gray-900">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-5 text-sm text-gray-700">
                                        {user.organization}
                                    </td>

                                    <td className="px-6 py-5">
                                        <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-6 py-5">
                                        <span
                                            className={`inline - flex px - 3 py - 1 rounded - full text - xs font - semibold ${user.status === "Active"
                                                ? "bg-green-100 text-green-700"
                                                : "bg-red-100 text-red-700"
                                                } `}
                                        >
                                            {user.status}
                                        </span>
                                    </td>

                                    <td className="px-6 py-5 text-sm text-gray-600 whitespace-nowrap">
                                        {formatDate(user.joinedAt)}
                                    </td>

                                    <td className="px-6 py-5 text-center relative">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenMenu(
                                                    openMenu === user.id ? null : user.id
                                                );
                                            }}
                                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                                        >
                                            <MoreHorizontal size={20} />
                                        </button>

                                        {openMenu === user.id && (
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                className="absolute right-10 top-14 z-20 w-44 bg-white border border-gray-200 rounded-xl shadow-lg py-2 text-left"
                                            >
                                                <button
                                                    onClick={() => navigate(`/all-users/${user.id}`)}
                                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm hover:bg-gray-50"
                                                >
                                                    <Eye size={16} />
                                                    View User
                                                </button>

                                                <button
                                                    onClick={() => { setEditingRole(user); setRoleForm({ role: user.systemRole, organizationId: String(user.organizationId || "") }); setOpenMenu(null); }}
                                                    className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50"
                                                >
                                                    Change Role
                                                </button>

                                                <button
                                                    onClick={() => toggleStatus(user.id)}
                                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                                >
                                                    {user.status === "Active" ? (
                                                        <Ban size={16} />
                                                    ) : (
                                                        <CheckCircle2 size={16} />
                                                    )}
                                                    {user.status === "Active"
                                                        ? "Suspend User"
                                                        : "Activate User"}
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {currentUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center py-12 text-gray-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5 border-t border-gray-200">
                    <p className="text-sm text-gray-500">
                        Showing{" "}
                        {filteredUsers.length === 0 ? 0 : startIndex + 1}
                        {" - "}
                        {Math.min(
                            startIndex + itemsPerPage,
                            filteredUsers.length
                        )}{" "}
                        of {filteredUsers.length} users
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span className="px-4 py-2 text-sm font-medium">
                            {currentPage} / {Math.max(totalPages, 1)}
                        </span>

                        <button
                            disabled={
                                currentPage >= totalPages || totalPages === 0
                            }
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
            {editingRole && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setEditingRole(null)}>
                <form onSubmit={saveRole} onClick={(event) => event.stopPropagation()} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
                    <div><h2 className="text-lg font-bold">Change user role</h2><p className="mt-1 text-sm text-gray-500">{editingRole.name} · {editingRole.email}</p></div>
                    <label className="block text-sm font-medium">Role<select className="mt-1 w-full rounded-lg border p-3" value={roleForm.role} onChange={(event) => setRoleForm((current) => ({ ...current, role: event.target.value }))}><option value="SUPER_ADMIN">Super Admin</option><option value="ADMIN">Organization Admin</option><option value="APPROVER">Approver</option><option value="MEMBER">Member</option></select></label>
                    {roleForm.role !== "SUPER_ADMIN" && <label className="block text-sm font-medium">Organization<select required className="mt-1 w-full rounded-lg border p-3" value={roleForm.organizationId} onChange={(event) => setRoleForm((current) => ({ ...current, organizationId: event.target.value }))}><option value="">Select organization</option>{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select></label>}
                    <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditingRole(null)} className="rounded-lg border px-4 py-2">Cancel</button><button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Save role</button></div>
                </form>
            </div>}
        </div>
    );
};

export default AllUsers;
