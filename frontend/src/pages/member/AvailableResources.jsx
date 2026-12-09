import React, { useEffect, useMemo, useState } from "react";
import GitHubIdentityForm from "@/components/GitHubIdentityForm";
import { apiRequest } from "@/lib/api";
import {
  Search,
  Database,
  ShieldCheck,
  LockKeyhole,
  Eye,
  X,
  Clock,
  Building2,
  CheckCircle2,
  Plus,
  Filter,
  ChevronDown,
  FileText,
  Code2,
  BarChart3,
  Users,
  Globe,
} from "lucide-react";

const categories = [
  "All Categories",
  "Database",
  "Analytics",
  "Development",
  "HR",
  "Finance",
];

const colorStyles = {
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
  orange: "bg-orange-50 text-orange-600",
  pink: "bg-pink-50 text-pink-600",
  emerald: "bg-emerald-50 text-emerald-600",
  cyan: "bg-cyan-50 text-cyan-600",
};

export default function AvailableResources() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [selectedResource, setSelectedResource] = useState(null);
  const [accessLevel, setAccessLevel] = useState("");
  const [duration, setDuration] = useState("30 Days");
  const [reason, setReason] = useState("");
  const [submittedRequests, setSubmittedRequests] = useState([]);
  const [resourceAccess, setResourceAccess] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [githubLogin, setGithubLogin] = useState(null);
  const [editGithubLogin, setEditGithubLogin] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest("/available-resources"),
      apiRequest("/getAllRequestsMadeByUser"),
      apiRequest("/my/access-grants"),
    ]).then(([{ resources: items }, { requestsMadeByUser }, { accessGrants }]) => {
      const mappedResources = items.map((item) => ({
        ...item,
        category: item.provider === "GITHUB" ? "Development" : "Application",
        department: item.provider === "GITHUB" ? "GitHub" : "Organization",
        access: item.provider === "GITHUB" ? ["Read Only"] : ["Request access"],
        owner: item.provider === "GITHUB" ? item.metadata?.fullName?.split("/")[0] || "GitHub" : "Organization",
        icon: item.provider === "GITHUB" ? Code2 : Database,
        color: item.provider === "GITHUB" ? "orange" : "blue",
        availability: "Available",
      }));
      const states = {};
      const now = Date.now();
      accessGrants.forEach((grant) => {
        if (!grant.revokedAt && new Date(grant.expiresAt).getTime() > now) {
          states[String(grant.resource.id)] = { status: "accessed", expiresAt: grant.expiresAt };
        }
      });
      requestsMadeByUser.forEach((request) => {
        const key = String(request.resource.id);
        if (request.status === "PENDING" && states[key]?.status !== "accessed") {
          states[key] = { status: "pending" };
        }
      });
      setResources(mappedResources);
      setResourceAccess(states);
      setSubmittedRequests(requestsMadeByUser);
    }).catch((error) => setRequestError(error.message));
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesSearch =
        resource.name.toLowerCase().includes(search.toLowerCase()) ||
        (resource.description || "").toLowerCase().includes(search.toLowerCase()) ||
        resource.department.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" ||
        resource.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category, resources]);

  const openRequest = (resource) => {
    setSelectedResource(resource);
    setAccessLevel("");
    setReason("");
    setRequestError("");
    setEditGithubLogin(false);
  };

  const handleRequest = async () => {
    if ((selectedResource.provider !== "GITHUB" && !accessLevel) || !reason.trim()) return;
    const currentAccess = resourceAccess[String(selectedResource.id)];
    if (currentAccess) return;
    if (selectedResource.provider === "GITHUB" && !githubLogin?.trim()) {
      setRequestError("Save your GitHub username before submitting this repository request.");
      return;
    }

    setRequestError("");
    try {
      await apiRequest("/access-requests", { method: "POST", body: JSON.stringify({ resourceId: selectedResource.id, reason: reason.trim() }) });
    } catch (error) {
      setRequestError(error.message);
      return;
    }

    const newRequest = {
      id: `REQ-${Date.now()}`,
      resource: selectedResource.name,
      access: accessLevel,
      duration,
      reason,
      status: "Pending",
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
    };

    setSubmittedRequests((previous) => [newRequest, ...previous]);
    setResourceAccess((previous) => ({ ...previous, [String(selectedResource.id)]: { status: "pending" } }));

    setSelectedResource(null);
    setAccessLevel("");
    setDuration("30 Days");
    setReason("");
    setShowSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* Header */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Resources / Available Resources
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Available Resources
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Discover organizational resources and request the access you need.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700">
              <ShieldCheck size={17} />
              Secure Resource Access
            </div>
          </div>
        </div>

        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2539c9] to-[#5141d8] p-6 text-white sm:p-7">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <LockKeyhole size={14} />
              Resource Discovery
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Find the resources you need.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
              Explore available organizational tools, databases and platforms.
              Submit an access request and let your approver review it.
            </p>
          </div>

          <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-32 right-40 h-64 w-64 rounded-full border-[30px] border-white/10" />
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Total Resources"
            value={resources.length}
            icon={Database}
            color="text-blue-600"
            bg="bg-blue-50"
          />

          <SummaryCard
            title="Available Categories"
            value={categories.length - 1}
            icon={Building2}
            color="text-purple-600"
            bg="bg-purple-50"
          />

          <SummaryCard
            title="Requests Submitted"
            value={submittedRequests.length}
            icon={Clock}
            color="text-amber-600"
            bg="bg-amber-50"
          />
        </div>

        {/* Resource Listing */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                Explore Resources
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Browse resources available in your organization.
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
                  placeholder="Search resources..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-600 outline-none focus:border-blue-400 sm:w-48"
                >
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Resource Cards */}
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredResources.map((resource) => {
              const Icon = resource.icon;
              const requestState = resourceAccess[String(resource.id)];
              const isAccessed = requestState?.status === "accessed";
              const isPending = requestState?.status === "pending";

              return (
                <div
                  key={resource.id}
                  className="group flex flex-col rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className={`rounded-xl p-3 ${colorStyles[resource.color]}`}>
                      <Icon size={22} />
                    </div>

                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${isAccessed ? "bg-emerald-50 text-emerald-700" : isPending ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                      {isAccessed ? <CheckCircle2 size={13} /> : isPending ? <Clock size={13} /> : <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />}
                      {isAccessed ? "Accessed" : isPending ? "Request pending" : "Available"}
                    </span>
                  </div>

                  <div className="mt-5 flex-1">
                    <h3 className="text-base font-bold text-slate-800">
                      {resource.name}
                    </h3>

                    <p className="mt-2 min-h-[60px] text-sm leading-relaxed text-slate-500">
                      {resource.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {resource.category}
                      </span>

                      <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-600">
                        {resource.department}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        Resource Owner
                      </span>

                      <span className="text-xs font-semibold text-slate-600">
                        {resource.owner}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openRequest(resource)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={16} />
                        Details
                      </button>

                      <button
                        type="button"
                        disabled={isAccessed || isPending}
                        onClick={() => openRequest(resource)}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed ${isAccessed ? "bg-emerald-50 text-emerald-700" : isPending ? "bg-amber-50 text-amber-700" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                      >
                        {isAccessed ? <CheckCircle2 size={16} /> : isPending ? <Clock size={16} /> : <Plus size={16} />}
                        {isAccessed ? "Accessed" : isPending ? "Pending" : "Request"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredResources.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16">
              <Search size={28} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-slate-800">
                No resources found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try a different search term or category.
              </p>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredResources.length}
              </span>{" "}
              of {resources.length} resources
            </p>
          </div>
        </div>
      </div>

      {/* Resource Request Modal */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Request Resource Access
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Submit your access requirements for review.
                </p>
              </div>

              <button
                onClick={() => setSelectedResource(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Selected Resource */}
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <div
                  className={`rounded-xl p-3 ${colorStyles[selectedResource.color]}`}
                >
                  <selectedResource.icon size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800">
                    {selectedResource.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedResource.category} · {selectedResource.department}
                  </p>
                </div>
              </div>

              {/* Access Level */}
              {selectedResource.provider === "GITHUB" ? <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">Requested GitHub permission: <strong>Read access (pull)</strong></div> : <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Requested Access Level
                </label>

                <select
                  value={accessLevel}
                  onChange={(e) => setAccessLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option value="">Select access level</option>

                  {selectedResource.access.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>}

              {resourceAccess[String(selectedResource.id)]?.status === "accessed" && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">You already have active access to this resource.</div>}
              {resourceAccess[String(selectedResource.id)]?.status === "pending" && <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">Your request for this resource is already waiting for approval.</div>}

              {selectedResource.provider === "GITHUB" && (githubLogin && !editGithubLogin ? <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                <p className="text-sm text-emerald-800">Request will use GitHub account <strong>@{githubLogin}</strong>.</p>
                <button type="button" onClick={() => setEditGithubLogin(true)} className="shrink-0 text-sm font-semibold text-emerald-800 underline">Change</button>
              </div> : <div>
                <p className="mb-2 text-sm font-medium text-slate-700">A GitHub username is required to grant repository access.</p>
                <GitHubIdentityForm onLoad={setGithubLogin} onSaved={(login) => { setGithubLogin(login); setEditGithubLogin(false); }} />
              </div>)}

              {/* Duration */}
              {selectedResource.provider !== "GITHUB" && <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Access Duration
                </label>

                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option>7 Days</option>
                  <option>15 Days</option>
                  <option>30 Days</option>
                  <option>60 Days</option>
                  <option>90 Days</option>
                </select>
              </div>}

              {/* Reason */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reason for Request
                </label>

                <textarea
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you need access to this resource..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {reason.length} characters
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-blue-600" />

                <p className="text-xs leading-relaxed text-blue-700">
                  Your request will be sent to the assigned approver.
                  Access will only be granted after approval.
                </p>
              </div>
              {requestError && <p role="alert" className="text-sm text-red-600">{requestError}</p>}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                onClick={() => setSelectedResource(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                disabled={Boolean(resourceAccess[String(selectedResource.id)]) || (selectedResource.provider !== "GITHUB" && !accessLevel) || (selectedResource.provider === "GITHUB" && !githubLogin?.trim()) || !reason.trim()}
                onClick={handleRequest}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resourceAccess[String(selectedResource.id)]?.status === "accessed" ? <CheckCircle2 size={16} /> : resourceAccess[String(selectedResource.id)]?.status === "pending" ? <Clock size={16} /> : <Plus size={16} />}
                {resourceAccess[String(selectedResource.id)]?.status === "accessed" ? "Accessed" : resourceAccess[String(selectedResource.id)]?.status === "pending" ? "Request Pending" : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed bottom-6 right-6 z-[70] flex max-w-sm items-start gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xl">
          <CheckCircle2 size={22} className="shrink-0 text-emerald-500" />

          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-800">
              Request submitted!
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Your access request was submitted for approval.
            </p>
          </div>

          <button
            onClick={() => setShowSuccess(false)}
            className="text-slate-400 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
      </div>

      <div className={`rounded-xl p-3 ${bg} ${color}`}>
        <Icon size={21} />
      </div>
    </div>
  );
}
