import { Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "@/layout/DashboardLayout";
import { RequireAuth, ROLE_HOME, useAuth } from "@/lib/AuthContext";
import ApprovalHistory from "@/pages/approver/ApprovalHistory";
import Dashboard from "@/pages/approver/Dashboard";
import PendingRequests from "@/pages/approver/PendingRequests";
import DashBoard from "@/pages/DashBoard";
import LandingPage from "@/pages/LandingPage";
import Login from "@/pages/Login";
import AvailableResources from "@/pages/member/AvailableResources";
import MemberDashboard from "@/pages/member/MemberDashboard";
import MyGrants from "@/pages/member/MyGrants";
import MyRequests from "@/pages/member/MyRequests";
import AccessGrants from "@/pages/org_admin/AccessGrants";
import JoinRequests from "@/pages/org_admin/JoinRequests";
import AccessRequests from "@/pages/org_admin/AccessRequests";
import Approvers from "@/pages/org_admin/Approvers";
import Members from "@/pages/org_admin/Members";
import OrgAdminDashboard from "@/pages/org_admin/OrgAdminDashboard";
import Resources from "@/pages/org_admin/Resources";
import Register from "@/pages/Register";
import AllUsers from "@/pages/super_admin/AllUsers";
import AuditLogs from "@/pages/super_admin/AuditLogs";
import OrganizationDetails from "@/pages/super_admin/OrganizationDetails";
import Organizations from "@/pages/super_admin/Organizations";
import Settings from "@/pages/super_admin/Settings";
import UserDetails from "@/pages/super_admin/UserDetails";
import OrganizationOnboarding from "@/pages/OrganizationOnboarding";
import ProfilePage from "@/pages/ProfilePage";

function RolePage({ roles, children }) {
  return <RequireAuth roles={roles}>{children}</RequireAuth>;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
}

const superAdmin = ["SUPER_ADMIN"];
const admin = ["ADMIN"];
const approver = ["APPROVER"];
const member = ["MEMBER"];

export default function AppRoutes() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/register" element={<Register />} />
    <Route path="/login" element={<Login />} />
    <Route path="/onboarding" element={<RequireAuth roles={member}><OrganizationOnboarding /></RequireAuth>} />
    <Route element={<RequireAuth><DashboardLayout /></RequireAuth>}>
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/dashboard" element={<RolePage roles={superAdmin}><DashBoard /></RolePage>} />
      <Route path="/organizations" element={<RolePage roles={superAdmin}><Organizations /></RolePage>} />
      <Route path="/organizations/:id" element={<RolePage roles={superAdmin}><OrganizationDetails /></RolePage>} />
      <Route path="/all-users" element={<RolePage roles={superAdmin}><AllUsers /></RolePage>} />
      <Route path="/all-users/:id" element={<RolePage roles={superAdmin}><UserDetails /></RolePage>} />
      <Route path="/audit-logs" element={<RolePage roles={superAdmin}><AuditLogs /></RolePage>} />
      <Route path="/settings" element={<RolePage roles={superAdmin}><Settings /></RolePage>} />
      <Route path="/org-admin/dashboard" element={<RolePage roles={admin}><OrgAdminDashboard /></RolePage>} />
      <Route path="/org/members" element={<RolePage roles={admin}><Members /></RolePage>} />
      <Route path="/org/resources" element={<RolePage roles={admin}><Resources /></RolePage>} />
      <Route path="/org/approvers" element={<RolePage roles={admin}><Approvers /></RolePage>} />
      <Route path="/org/join-requests" element={<RolePage roles={admin}><JoinRequests /></RolePage>} />
      <Route path="/access-requests" element={<RolePage roles={admin}><AccessRequests /></RolePage>} />
      <Route path="/access-grants" element={<RolePage roles={admin}><AccessGrants /></RolePage>} />
      <Route path="/org/audit-logs" element={<RolePage roles={admin}><AuditLogs /></RolePage>} />
      <Route path="/approver/dashboard" element={<RolePage roles={approver}><Dashboard /></RolePage>} />
      <Route path="/approver/requests" element={<RolePage roles={approver}><PendingRequests /></RolePage>} />
      <Route path="/approver/history" element={<RolePage roles={approver}><ApprovalHistory /></RolePage>} />
      <Route path="/member/dashboard" element={<RolePage roles={member}><MemberDashboard /></RolePage>} />
      <Route path="/member/resources" element={<RolePage roles={member}><AvailableResources /></RolePage>} />
      <Route path="/member/requests" element={<RolePage roles={member}><MyRequests /></RolePage>} />
      <Route path="/member/grants" element={<RolePage roles={member}><MyGrants /></RolePage>} />
    </Route>
    <Route path="*" element={<HomeRedirect />} />
  </Routes>;
}
