import { useState, useEffect } from 'react'
import { FaCalendarAlt, FaClock, FaCheck } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'

const DoctorSchedule = () => {
  const [availability, setAvailability] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  useEffect(() => { fetchData() }, [])
  useEffect(() => { fetchAppointments() }, [selectedDate])

  const fetchData = async () => {
    try {
      const { data } = await api.get('/auth/me')
      const p = data.profile
      setAvailability(p?.availability?.length > 0 ? p.availability : days.map(d => ({ day: d, startTime: '09:00', endTime: '17:00', isAvailable: false })))
    } catch {}
    finally { setLoading(false) }
  }

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get(`/appointments/my?status=approved&page=1&limit=50`)
      const filtered = (data.appointments || []).filter(a => new Date(a.appointmentDate).toISOString().split('T')[0] === selectedDate)
      setAppointments(filtered)
    } catch {}
  }

  const toggleDay = (i) => { const av = [...availability]; av[i].isAvailable = !av[i].isAvailable; setAvailability(av) }
  const updateTime = (i, field, val) => { const av = [...availability]; av[i][field] = val; setAvailability(av) }

  const saveSchedule = async () => {
    setSaving(true)
    try {
      await api.put('/doctors/me/profile', { availability: JSON.stringify(availability) })
      toast.success('Schedule updated!')
    } catch { toast.error('Failed to save schedule') }
    finally { setSaving(false) }
  }

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Schedule Management</h1>
          <p className="text-gray-500 text-sm">Set your consultation hours and availability</p></div>
        <button onClick={saveSchedule} disabled={saving} className="btn-primary flex items-center gap-2">
          <FaCheck />{saving ? 'Saving...' : 'Save Schedule'}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Weekly Schedule */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <FaClock className="text-primary-600" /> Weekly Availability
          </h2>
          <div className="space-y-3">
            {availability.map((av, i) => (
              <div key={av.day} className={`p-4 rounded-xl border transition-all ${av.isAvailable ? 'border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20' : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'}`}>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${av.isAvailable ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600'}`} onClick={() => toggleDay(i)}>
                      {av.isAvailable && <FaCheck className="text-white text-xs" />}
                    </div>
                    <span className={`font-semibold text-sm ${av.isAvailable ? 'text-green-700 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>{av.day}</span>
                  </label>
                  {av.isAvailable && (
                    <div className="flex items-center gap-2 text-sm">
                      <input type="time" value={av.startTime} onChange={(e) => updateTime(i, 'startTime', e.target.value)}
                        className="border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                      <span className="text-gray-400">–</span>
                      <input type="time" value={av.endTime} onChange={(e) => updateTime(i, 'endTime', e.target.value)}
                        className="border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 text-sm bg-white dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Day View */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <FaCalendarAlt className="text-primary-600" /> Day Appointments
          </h2>
          <div className="mb-4">
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field" min={new Date().toISOString().split('T')[0]} />
          </div>
          {appointments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FaCalendarAlt className="text-4xl mx-auto mb-3 text-gray-300" />
              <p>No approved appointments on this date</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div key={apt._id} className="flex items-center gap-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                  <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {apt.timeSlot?.split(':')[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{apt.patientId?.userId?.name}</p>
                    <p className="text-xs text-gray-500">{apt.timeSlot} · {apt.type}</p>
                    {apt.symptoms && <p className="text-xs text-gray-400 truncate">{apt.symptoms}</p>}
                  </div>
                  <span className="badge bg-green-100 text-green-700 text-xs">Approved</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DoctorSchedule
