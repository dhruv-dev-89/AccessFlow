
import DashboardLayout from '@/layout/DashboardLayout'
import ApprovalHistory from '@/pages/approver/ApprovalHistory'
import Dashboard from '@/pages/approver/Dashboard'
import PendingRequests from '@/pages/approver/PendingRequests'
import DashBoard from '@/pages/DashBoard'
import LandingPage from '@/pages/LandingPage'
import Login from '@/pages/Login'
import AvailableResources from '@/pages/member/AvailableResources'
import MemberDashboard from '@/pages/member/MemberDashboard'
import MyGrants from '@/pages/member/MyGrants'
import MyRequests from '@/pages/member/MyRequests'
import AccessGrants from '@/pages/org_admin/AccessGrants'
import AccessRequests from '@/pages/org_admin/AccessRequests'
import Approvers from '@/pages/org_admin/Approvers'
import Members from '@/pages/org_admin/Members'
import OrgAdminDashboard from '@/pages/org_admin/OrgAdminDashboard'
import Resources from '@/pages/org_admin/Resources'
import Register from '@/pages/Register'
import AllUsers from '@/pages/super_admin/AllUsers'
import AuditLogs from '@/pages/super_admin/AuditLogs'
import OrganizationDetails from '@/pages/super_admin/OrganizationDetails'
import Organizations from '@/pages/super_admin/Organizations'
import Settings from '@/pages/super_admin/Settings'
import UserDetails from '@/pages/super_admin/UserDetails'
import React from 'react'
import { Route, Routes } from 'react-router-dom'

const AppRoutes = () => {
  return (
    <div>
        <Routes>
            <Route path='/' element={<LandingPage/>}/>
            <Route path='/register' element={<Register/>}/>
            <Route path='/login' element={<Login/>}/>
            <Route element={<DashboardLayout />}>
              <Route path='/dashboard' element={<DashBoard />} />
              <Route path='/organizations' element={<Organizations/>}/>
              <Route path="organizations/:id" element={<OrganizationDetails/>} />
              <Route path="/all-users" element={<AllUsers />} />
              <Route path="/all-users/:id" element={<UserDetails />} />
              <Route path="/audit-logs" element={<AuditLogs />} />
              <Route path="/settings" element={<Settings />} />


              {/* org admin pages */}
              <Route path="/org-admin/dashboard" element={<OrgAdminDashboard />}/>
              <Route path="/org/members" element={<Members />} />
              <Route path="/org/resources" element={<Resources />} />
              <Route path="/org/approvers" element={<Approvers />} />
              <Route path="/access-requests" element={<AccessRequests />}/>
              <Route path="/access-grants" element={<AccessGrants />}/>
              <Route path="/org/audit-logs" element={<AuditLogs />} />

              {/* approver routes */}
              <Route path="/approver/dashboard" element={<Dashboard />} />
              <Route path="/approver/requests" element={<PendingRequests />} />
              <Route path="/approver/history" element={<ApprovalHistory />}/>
              
              {/* member routes */}
              <Route path="/member/dashboard" element={<MemberDashboard />} />
              <Route path="/member/resources" element={<AvailableResources />}/>
              <Route path="/member/requests" element={<MyRequests />}/>
              <Route path="/member/grants" element={<MyGrants />}/>
            </Route>
        </Routes>
    </div>
  )
}

export default AppRoutes