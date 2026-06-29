import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaCalendarCheck, FaNotesMedical, FaPrescriptionBottleAlt, FaPlus } from 'react-icons/fa'
import StatusBadge from '../../components/StatusBadge'
import api from '../../services/api'
import { toast } from 'react-toastify'

const PatientDashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchDashboard() }, [])

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/patients/me/dashboard')
      setData(res.data)
    } catch { toast.error('Failed to load dashboard') }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Patient Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your health journey</p>
        </div>
        <Link to="/patient/book-appointment" className="btn-primary flex items-center gap-2">
          <FaPlus /><span>Book Appointment</span>
        </Link>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'Upcoming Appointments', val: data?.upcomingAppointments?.length || 0, icon: FaCalendarCheck, color: 'bg-blue-500', link: '/patient/appointments' },
          { label: 'Prescriptions', val: data?.prescriptions?.length || 0, icon: FaPrescriptionBottleAlt, color: 'bg-green-500', link: '/patient/medical-history' },
          { label: 'Past Appointments', val: data?.recentAppointments?.length || 0, icon: FaNotesMedical, color: 'bg-purple-500', link: '/patient/appointments' },
        ].map((s) => (
          <Link key={s.label} to={s.link} className="stat-card hover:shadow-lg hover:scale-[1.02] transition-all duration-200 group">
            <div className={`w-14 h-14 ${s.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
              <s.icon className="text-white text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{s.val}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Upcoming appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="text-sm text-primary-600 hover:underline font-medium">View all</Link>
          </div>
          {!data?.upcomingAppointments?.length ? (
            <div className="text-center py-10 text-gray-400">
              <FaCalendarCheck className="text-4xl mx-auto mb-3 text-gray-300" />
              <p className="mb-3">No upcoming appointments</p>
              <Link to="/patient/book-appointment" className="btn-primary text-sm">Book Now</Link>
            </div>
          ) : data.upcomingAppointments.map((apt) => (
            <div key={apt._id} className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-3 border border-blue-100 dark:border-blue-800">
              <img
                src={apt.doctorId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.doctorId?.userId?.name || 'D')}&background=2563eb&color=fff`}
                className="w-12 h-12 rounded-xl object-cover"
                alt=""
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-gray-100">{apt.doctorId?.userId?.name}</p>
                <p className="text-sm text-primary-600">{apt.doctorId?.specialization}</p>
                <p className="text-xs text-gray-500 mt-0.5">{new Date(apt.appointmentDate).toLocaleDateString()} · {apt.timeSlot}</p>
              </div>
              <StatusBadge status={apt.status} />
            </div>
          ))}
        </div>

        {/* Recent Prescriptions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Recent Prescriptions</h2>
            <Link to="/patient/medical-history" className="text-sm text-primary-600 hover:underline font-medium">View all</Link>
          </div>
          {!data?.prescriptions?.length ? (
            <div className="text-center py-10 text-gray-400">
              <FaPrescriptionBottleAlt className="text-4xl mx-auto mb-3 text-gray-300" />
              <p>No prescriptions yet</p>
            </div>
          ) : data.prescriptions.map((presc) => (
            <div key={presc._id} className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl mb-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{presc.diagnosis}</p>
                <span className="text-xs text-gray-400">{new Date(presc.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-gray-500">Dr. {presc.doctorId?.userId?.name}</p>
              {presc.medicines?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {presc.medicines.slice(0, 3).map((m, i) => (
                    <span key={i} className="badge bg-green-100 text-green-700 text-xs">{m.name}</span>
                  ))}
                  {presc.medicines.length > 3 && <span className="badge bg-gray-100 text-gray-500 text-xs">+{presc.medicines.length - 3}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PatientDashboard
