import { useState, useEffect } from 'react'
import { FaCalendarDay, FaUsers, FaCalendarCheck, FaCheckCircle } from 'react-icons/fa'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import api from '../../services/api'
import { toast } from 'react-toastify'

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null)
  const [upcoming, setUpcoming] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchDashboard() }, [])

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/doctors/me/dashboard')
      setStats(data.stats)
      setUpcoming(data.upcomingAppointments || [])
    } catch { toast.error('Failed to load dashboard') }
    finally { setLoading(false) }
  }

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status })
      toast.success(`Appointment ${status}`)
      fetchDashboard()
    } catch { toast.error('Failed to update') }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Doctor Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, Doctor! Here's your daily overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Today's Appointments" value={stats?.todayAppointments || 0} icon={FaCalendarDay} color="blue" />
        <StatCard title="Total Patients" value={stats?.totalPatients || 0} icon={FaUsers} color="green" />
        <StatCard title="Upcoming" value={stats?.upcomingAppointments || 0} icon={FaCalendarCheck} color="purple" />
      </div>

      <div className="card">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Upcoming Appointments</h2>
        {upcoming.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FaCalendarCheck className="text-4xl mx-auto mb-3 text-gray-300" />
            <p>No upcoming appointments</p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcoming.map((apt) => (
              <div key={apt._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                <div className="flex items-center gap-4">
                  <img
                    src={apt.patientId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.patientId?.userId?.name || 'P')}&background=10b981&color=fff`}
                    className="w-11 h-11 rounded-xl object-cover"
                    alt=""
                  />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{apt.patientId?.userId?.name}</p>
                    <p className="text-sm text-gray-500">{new Date(apt.appointmentDate).toLocaleDateString()} · {apt.timeSlot}</p>
                    {apt.symptoms && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{apt.symptoms}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  {apt.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleStatus(apt._id, 'approved')} className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg font-medium hover:bg-green-700 transition-colors">Accept</button>
                      <button onClick={() => handleStatus(apt._id, 'rejected')} className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg font-medium hover:bg-red-600 transition-colors">Reject</button>
                    </div>
                  )}
                  {apt.status === 'approved' && (
                    <button onClick={() => handleStatus(apt._id, 'completed')} className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-medium hover:bg-blue-700 flex items-center gap-1 transition-colors">
                      <FaCheckCircle className="text-xs" /> Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorDashboard
