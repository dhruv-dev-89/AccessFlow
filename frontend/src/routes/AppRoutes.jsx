import DashboardLayout from '@/layout/DashBoardLayout'
import DashBoard from '@/pages/DashBoard'
import LandingPage from '@/pages/LandingPage'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import AllUsers from '@/pages/super_admin/AllUsers'
import OrganizationDetails from '@/pages/super_admin/OrganizationDetails'
import Organizations from '@/pages/super_admin/Organizations'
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
            </Route>
        </Routes>
    </div>
  )
}

export default AppRoutes