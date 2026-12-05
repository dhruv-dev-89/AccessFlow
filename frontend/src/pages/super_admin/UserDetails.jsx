import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Building2,
  ShieldCheck,
  CalendarDays,
  Phone,
  KeyRound,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Code2,
  Cloud,
  MessageSquare,
} from "lucide-react";

// Temporary dummy data
// IDs should match the IDs used in AllUsers.jsx
const usersData = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul@techcorp.com",
    organization: "TechCorp",
    role: "Org Admin",
    status: "Active",
    joined: "01 Nov 2026",
    phone: "+91 9876543210",
    department: "IT Department",
    requests: 12,
    approved: 9,
    rejected: 2,
    pending: 1,
    resources: [
      { name: "GitHub", access: "Admin", status: "Active" },
      { name: "AWS Console", access: "Developer", status: "Active" },
      { name: "Slack", access: "Member", status: "Active" },
    ],
    activities: [
      {
        title: "Access request approved",
        description: "GitHub Admin access was approved",
        time: "2 hours ago",
        type: "success",
      },
      {
        title: "New access request",
        description: "Requested AWS Developer access",
        time: "1 day ago",
        type: "warning",
      },
      {
        title: "Account created",
        description: "User joined TechCorp",
        time: "01 Nov 2026",
        type: "info",
      },
    ],
  },
  {
    id: 2,
    name: "Aman Verma",
    email: "aman@innovatex.com",
    organization: "InnovateX",
    role: "Member",
    status: "Active",
    joined: "30 Oct 2026",
    phone: "+91 9876543211",
    department: "Development",
    requests: 8,
    approved: 6,
    rejected: 1,
    pending: 1,
    resources: [
      { name: "GitHub", access: "Developer", status: "Active" },
      { name: "Slack", access: "Member", status: "Active" },
    ],
    activities: [
      {
        title: "Access request approved",
        description: "GitHub Developer access was approved",
        time: "3 hours ago",
        type: "success",
      },
      {
        title: "New access request",
        description: "Requested AWS access",
        time: "2 days ago",
        type: "warning",
      },
    ],
  },
  {
    id: 3,
    name: "Priya Singh",
    email: "priya@cloudsync.com",
    organization: "CloudSync",
    role: "Approver",
    status: "Active",
    joined: "29 Oct 2026",
    phone: "+91 9876543212",
    department: "Security",
    requests: 15,
    approved: 12,
    rejected: 2,
    pending: 1,
    resources: [
      { name: "AWS Console", access: "Admin", status: "Active" },
      { name: "Slack", access: "Member", status: "Active" },
    ],
    activities: [
      {
        title: "Request approved",
        description: "Approved a member's GitHub access",
        time: "1 hour ago",
        type: "success",
      },
    ],
  },
  {
    id: 4,
    name: "Arjun Kumar",
    email: "arjun@devsphere.com",
    organization: "DevSphere",
    role: "Member",
    status: "Suspended",
    joined: "25 Oct 2026",
    phone: "+91 9876543213",
    department: "Engineering",
    requests: 5,
    approved: 3,
    rejected: 2,
    pending: 0,
    resources: [
      { name: "GitHub", access: "Developer", status: "Inactive" },
    ],
    activities: [
      {
        title: "Account suspended",
        description: "Account was suspended by an administrator",
        time: "2 days ago",
        type: "warning",
      },
    ],
  },
  {
    id: 5,
    name: "Neha Sharma",
    email: "neha@pixelworks.com",
    organization: "PixelWorks",
    role: "Org Admin",
    status: "Active",
    joined: "20 Oct 2026",
    phone: "+91 9876543214",
    department: "Administration",
    requests: 10,
    approved: 8,
    rejected: 1,
    pending: 1,
    resources: [
      { name: "GitHub", access: "Admin", status: "Active" },
      { name: "Slack", access: "Admin", status: "Active" },
    ],
    activities: [
      {
        title: "Access request approved",
        description: "Slack Admin access was approved",
        time: "5 hours ago",
        type: "success",
      },
    ],
  },
  {
    id: 6,
    name: "Vikas Yadav",
    email: "vikas@codecraft.com",
    organization: "CodeCraft",
    role: "Approver",
    status: "Suspended",
    joined: "15 Oct 2026",
    phone: "+91 9876543215",
    department: "IT Security",
    requests: 7,
    approved: 5,
    rejected: 2,
    pending: 0,
    resources: [
      { name: "AWS Console", access: "Admin", status: "Inactive" },
    ],
    activities: [
      {
        title: "Account suspended",
        description: "Account was suspended by an administrator",
        time: "1 day ago",
        type: "warning",
      },
    ],
  },
  {
    id: 7,
    name: "Rohit Gupta",
    email: "rohit@nextgen.com",
    organization: "NextGen Solutions",
    role: "Member",
    status: "Active",
    joined: "10 Oct 2026",
    phone: "+91 9876543216",
    department: "Development",
    requests: 6,
    approved: 4,
    rejected: 1,
    pending: 1,
    resources: [
      { name: "GitHub", access: "Developer", status: "Active" },
    ],
    activities: [
      {
        title: "Access request submitted",
        description: "Requested GitHub Developer access",
        time: "4 hours ago",
        type: "warning",
      },
    ],
  },
];

// Reusable statistics card
const StatCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-gray-900">
        {value}
      </h2>
    </div>
  );
};

// Reusable information row
const InfoRow = ({ icon: Icon, label, value }) => {
  return (
    <div className="flex items-center gap-4">
      <div className="rounded-xl bg-gray-50 p-3 text-gray-500">
        <Icon size={19} />
      </div>

      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 text-sm font-semibold text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
};

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Find selected user using URL ID
  const user = usersData.find(
    (item) => item.id === Number(id)
  );

  // Handle invalid user ID
  if (!user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center">
        <User size={45} className="mb-4 text-gray-400" />

        <h2 className="text-2xl font-bold text-gray-800">
          User Not Found
        </h2>

        <p className="mt-2 text-gray-500">
          The requested user does not exist.
        </p>

        <button
          onClick={() => navigate("/all-users")}
          className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700"
        >
          Back to All Users
        </button>
      </div>
    );
  }

  const getActivityIcon = (type) => {
    if (type === "success") return CheckCircle2;
    if (type === "warning") return AlertCircle;
    return Clock;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">

      {/* Page Header */}
      <div className="mb-7">
        <button
          onClick={() => navigate("/all-users")}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to All Users
        </button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              User Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              View user profile and access information.
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${user.status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
              }`}
          >
            {user.status}
          </span>
        </div>
      </div>

      {/* User Profile */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-3xl font-bold text-blue-700">
            {user.name.charAt(0)}
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">
              {user.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {user.email}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {user.role}
              </span>

              <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                {user.organization}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Request Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Requests"
          value={user.requests}
          icon={KeyRound}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Approved Requests"
          value={user.approved}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Rejected Requests"
          value={user.rejected}
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />

        <StatCard
          title="Pending Requests"
          value={user.pending}
          icon={Clock}
          color="bg-yellow-50 text-yellow-600"
        />

      </div>

      {/* Personal and Organization Information */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Personal Information */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-lg font-bold text-gray-900">
            Personal Information
          </h2>

          <div className="space-y-5">

            <InfoRow
              icon={User}
              label="Full Name"
              value={user.name}
            />

            <InfoRow
              icon={Mail}
              label="Email Address"
              value={user.email}
            />

            <InfoRow
              icon={Phone}
              label="Phone Number"
              value={user.phone}
            />

            <InfoRow
              icon={Building2}
              label="Department"
              value={user.department}
            />

            <InfoRow
              icon={CalendarDays}
              label="Joined On"
              value={user.joined}
            />

          </div>
        </div>

        {/* Organization Information */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-lg font-bold text-gray-900">
            Organization Information
          </h2>

          <div className="space-y-5">

            <InfoRow
              icon={Building2}
              label="Organization"
              value={user.organization}
            />

            <InfoRow
              icon={ShieldCheck}
              label="Assigned Role"
              value={user.role}
            />

            <InfoRow
              icon={CheckCircle2}
              label="Account Status"
              value={user.status}
            />

            <InfoRow
              icon={CalendarDays}
              label="Member Since"
              value={user.joined}
            />

          </div>
        </div>

      </div>

      {/* Granted Resources */}
      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Granted Resources
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Resources assigned to this user.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[550px] text-left">

            <thead>
              <tr className="border-b border-gray-100 text-sm text-gray-500">
                <th className="pb-4 font-medium">Resource</th>
                <th className="pb-4 font-medium">Access Level</th>
                <th className="pb-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {user.resources.length > 0 ? (
                user.resources.map((resource, index) => {

                  const ResourceIcon =
                    resource.name === "GitHub"
                      ? Code2
                      : resource.name === "AWS Console"
                        ? Cloud
                        : MessageSquare;

                  return (
                    <tr
                      key={index}
                      className="border-b border-gray-50 last:border-0"
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-3 font-medium text-gray-800">
                          <ResourceIcon size={19} />
                          {resource.name}
                        </div>
                      </td>

                      <td className="py-4 text-sm text-gray-600">
                        {resource.access}
                      </td>

                      <td className="py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${resource.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                            }`}
                        >
                          {resource.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    className="py-8 text-center text-gray-500"
                  >
                    No resources assigned.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="mb-6 text-lg font-bold text-gray-900">
          Recent Activity
        </h2>

        <div className="space-y-6">

          {user.activities.map((activity, index) => {

            const ActivityIcon = getActivityIcon(activity.type);

            return (
              <div key={index} className="flex gap-4">

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.type === "success"
                      ? "bg-green-50 text-green-600"
                      : activity.type === "warning"
                        ? "bg-yellow-50 text-yellow-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                >
                  <ActivityIcon size={19} />
                </div>

                <div className="flex-1">

                  <h3 className="text-sm font-semibold text-gray-800">
                    {activity.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {activity.description}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {activity.time}
                  </p>

                </div>
              </div>
            );
          })}

        </div>
      </div>

    </div>
  );
};

export default UserDetails;
