import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'
import { useState } from 'react'

const doctorNavItems = [
  { label: 'Dashboard', path: '/doctor/dashboard', icon: 'dashboard' },
  { label: 'Appointments', path: '/doctor/appointments', icon: 'appointments' },
  { label: 'Patients', path: '/doctor/patients', icon: 'patients' },
  { label: 'Schedule', path: '/doctor/schedule', icon: 'schedule' },
  { label: 'Profile', path: '/doctor/profile', icon: 'profile' },
]

const DoctorLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar navItems={doctorNavItems} open={sidebarOpen} role="doctor" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DoctorLayout
