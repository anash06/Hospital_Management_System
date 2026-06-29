import { useState, useEffect } from 'react'
import { FaSearch, FaFilter } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selected, setSelected] = useState(null)

  useEffect(() => { fetchAppointments() }, [page, statusFilter])

  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/appointments?page=${page}&limit=10&status=${statusFilter}`)
      setAppointments(data.appointments || [])
      setTotalPages(data.pages || 1)
    } catch { toast.error('Failed to load appointments') }
    finally { setLoading(false) }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status })
      toast.success(`Appointment ${status}`)
      setSelected(null); fetchAppointments()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') }
  }

  const statuses = ['', 'pending', 'approved', 'rejected', 'completed', 'cancelled']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Appointments</h1>
        <p className="text-gray-500 text-sm">Manage all hospital appointments</p>
      </div>

      <div className="card flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
          <FaFilter /> Filter by Status:
        </div>
        <div className="flex flex-wrap gap-2">
          {statuses.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${statusFilter === s ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Patient</th>
                <th className="table-th">Doctor</th>
                <th className="table-th">Date & Time</th>
                <th className="table-th">Type</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan={6} className="table-td text-center py-12">
                  <div className="w-8 h-8 border-primary-600 border-t-transparent border-4 rounded-full animate-spin mx-auto" />
                </td></tr>
              ) : appointments.length === 0 ? (
                <tr><td colSpan={6} className="table-td text-center py-12 text-gray-400">No appointments found</td></tr>
              ) : appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <img src={apt.patientId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.patientId?.userId?.name || 'P')}&size=32`}
                        className="w-8 h-8 rounded-full object-cover" alt="" />
                      <span className="font-medium">{apt.patientId?.userId?.name}</span>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className="font-medium text-primary-600">{apt.doctorId?.userId?.name}</span>
                    <p className="text-xs text-gray-400">{apt.doctorId?.department?.name}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium">{new Date(apt.appointmentDate).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">{apt.timeSlot}</p>
                  </td>
                  <td className="table-td capitalize"><span className="badge bg-blue-100 text-blue-700">{apt.type}</span></td>
                  <td className="table-td"><StatusBadge status={apt.status} /></td>
                  <td className="table-td">
                    <button onClick={() => setSelected(apt)} className="text-sm text-primary-600 hover:underline font-medium">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
      </div>

      {/* Manage Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Manage Appointment">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Patient', selected.patientId?.userId?.name],
                ['Doctor', selected.doctorId?.userId?.name],
                ['Date', new Date(selected.appointmentDate).toLocaleDateString()],
                ['Time', selected.timeSlot],
                ['Type', selected.type],
                ['Current Status', selected.status],
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{label}</p>
                  <p className="font-semibold capitalize">{val}</p>
                </div>
              ))}
            </div>
            {selected.symptoms && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-sm">
                <p className="text-blue-600 text-xs font-medium mb-1">Symptoms</p>
                <p>{selected.symptoms}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              {selected.status === 'pending' && (
                <>
                  <button onClick={() => updateStatus(selected._id, 'approved')} className="btn-primary text-sm">Approve</button>
                  <button onClick={() => updateStatus(selected._id, 'rejected')} className="btn-danger text-sm">Reject</button>
                </>
              )}
              {selected.status === 'approved' && (
                <button onClick={() => updateStatus(selected._id, 'completed')} className="btn-primary text-sm">Mark Completed</button>
              )}
              {!['cancelled','completed','rejected'].includes(selected.status) && (
                <button onClick={() => updateStatus(selected._id, 'cancelled')} className="btn-secondary text-sm">Cancel</button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminAppointments
