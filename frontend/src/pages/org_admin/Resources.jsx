import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Package,
  CheckCircle2,
  XCircle,
  Layers3,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Building2,
  Tag,
  Eye,
  ChevronDown,
  Database,
  Cloud,
  Monitor,
} from "lucide-react";
import GitHubIntegrationPanel from "@/components/GitHubIntegrationPanel";

const initialResources = [
  {
    id: "RES-1001",
    name: "Production Database",
    description: "Main production database for organizational applications.",
    category: "Database",
    accessLevel: "Critical",
    owner: "Engineering",
    status: "Active",
  },
  {
    id: "RES-1002",
    name: "AWS Console",
    description: "Cloud infrastructure and deployment management.",
    category: "Cloud",
    accessLevel: "Sensitive",
    owner: "DevOps",
    status: "Active",
  },
  {
    id: "RES-1003",
    name: "GitHub Repository",
    description: "Source code repositories and development workflows.",
    category: "Development",
    accessLevel: "Standard",
    owner: "Engineering",
    status: "Active",
  },
  {
    id: "RES-1004",
    name: "HR Management Portal",
    description: "Employee records and human resource operations.",
    category: "Application",
    accessLevel: "Sensitive",
    owner: "Human Resources",
    status: "Inactive",
  },
  {
    id: "RES-1005",
    name: "Payment Dashboard",
    description: "Financial transactions and payment monitoring.",
    category: "Application",
    accessLevel: "Critical",
    owner: "Finance",
    status: "Active",
  },
  {
    id: "RES-1006",
    name: "Analytics Dashboard",
    description: "Business intelligence and reporting platform.",
    category: "Application",
    accessLevel: "Standard",
    owner: "Marketing",
    status: "Active",
  },
];

const emptyForm = {
  name: "",
  description: "",
  category: "Application",
  accessLevel: "Standard",
  owner: "Engineering",
};

const categories = [
  "Application",
  "Database",
  "Cloud",
  "Development",
];

const departments = [
  "Engineering",
  "DevOps",
  "Finance",
  "Human Resources",
  "Marketing",
  "Operations",
];

export default function Resources() {
  const [resources, setResources] = useState(initialResources);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [editingResource, setEditingResource] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const activeCount = resources.filter(
    (resource) => resource.status === "Active"
  ).length;

  const inactiveCount = resources.length - activeCount;

  const categoryCount = new Set(
    resources.map((resource) => resource.category)
  ).size;

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const query = search.toLowerCase();

      const matchesSearch =
        resource.name.toLowerCase().includes(query) ||
        resource.id.toLowerCase().includes(query) ||
        resource.category.toLowerCase().includes(query) ||
        resource.owner.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        resource.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        resource.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [resources, search, statusFilter, categoryFilter]);

  const openAddModal = () => {
    setEditingResource(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (resource) => {
    setEditingResource(resource);

    setForm({
      name: resource.name,
      description: resource.description,
      category: resource.category,
      accessLevel: resource.accessLevel,
      owner: resource.owner,
    });

    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingResource) {
      setResources((prev) =>
        prev.map((resource) =>
          resource.id === editingResource.id
            ? { ...resource, ...form }
            : resource
        )
      );
    } else {
      const newResource = {
        ...form,
        id: `RES-${Date.now()}`,
        status: "Active",
      };

      setResources((prev) => [newResource, ...prev]);
    }

    setShowModal(false);
    setEditingResource(null);
    setForm(emptyForm);
  };

  const toggleStatus = (id) => {
    setResources((prev) =>
      prev.map((resource) =>
        resource.id === id
          ? {
              ...resource,
              status:
                resource.status === "Active"
                  ? "Inactive"
                  : "Active",
            }
          : resource
      )
    );

    setSelectedResource(null);
  };

  const deleteResource = (id) => {
    setResources((prev) =>
      prev.filter((resource) => resource.id !== id)
    );

    setSelectedResource(null);
  };

  const statCards = [
    {
      label: "Total Resources",
      value: resources.length,
      icon: Package,
      color: "blue",
    },
    {
      label: "Active Resources",
      value: activeCount,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Inactive Resources",
      value: inactiveCount,
      icon: XCircle,
      color: "orange",
    },
    {
      label: "Categories",
      value: categoryCount,
      icon: Layers3,
      color: "purple",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const getCategoryIcon = (category) => {
    if (category === "Database") return Database;
    if (category === "Cloud") return Cloud;
    if (category === "Development") return Monitor;
    return Package;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">

      <GitHubIntegrationPanel />

      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Organization</span>
            <span>/</span>
            <span className="font-medium text-blue-600">
              Resources
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Resource Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's resources and access levels.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Resource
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

      {/* Resources Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Resources
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage resources available in your organization.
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
                placeholder="Search resources..."
                className={`${inputClass} pl-10 sm:w-64`}
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} appearance-none pr-9 sm:w-44`}
              >
                <option value="All">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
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
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Resource</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Access Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredResources.map((resource) => {
                const Icon = getCategoryIcon(resource.category);

                return (
                  <tr
                    key={resource.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Icon size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {resource.name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            {resource.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Building2
                          size={15}
                          className="text-slate-400"
                        />
                        {resource.owner}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {resource.category}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold ${
                          resource.accessLevel === "Critical"
                            ? "text-red-600"
                            : resource.accessLevel === "Sensitive"
                              ? "text-orange-600"
                              : "text-slate-600"
                        }`}
                      >
                        {resource.accessLevel}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          resource.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            resource.status === "Active"
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {resource.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedResource(resource)}
                          title="View details"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => openEditModal(resource)}
                          title="Edit resource"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(resource.id)}
                          title={
                            resource.status === "Active"
                              ? "Deactivate"
                              : "Activate"
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                        >
                          {resource.status === "Active" ? (
                            <XCircle size={17} />
                          ) : (
                            <CheckCircle2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredResources.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Package
                      size={34}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      No resources found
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
              {filteredResources.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {resources.length}
            </span>{" "}
            resources
          </p>

          <p className="text-xs text-slate-400">
            Organization Resources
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
                  {editingResource ? "Edit Resource" : "Add New Resource"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter resource information below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Resource Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Production Database"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe this resource..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Category
                  </label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Access Level
                  </label>

                  <select
                    value={form.accessLevel}
                    onChange={(e) =>
                      setForm({ ...form, accessLevel: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option>Standard</option>
                    <option>Sensitive</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Owning Department
                </label>

                <select
                  value={form.owner}
                  onChange={(e) =>
                    setForm({ ...form, owner: e.target.value })
                  }
                  className={inputClass}
                >
                  {departments.map((department) => (
                    <option key={department}>{department}</option>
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
                  {editingResource ? "Save Changes" : "Create Resource"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resource Details Modal */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Resource Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedResource.id}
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

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Package size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selectedResource.name}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {selectedResource.category}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                {selectedResource.description ||
                  "No description available."}
              </p>

              <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Building2 size={16} />
                    Department
                  </span>

                  <span className="font-semibold text-slate-800">
                    {selectedResource.owner}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Tag size={16} />
                    Access Level
                  </span>

                  <span className="font-semibold text-slate-800">
                    {selectedResource.accessLevel}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Status</span>

                  <span
                    className={`font-semibold ${
                      selectedResource.status === "Active"
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {selectedResource.status}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    openEditModal(selectedResource);
                    setSelectedResource(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Pencil size={16} />
                  Edit Resource
                </button>

                <button
                  onClick={() => deleteResource(selectedResource.id)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
