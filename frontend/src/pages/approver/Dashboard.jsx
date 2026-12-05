import React from "react";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Database,
  FileText,
  MoreHorizontal,
  CalendarDays,
  Activity,
  CircleUserRound,
} from "lucide-react";

const stats = [
  {
    title: "Pending Requests",
    value: "12",
    change: "4 require attention",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Approved Requests",
    value: "48",
    change: "This month",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Rejected Requests",
    value: "06",
    change: "This month",
    icon: XCircle,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    title: "Total Reviewed",
    value: "54",
    change: "This month",
    icon: ClipboardList,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
];

const pendingRequests = [
  {
    id: "REQ-2026-1089",
    name: "Rahul Mehta",
    email: "rahul@company.com",
    resource: "Production Database",
    access: "Read & Write",
    date: "Dec 05, 2026",
    priority: "High",
    initials: "RM",
  },
  {
    id: "REQ-2026-1088",
    name: "Priya Sharma",
    email: "priya@company.com",
    resource: "Analytics Dashboard",
    access: "Read Only",
    date: "Dec 05, 2026",
    priority: "Medium",
    initials: "PS",
  },
  {
    id: "REQ-2026-1087",
    name: "Aman Verma",
    email: "aman@company.com",
    resource: "HR Management Portal",
    access: "Full Access",
    date: "Dec 04, 2026",
    priority: "Low",
    initials: "AV",
  },
  {
    id: "REQ-2026-1086",
    name: "Neha Gupta",
    email: "neha@company.com",
    resource: "Customer Database",
    access: "Read Only",
    date: "Dec 04, 2026",
    priority: "Medium",
    initials: "NG",
  },
];

const activities = [
  {
    title: "Request approved",
    description: "You approved access to Analytics Dashboard.",
    time: "Today, 10:42 AM",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Request rejected",
    description: "You rejected access to Finance Portal.",
    time: "Today, 09:15 AM",
    icon: XCircle,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    title: "New request assigned",
    description: "A new request requires your approval.",
    time: "Yesterday, 04:30 PM",
    icon: ClipboardList,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
];

const priorityStyles = {
  High: "bg-rose-50 text-rose-600",
  Medium: "bg-amber-50 text-amber-600",
  Low: "bg-slate-100 text-slate-600",
};

export default function Dashboard() {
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
              Welcome back, Aarav!
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening with your approvals today.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
            <CalendarDays size={17} className="text-blue-600" />
            December 05, 2026
          </div>
        </div>

        {/* Quick Info Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow-sm">
          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-blue-100">
                <ShieldCheck size={18} />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Approver Workspace
                </span>
              </div>

              <h2 className="text-xl font-bold sm:text-2xl">
                You have 12 requests waiting for review.
              </h2>

              <p className="mt-2 max-w-xl text-sm text-blue-100">
                Review access requests assigned to you and ensure that
                the right people have access to the right resources.
              </p>
            </div>

            <button className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
              Review Requests
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full border-[35px] border-white/10" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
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
                      {stat.change}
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

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Pending Requests */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Pending Requests
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Requests that need your attention.
                </p>
              </div>

              <button className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                View all
                <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
                      {request.initials}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {request.name}
                      </h3>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {request.email}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                          <Database size={13} />
                          {request.resource}
                        </span>

                        <span className="text-slate-300">•</span>

                        <span className="text-xs text-slate-500">
                          {request.access}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {request.id} · {request.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[request.priority]}`}
                    >
                      {request.priority} Priority
                    </span>

                    <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600">
                      Review Request
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 p-4 text-center">
              <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                View all pending requests
                <ArrowRight size={15} className="ml-1 inline" />
              </button>
            </div>
          </div>

          {/* Activity */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Activity
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest actions.
                </p>
              </div>

              <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <MoreHorizontal size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {activities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div key={index} className="flex gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.bg} ${activity.color}`}
                    >
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {activity.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {activity.description}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 p-4">
              <button className="w-full text-center text-sm font-semibold text-blue-600 hover:text-blue-700">
                View approval history
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Approval Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Approval Overview
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your monthly approval performance.
                </p>
              </div>

              <Activity size={20} className="text-blue-600" />
            </div>

            <div className="space-y-5">
              <ProgressBar
                label="Approved"
                value={48}
                total={60}
                color="bg-emerald-500"
              />

              <ProgressBar
                label="Rejected"
                value={6}
                total={60}
                color="bg-rose-500"
              />

              <ProgressBar
                label="Pending"
                value={12}
                total={60}
                color="bg-amber-500"
              />
            </div>
          </div>

          {/* Account Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Your Workspace
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your organization and role details.
                </p>
              </div>

              <CircleUserRound size={21} className="text-blue-600" />
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-700">
                AS
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Aarav Sharma
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  aarav@company.com
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-slate-400">Organization</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  Acme Technologies
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-slate-400">Your Role</p>
                <p className="mt-1 text-sm font-semibold text-blue-600">
                  Approver
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-emerald-700">
                  Account Active
                </span>
              </div>

              <span className="text-xs text-emerald-600">
                Verified
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function ProgressBar({ label, value, total, color }) {
  const percentage = (value / total) * 100;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">
          {label}
        </span>

        <span className="text-sm font-semibold text-slate-800">
          {value}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}