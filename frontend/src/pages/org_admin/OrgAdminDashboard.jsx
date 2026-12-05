import { useState } from "react";
import {
  Users,
  ShieldCheck,
  Clock3,
  AppWindow,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Activity,
  FileText,
  Settings,
  ChevronDown,
  CalendarDays,
  Search,
  Bell,
  ExternalLink,
  KeyRound,
  UserPlus,
} from "lucide-react";

// Dashboard statistics
const stats = [
  {
    title: "Total Members",
    value: "248",
    change: "+12.5%",
    description: "Compared to last month",
    icon: Users,
    positive: true,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Active Resources",
    value: "36",
    change: "+8.2%",
    description: "Across your organization",
    icon: AppWindow,
    positive: true,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    title: "Pending Requests",
    value: "18",
    change: "-4.3%",
    description: "Awaiting approval",
    icon: Clock3,
    positive: true,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    title: "Active Grants",
    value: "142",
    change: "+16.8%",
    description: "Currently assigned access",
    icon: ShieldCheck,
    positive: true,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
];

// Recent activities
const activities = [
  {
    name: "Sarah Johnson",
    action: "requested access to",
    target: "AWS Production",
    time: "10 minutes ago",
    type: "request",
    initials: "SJ",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Michael Chen",
    action: "was granted access to",
    target: "GitHub Repository",
    time: "32 minutes ago",
    type: "approved",
    initials: "MC",
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Emily Davis",
    action: "had access revoked from",
    target: "Figma Workspace",
    time: "1 hour ago",
    type: "revoked",
    initials: "ED",
    color: "bg-rose-100 text-rose-700",
  },
  {
    name: "James Wilson",
    action: "joined the organization",
    target: "",
    time: "2 hours ago",
    type: "member",
    initials: "JW",
    color: "bg-emerald-100 text-emerald-700",
  },
];

// Pending requests
const pendingRequests = [
  {
    name: "Olivia Martinez",
    email: "olivia@company.com",
    resource: "AWS Production",
    role: "Developer",
    duration: "7 days",
    initials: "OM",
    color: "bg-pink-100 text-pink-700",
  },
  {
    name: "Daniel Brown",
    email: "daniel@company.com",
    resource: "GitHub Repository",
    role: "Contributor",
    duration: "30 days",
    initials: "DB",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Sophia Taylor",
    email: "sophia@company.com",
    resource: "Figma Workspace",
    role: "Editor",
    duration: "14 days",
    initials: "ST",
    color: "bg-violet-100 text-violet-700",
  },
];

// Weekly chart data
const chartData = [
  { day: "Mon", requests: 35, approved: 24 },
  { day: "Tue", requests: 48, approved: 32 },
  { day: "Wed", requests: 30, approved: 20 },
  { day: "Thu", requests: 65, approved: 45 },
  { day: "Fri", requests: 52, approved: 36 },
  { day: "Sat", requests: 40, approved: 28 },
  { day: "Sun", requests: 75, approved: 55 },
];

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg}`}
        >
          <Icon size={21} className={item.iconColor} />
        </div>

        <button className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {item.title}
        </p>

        <div className="mt-2 flex items-end justify-between gap-2">
          <h3 className="text-3xl font-bold tracking-tight text-slate-900">
            {item.value}
          </h3>

          <span
            className={`mb-1 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
              item.positive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-rose-50 text-rose-600"
            }`}
          >
            {item.positive ? (
              <ArrowUpRight size={13} />
            ) : (
              <ArrowDownRight size={13} />
            )}
            {item.change}
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {item.description}
        </p>
      </div>
    </div>
  );
}

function ActivityItem({ item }) {
  const activityIcons = {
    request: <Clock3 size={14} />,
    approved: <CheckCircle2 size={14} />,
    revoked: <XCircle size={14} />,
    member: <UserPlus size={14} />,
  };

  const activityColors = {
    request: "bg-amber-50 text-amber-600",
    approved: "bg-emerald-50 text-emerald-600",
    revoked: "bg-rose-50 text-rose-600",
    member: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="flex items-start gap-3 py-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.color}`}
      >
        {item.initials}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-6 text-slate-600">
          <span className="font-semibold text-slate-900">
            {item.name}
          </span>{" "}
          {item.action}{" "}
          {item.target && (
            <span className="font-semibold text-slate-800">
              {item.target}
            </span>
          )}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {item.time}
        </p>
      </div>

      <div
        className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${activityColors[item.type]}`}
      >
        {activityIcons[item.type]}
      </div>
    </div>
  );
}

function DashboardChart() {
  const [period, setPeriod] = useState("This week");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Access Activity
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Overview of access requests and approvals
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 outline-none focus:border-blue-500"
        >
          <option>This week</option>
          <option>This month</option>
          <option>This year</option>
        </select>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
          <span className="text-xs text-slate-500">Requests</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-200" />
          <span className="text-xs text-slate-500">Approved</span>
        </div>
      </div>

      <div className="mt-7 flex h-52 items-end justify-between gap-3 border-b border-slate-100 pb-2">
        {chartData.map((data) => (
          <div
            key={data.day}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <div className="flex h-full w-full items-end justify-center gap-1">
              <div
                title={`Requests: ${data.requests}`}
                style={{ height: `${data.requests}%` }}
                className="w-3 rounded-t-md bg-blue-600 transition-all duration-300 hover:bg-blue-700 sm:w-5"
              />

              <div
                title={`Approved: ${data.approved}`}
                style={{ height: `${data.approved}%` }}
                className="w-3 rounded-t-md bg-indigo-200 transition-all duration-300 hover:bg-indigo-300 sm:w-5"
              />
            </div>

            <span className="text-xs text-slate-400">
              {data.day}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">
            Total requests
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            345
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">
            Approval rate
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-600">
            78.4%
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">
            Avg. response
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            2.4 hrs
          </p>
        </div>
      </div>
    </div>
  );
}

function PendingRequests() {
  const [requests, setRequests] = useState(pendingRequests);

  const handleAction = (index) => {
    setRequests((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h3 className="font-bold text-slate-900">
            Pending Requests
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Requests waiting for your attention
          </p>
        </div>

        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
          {requests.length} pending
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {requests.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2
              size={32}
              className="mx-auto text-emerald-500"
            />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              All caught up!
            </p>
            <p className="mt-1 text-xs text-slate-400">
              No pending requests left.
            </p>
          </div>
        ) : (
          requests.map((request, index) => (
            <div key={request.email} className="p-5">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${request.color}`}
                >
                  {request.initials}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {request.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {request.email}
                      </p>
                    </div>

                    <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-600">
                      Pending
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    <p className="text-xs text-slate-500">
                      Resource:{" "}
                      <span className="font-semibold text-slate-700">
                        {request.resource}
                      </span>
                    </p>

                    <p className="text-xs text-slate-500">
                      Role: {request.role} · Duration: {request.duration}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleAction(index)}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <CheckCircle2 size={14} />
                      Approve
                    </button>

                    <button
                      onClick={() => handleAction(index)}
                      className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-100 p-4">
        <button className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-700">
          View all requests
          <ArrowUpRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default function OrgAdminDashboard() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Organization</span>
            <span>/</span>
            <span className="text-blue-600">Dashboard</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening in your organization today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50">
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          <button className="flex items-center gap-2 rounded-xl bg-[#172554] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900">
            <Plus size={17} />
            <span>Quick Action</span>
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      {showWelcome && (
        <div className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#172554] via-[#1e3a8a] to-[#2563eb] p-6 text-white sm:p-7">
          <div className="relative z-10 max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
              <Activity size={13} />
              Organization overview
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Welcome back, Admin!
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-blue-100">
              Your organization is looking good. You have 18 access
              requests waiting for review. Let's keep things moving.
            </p>

            <button className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-blue-900 transition hover:bg-blue-50">
              Review requests
              <ArrowUpRight size={16} />
            </button>
          </div>

          <button
            onClick={() => setShowWelcome(false)}
            className="absolute right-4 top-4 rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <XCircle size={19} />
          </button>

          <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full border-[35px] border-white/5" />
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </div>

      {/* Chart + Activity */}
      <div className="mb-7 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardChart />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Recent Activity
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Latest organization activities
              </p>
            </div>

            <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {activities.map((item, index) => (
              <ActivityItem key={index} item={item} />
            ))}
          </div>

          <button className="mt-2 flex w-full items-center justify-center gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-blue-600 hover:text-blue-700">
            View activity logs
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Pending Requests */}
        <div className="xl:col-span-2">
          <PendingRequests />
        </div>

        {/* Organization Health */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Organization Health
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Current access overview
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck size={19} />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-[9px] border-emerald-100">
              <div className="absolute inset-[-9px] rounded-full border-[9px] border-emerald-500 border-r-transparent border-b-transparent rotate-45" />

              <div className="text-center">
                <p className="text-xl font-bold text-slate-900">
                  92%
                </p>
                <p className="text-[9px] text-slate-400">
                  Healthy
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Looking good!
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Your organization's access management is in good shape.
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Active Access
                </span>
                <span className="text-xs font-bold text-slate-900">
                  142
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[78%] rounded-full bg-emerald-500" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Pending Requests
                </span>
                <span className="text-xs font-bold text-slate-900">
                  18
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[35%] rounded-full bg-amber-400" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Expiring Soon
                </span>
                <span className="text-xs font-bold text-slate-900">
                  7
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[18%] rounded-full bg-rose-400" />
              </div>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <p className="text-xs font-bold text-blue-900">
                  Security reminder
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-700">
                  7 access grants are expiring soon. Review them to
                  maintain secure access.
                </p>
              </div>
            </div>
          </div>

          <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            View access grants
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-400">
          © 2026 AccessFlow. All rights reserved.
        </p>

        <p className="text-xs text-slate-400">
          Organization Admin Panel
        </p>
      </div>
    </div>
  );
}