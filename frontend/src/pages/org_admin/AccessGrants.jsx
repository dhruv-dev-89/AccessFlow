import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  User,
  Mail,
  Building2,
  CalendarDays,
  KeyRound,
  Ban,
  ChevronDown,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

const initialGrants = [
  {
    id: "GR-2026-1001",
    user: "Rahul Sharma",
    email: "rahul@technova.com",
    department: "Engineering",
    resource: "GitHub Enterprise",
    accessLevel: "Developer",
    grantedOn: "01 Dec 2026",
    expiresOn: "01 Mar 2027",
    status: "Active",
    grantedBy: "Amit Sharma",
    requestId: "REQ-2026-1052",
  },
  {
    id: "GR-2026-1002",
    user: "Priya Singh",
    email: "priya@technova.com",
    department: "Human Resources",
    resource: "HR Management Portal",
    accessLevel: "Editor",
    grantedOn: "15 Nov 2026",
    expiresOn: "15 Feb 2027",
    status: "Active",
    grantedBy: "Sneha Gupta",
    requestId: "REQ-2026-1051",
  },
  {
    id: "GR-2026-1003",
    user: "Aman Verma",
    email: "aman@technova.com",
    department: "Finance",
    resource: "Financial Dashboard",
    accessLevel: "Viewer",
    grantedOn: "01 Sep 2026",
    expiresOn: "01 Dec 2026",
    status: "Expired",
    grantedBy: "Rahul Verma",
    requestId: "REQ-2026-1040",
  },
  {
    id: "GR-2026-1004",
    user: "Karan Mehta",
    email: "karan@technova.com",
    department: "Engineering",
    resource: "AWS Console",
    accessLevel: "Admin",
    grantedOn: "20 Oct 2026",
    expiresOn: "20 Jan 2027",
    status: "Revoked",
    grantedBy: "Amit Sharma",
    requestId: "REQ-2026-1035",
  },
  {
    id: "GR-2026-1005",
    user: "Anjali Verma",
    email: "anjali@technova.com",
    department: "Finance",
    resource: "Google Workspace",
    accessLevel: "Editor",
    grantedOn: "25 Nov 2026",
    expiresOn: "25 Feb 2027",
    status: "Active",
    grantedBy: "Rahul Verma",
    requestId: "REQ-2026-1047",
  },
  {
    id: "GR-2026-1006",
    user: "Vikas Kumar",
    email: "vikas@technova.com",
    department: "Marketing",
    resource: "Analytics Dashboard",
    accessLevel: "Viewer",
    grantedOn: "10 Aug 2026",
    expiresOn: "10 Nov 2026",
    status: "Expired",
    grantedBy: "Sneha Gupta",
    requestId: "REQ-2026-1022",
  },
  {
    id: "GR-2026-1007",
    user: "Sneha Gupta",
    email: "sneha@technova.com",
    department: "Operations",
    resource: "Jira Workspace",
    accessLevel: "Developer",
    grantedOn: "02 Dec 2026",
    expiresOn: "02 Mar 2027",
    status: "Active",
    grantedBy: "Amit Sharma",
    requestId: "REQ-2026-1048",
  },
];

const departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Operations",
  "Marketing",
];

export default function AccessGrants() {
  const [grants, setGrants] = useState(initialGrants);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [apiError, setApiError] = useState("");

  const loadGrantData = async () => {
    try {
      const [{ accessgrant }, { accessRequests }] = await Promise.all([apiRequest("/access-grants"), apiRequest("/getAllRequests")]);
      const live = accessgrant.map((item) => ({
        id: `API-${item.id}`, apiGrantId: item.id, user: item.user.name, email: item.user.email,
        department: "Organization member", resource: item.resource.name, accessLevel: item.resource.provider === "GITHUB" ? "Read (pull)" : "Granted",
        grantedOn: new Date(item.grantedAt).toLocaleDateString(), expiresOn: new Date(item.expiresAt).toLocaleDateString(),
        status: item.revokedAt ? "Revoked" : new Date(item.expiresAt) <= new Date() ? "Expired" : "Active",
        grantedBy: "AccessFlow admin", requestId: `REQ-${item.accessRequestId}`,
      }));
      setGrants([...live, ...initialGrants]);
      setApprovedRequests(accessRequests.filter((item) => item.status === "APPROVED" && !item.accessGrant).map((item) => ({ id: item.id, user: item.requestedBy.name, resource: item.resource.name, provider: item.resource.provider })));
    } catch (error) { setApiError(error.message); }
  };
  useEffect(() => { loadGrantData(); }, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [selectedGrant, setSelectedGrant] = useState(null);
  const [revokeGrant, setRevokeGrant] = useState(null);

  // Statistics
  const totalGrants = grants.length;

  const activeGrants = grants.filter(
    (grant) => grant.status === "Active"
  ).length;

  const expiredGrants = grants.filter(
    (grant) => grant.status === "Expired"
  ).length;

  const revokedGrants = grants.filter(
    (grant) => grant.status === "Revoked"
  ).length;

  // Search and Filters
  const filteredGrants = useMemo(() => {
    return grants.filter((grant) => {
      const query = search.toLowerCase();

      const matchesSearch =
        grant.id.toLowerCase().includes(query) ||
        grant.user.toLowerCase().includes(query) ||
        grant.email.toLowerCase().includes(query) ||
        grant.resource.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        grant.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        grant.department === departmentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment
      );
    });
  }, [grants, search, statusFilter, departmentFilter]);

  // Revoke Grant
  const handleRevoke = async () => {
    if (!revokeGrant) return;

    if (revokeGrant.apiGrantId) {
      try { await apiRequest(`/access-grants/${revokeGrant.apiGrantId}/revoke`, { method: "PATCH" }); await loadGrantData(); }
      catch (error) { setApiError(error.message); return; }
    }

    setGrants((prev) =>
      prev.map((grant) =>
        grant.id === revokeGrant.id
          ? { ...grant, status: "Revoked" }
          : grant
      )
    );

    setSelectedGrant(null);
    setRevokeGrant(null);
  };

  const createGrant = async (request) => {
    const githubGrant = request.provider === "GITHUB";
    const prompt = githubGrant
      ? `Grant ${request.user} GitHub read access to ${request.resource} for 30 days? GitHub will send an invitation if required.`
      : `Create a 30-day AccessFlow grant for ${request.user} to ${request.resource}?`;
    if (!window.confirm(prompt)) return;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    setApiError("");
    try {
      await apiRequest("/access-grants", { method: "POST", body: JSON.stringify({ accessRequestId: request.id, expiresAt }) });
      await loadGrantData();
    } catch (error) { setApiError(error.message); }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700",
    Expired: "bg-orange-50 text-orange-700",
    Revoked: "bg-red-50 text-red-700",
  };

  const statCards = [
    {
      label: "Total Grants",
      value: totalGrants,
      icon: ShieldCheck,
      color: "blue",
    },
    {
      label: "Active Grants",
      value: activeGrants,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Expired Grants",
      value: expiredGrants,
      icon: Clock,
      color: "orange",
    },
    {
      label: "Revoked Grants",
      value: revokedGrants,
      icon: XCircle,
      color: "red",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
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
              Access Grants
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Access Grants
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage resource permissions granted to your members.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <ShieldCheck size={18} className="text-emerald-600" />
          <span className="text-sm font-semibold text-emerald-700">
            {activeGrants} active permissions
          </span>
        </div>
      </div>

      {apiError && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live grant data: {apiError}</p>}
      {approvedRequests.length > 0 && <section className="mb-7 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Approved requests ready for grants</h2>
        <p className="mt-1 text-sm text-slate-500">GitHub repository grants provide read access for 30 days.</p>
        <div className="mt-4 divide-y divide-slate-100">
          {approvedRequests.map((request) => <div key={request.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-700"><strong>{request.user}</strong> · {request.resource} · {request.provider}</p>
            <button onClick={() => createGrant(request)} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Create grant · 30 days</button>
          </div>)}
        </div>
      </section>}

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

      {/* Grants Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Access Grants
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review permissions assigned to organization members.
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
                placeholder="Search by user, resource or grant ID..."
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
                className={`${inputClass} appearance-none pr-9 lg:w-40`}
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
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Member</th>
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
                  {/* Member */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {grant.user.charAt(0)}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {grant.user}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {grant.department}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Resource */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {grant.resource}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {grant.id}
                    </p>
                  </td>

                  {/* Access Level */}
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      <KeyRound size={13} />
                      {grant.accessLevel}
                    </span>
                  </td>

                  {/* Granted On */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {grant.grantedOn}
                    </span>
                  </td>

                  {/* Expiry */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {grant.expiresOn}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[grant.status]}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {grant.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedGrant(grant)}
                        title="View details"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={17} />
                      </button>

                      {grant.status === "Active" && (
                        <button
                          onClick={() => setRevokeGrant(grant)}
                          title="Revoke access"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Ban size={17} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredGrants.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <ShieldCheck
                      size={36}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      No access grants found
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
              {filteredGrants.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {grants.length}
            </span>{" "}
            grants
          </p>

          <p className="text-xs text-slate-400">
            Organization Access Management
          </p>
        </div>
      </div>

      {/* Grant Details Modal */}
      {selectedGrant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Grant Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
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

              {/* Member */}
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
                  {selectedGrant.user.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selectedGrant.user}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {selectedGrant.email}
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
                    {selectedGrant.department}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <ShieldCheck size={16} />
                    Resource
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedGrant.resource}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <KeyRound size={16} />
                    Access Level
                  </span>

                  <span className="font-semibold text-blue-600">
                    {selectedGrant.accessLevel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <CalendarDays size={16} />
                    Granted On
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedGrant.grantedOn}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Clock size={16} />
                    Expires On
                  </span>

                  <span className="font-medium text-slate-800">
                    {selectedGrant.expiresOn}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Granted By</span>

                  <span className="font-medium text-slate-800">
                    {selectedGrant.grantedBy}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Request ID</span>

                  <span className="font-medium text-blue-600">
                    {selectedGrant.requestId}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Status</span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedGrant.status]}`}
                  >
                    {selectedGrant.status}
                  </span>
                </div>
              </div>

              {selectedGrant.status === "Active" && (
                <button
                  onClick={() => setRevokeGrant(selectedGrant)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Ban size={17} />
                  Revoke Access
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Revoke Confirmation Modal */}
      {revokeGrant && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Ban size={24} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Revoke this access?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to revoke{" "}
              <span className="font-semibold text-slate-700">
                {revokeGrant.resource}
              </span>{" "}
              access for{" "}
              <span className="font-semibold text-slate-700">
                {revokeGrant.user}
              </span>
              ?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setRevokeGrant(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleRevoke}
                className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirm Revoke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
