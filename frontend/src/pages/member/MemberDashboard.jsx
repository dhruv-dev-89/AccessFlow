import React from "react";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  ArrowRight,
  Database,
  FileText,
  Plus,
  Activity,
  CalendarDays,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";

const stats = [
  {
    title: "Active Access",
    value: "08",
    subtitle: "Currently assigned",
    icon: ShieldCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Pending Requests",
    value: "03",
    subtitle: "Awaiting approval",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Approved Requests",
    value: "12",
    subtitle: "Successfully approved",
    icon: CheckCircle2,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Rejected Requests",
    value: "02",
    subtitle: "Requests declined",
    icon: XCircle,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
];

const recentRequests = [
  {
    id: "REQ-2026-1092",
    resource: "Production Database",
    access: "Read Only",
    date: "Dec 05, 2026",
    status: "Pending",
  },
  {
    id: "REQ-2026-1078",
    resource: "Analytics Dashboard",
    access: "Read & Write",
    date: "Dec 04, 2026",
    status: "Approved",
  },
  {
    id: "REQ-2026-1065",
    resource: "HR Management Portal",
    access: "Full Access",
    date: "Dec 02, 2026",
    status: "Rejected",
  },
];

const activeResources = [
  {
    name: "Git Repository",
    category: "Development",
    access: "Read & Write",
    expiry: "Jan 15, 2027",
    icon: Database,
  },
  {
    name: "Analytics Dashboard",
    category: "Analytics",
    access: "Read Only",
    expiry: "Feb 10, 2027",
    icon: Activity,
  },
  {
    name: "Project Management",
    category: "Productivity",
    access: "Full Access",
    expiry: "Mar 20, 2027",
    icon: FileText,
  },
];

export default function MemberDashboard() {
  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm text-slate-500">
              Overview / Dashboard
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, Dhruv 👋
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's an overview of your access and requests.
            </p>
          </div>

          <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            <Plus size={17} />
            Request Access
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2539c9] to-[#5141d8] p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <ShieldCheck size={14} />
              Secure Access Management
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Manage your access,
              <br />
              all in one place.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-blue-100">
              Explore available resources, request permissions and keep
              track of your access status from your personal dashboard.
            </p>

            <button className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
              Explore Resources
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-32 right-32 h-64 w-64 rounded-full border-[30px] border-white/10" />

          <div className="absolute right-16 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="flex h-32 w-32 items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md">
              <LockKeyhole size={58} strokeWidth={1.3} />
            </div>
          </div>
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
                      {stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Recent Requests */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">

            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Requests
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Track your latest access requests.
                </p>
              </div>

              <button className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
                View All
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recentRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col justify-between gap-3 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileText size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">
                        {request.resource}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {request.id} · {request.access}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-xs text-slate-400">
                      {request.date}
                    </span>

                    <StatusBadge status={request.status} />
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 p-4 text-center">
              <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                View Request History
                <ArrowRight size={13} className="ml-1 inline" />
              </button>
            </div>
          </div>

          {/* Active Resources */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  My Active Access
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Resources available to you.
                </p>
              </div>

              <ShieldCheck size={20} className="text-emerald-600" />
            </div>

            <div className="divide-y divide-slate-100">
              {activeResources.map((resource) => {
                const Icon = resource.icon;

                return (
                  <div key={resource.name} className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-slate-800">
                          {resource.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {resource.category}
                        </p>
                      </div>

                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-emerald-500"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {resource.access}
                      </span>

                      <span className="text-xs text-slate-400">
                        Until {resource.expiry}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 p-4 text-center">
              <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                View All Access
                <ArrowRight size={13} className="ml-1 inline" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Common tasks to help you get started.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

              <QuickAction
                icon={Search}
                title="Browse Resources"
                description="Explore available resources"
              />

              <QuickAction
                icon={Plus}
                title="Request Access"
                description="Request new permissions"
              />

              <QuickAction
                icon={ShieldCheck}
                title="My Access"
                description="Manage your permissions"
              />

              <QuickAction
                icon={FileText}
                title="My Requests"
                description="Track submitted requests"
              />

            </div>
          </div>

          {/* Account Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Account Information
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Your organization account details.
            </p>

            <div className="mt-5 space-y-4">

              <InfoRow label="Full Name" value="Dhruv Sharma" />
              <InfoRow label="Email Address" value="dhruv@company.com" />
              <InfoRow label="Department" value="Engineering" />
              <InfoRow label="Role" value="Member" />
              <InfoRow label="Organization" value="Access Flow Technologies" />

            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={15} />
              Your account is active and verified.
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-rose-50 text-rose-700",
  };

  const icons = {
    Pending: Clock,
    Approved: CheckCircle2,
    Rejected: XCircle,
  };

  const Icon = icons[status];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function QuickAction({ icon: Icon, title, description }) {
  return (
    <button className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-blue-200 hover:bg-blue-50/50">
      <div className="rounded-lg bg-slate-100 p-2.5 text-slate-600 transition group-hover:bg-blue-100 group-hover:text-blue-600">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-slate-800">
          {title}
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          {description}
        </p>
      </div>

      <ChevronRight
        size={16}
        className="text-slate-300 transition group-hover:text-blue-600"
      />
    </button>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
      <span className="text-xs text-slate-400">{label}</span>

      <span className="text-right text-sm font-medium text-slate-700">
        {value}
      </span>
    </div>
  );
}