import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaPlus, FaFilter, FaCalendarTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'
import Modal from '../../components/Modal'

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [cancelModal, setCancelModal] = useState(null)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => { fetchAppointments() }, [page, statusFilter])

  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/appointments/my?page=${page}&limit=10&status=${statusFilter}`)
      setAppointments(data.appointments || [])
      setTotalPages(data.pages || 1)
    } catch { toast.error('Failed to load appointments') }
    finally { setLoading(false) }
  }

  const handleCancel = async () => {
    if (!cancelModal) return
    try {
      await api.put(`/appointments/${cancelModal._id}/status`, { status: 'cancelled', cancelReason })
      toast.success('Appointment cancelled')
      setCancelModal(null); setCancelReason('')
      fetchAppointments()
    } catch { toast.error('Failed to cancel') }
  }

  const statuses = ['', 'pending', 'approved', 'completed', 'cancelled', 'rejected']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Appointments</h1>
          <p className="text-gray-500 text-sm">View and manage your appointments</p>
        </div>
        <Link to="/patient/book-appointment" className="btn-primary flex items-center gap-2">
          <FaPlus /><span>Book New</span>
        </Link>
      </div>

      <div className="card flex items-center gap-3 flex-wrap">
        <span className="text-sm font-medium text-gray-500 flex items-center gap-2"><FaFilter /> Status:</span>
        {statuses.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${statusFilter === s ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FaCalendarTimes className="text-5xl mx-auto mb-4 text-gray-300" />
          <p className="mb-4">No appointments found</p>
          <Link to="/patient/book-appointment" className="btn-primary text-sm">Book Your First Appointment</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <div key={apt._id} className="card hover:shadow-lg transition-all duration-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <img
                    src={apt.doctorId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.doctorId?.userId?.name || 'D')}&background=2563eb&color=fff&size=56`}
                    className="w-14 h-14 rounded-2xl object-cover shadow-md flex-shrink-0"
                    alt=""
                  />
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{apt.doctorId?.userId?.name}</h3>
                    <p className="text-primary-600 text-sm font-medium">{apt.doctorId?.specialization}</p>
                    <p className="text-gray-400 text-xs">{apt.doctorId?.department?.name}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1.5">
                        📅 {new Date(apt.appointmentDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span>·</span>
                      <span>🕐 {apt.timeSlot}</span>
                      <span>·</span>
                      <span className="capitalize">📍 {apt.type}</span>
                    </div>
                    {apt.symptoms && (
                      <p className="text-xs text-gray-400 mt-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-1.5 inline-block">
                        Symptoms: {apt.symptoms}
                      </p>
                    )}
                    {apt.diagnosis && (
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1.5 font-medium">
                        Diagnosis: {apt.diagnosis}
                      </p>
                    )}
                    {apt.cancelReason && (
                      <p className="text-xs text-red-500 mt-1.5">Cancelled: {apt.cancelReason}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3 flex-shrink-0">
                  <StatusBadge status={apt.status} />
                  {['pending', 'approved'].includes(apt.status) && (
                    <button
                      onClick={() => setCancelModal(apt)}
                      className="text-xs text-red-500 hover:text-red-700 hover:underline font-medium flex items-center gap-1 transition-colors"
                    >
                      <FaCalendarTimes className="text-xs" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      {/* Cancel Modal */}
      <Modal isOpen={!!cancelModal} onClose={() => { setCancelModal(null); setCancelReason('') }} title="Cancel Appointment">
        {cancelModal && (
          <div className="space-y-4">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
              <p className="font-semibold text-gray-900 dark:text-gray-100">Are you sure you want to cancel this appointment?</p>
              <p className="text-sm text-gray-500 mt-1">
                Dr. {cancelModal.doctorId?.userId?.name} on {new Date(cancelModal.appointmentDate).toLocaleDateString()} at {cancelModal.timeSlot}
              </p>
            </div>
            <div>
              <label className="label">Reason for Cancellation</label>
              <textarea rows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)}
                className="input-field resize-none" placeholder="Please provide a reason..." />
            </div>
            <div className="flex gap-3">
              <button onClick={handleCancel} className="btn-danger flex-1">Confirm Cancel</button>
              <button onClick={() => { setCancelModal(null); setCancelReason('') }} className="btn-secondary flex-1">Keep Appointment</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default PatientAppointments
