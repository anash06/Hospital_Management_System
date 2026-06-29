import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'
import { useState } from 'react'

const adminNavItems = [
  { label: 'Dashboard',    path: '/admin/dashboard',    icon: 'dashboard' },
  { label: 'Doctors',      path: '/admin/doctors',      icon: 'doctor' },
  { label: 'Patients',     path: '/admin/patients',     icon: 'patients' },
  { label: 'Appointments', path: '/admin/appointments', icon: 'appointments' },
  { label: 'Departments',  path: '/admin/departments',  icon: 'departments' },
  { label: 'Staff',        path: '/admin/staff',        icon: 'staff' },
  { label: 'Messages',     path: '/admin/messages',     icon: 'messages' },
]

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar navItems={adminNavItems} open={sidebarOpen} role="admin" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
