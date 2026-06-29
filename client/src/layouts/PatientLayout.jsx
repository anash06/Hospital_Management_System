import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'
import { useState } from 'react'

const patientNavItems = [
  { label: 'Dashboard', path: '/patient/dashboard', icon: 'dashboard' },
  { label: 'Book Appointment', path: '/patient/book-appointment', icon: 'book' },
  { label: 'My Appointments', path: '/patient/appointments', icon: 'appointments' },
  { label: 'Medical History', path: '/patient/medical-history', icon: 'medical' },
  { label: 'Payments', path: '/patient/payments', icon: 'payments' },
  { label: 'Profile', path: '/patient/profile', icon: 'profile' },
]

const PatientLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar navItems={patientNavItems} open={sidebarOpen} role="patient" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default PatientLayout
