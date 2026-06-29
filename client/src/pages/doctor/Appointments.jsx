import { useState, useEffect } from 'react'
import { FaFilter, FaPrescriptionBottleAlt, FaCheckCircle } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'

const PrescriptionForm = ({ appointment, onSubmit, loading }) => {
  const [form, setForm] = useState({
    diagnosis: '',
    treatmentNotes: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
  })

  const addMed = () => setForm({ ...form, medicines: [...form.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] })
  const removeMed = (i) => setForm({ ...form, medicines: form.medicines.filter((_, idx) => idx !== i) })
  const updateMed = (i, field, val) => {
    const meds = [...form.medicines]
    meds[i][field] = val
    setForm({ ...form, medicines: meds })
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form) }} className="space-y-5">
      <div>
        <label className="label">Diagnosis *</label>
        <textarea required rows={2} value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
          className="input-field resize-none" placeholder="Patient diagnosis..." />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Medicines</label>
          <button type="button" onClick={addMed} className="text-sm text-primary-600 hover:underline font-medium">+ Add Medicine</button>
        </div>
        {form.medicines.map((m, i) => (
          <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl mb-3">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Medicine {i + 1}</span>
              {form.medicines.length > 1 && <button type="button" onClick={() => removeMed(i)} className="text-red-500 text-xs hover:underline">Remove</button>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input value={m.name} onChange={(e) => updateMed(i, 'name', e.target.value)} className="input-field text-sm" placeholder="Medicine name" />
              <input value={m.dosage} onChange={(e) => updateMed(i, 'dosage', e.target.value)} className="input-field text-sm" placeholder="Dosage (e.g. 500mg)" />
              <input value={m.frequency} onChange={(e) => updateMed(i, 'frequency', e.target.value)} className="input-field text-sm" placeholder="Frequency (e.g. 3x daily)" />
              <input value={m.duration} onChange={(e) => updateMed(i, 'duration', e.target.value)} className="input-field text-sm" placeholder="Duration (e.g. 7 days)" />
            </div>
            <input value={m.instructions} onChange={(e) => updateMed(i, 'instructions', e.target.value)} className="input-field text-sm mt-3" placeholder="Special instructions" />
          </div>
        ))}
      </div>
      <div>
        <label className="label">Treatment Notes</label>
        <textarea rows={3} value={form.treatmentNotes} onChange={(e) => setForm({ ...form, treatmentNotes: e.target.value })}
          className="input-field resize-none" placeholder="Additional treatment notes..." />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Saving...' : 'Save Prescription'}</button>
    </form>
  )
}

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [prescModal, setPrescModal] = useState(null)
  const [prescLoading, setPrescLoading] = useState(false)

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

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status })
      toast.success(`Appointment ${status}`)
      fetchAppointments()
    } catch { toast.error('Failed to update') }
  }

  const handlePrescription = async (form) => {
    if (!prescModal) return
    setPrescLoading(true)
    try {
      await api.post('/prescriptions', {
        patientId: prescModal.patientId._id,
        appointmentId: prescModal._id,
        ...form,
      })
      toast.success('Prescription saved!')
      await handleStatus(prescModal._id, 'completed')
      setPrescModal(null)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save prescription') }
    finally { setPrescLoading(false) }
  }

  const statuses = ['', 'pending', 'approved', 'completed', 'rejected']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Appointments</h1>
        <p className="text-gray-500 text-sm">Manage your patient appointments</p>
      </div>

      <div className="card flex items-center gap-3 flex-wrap">
        <span className="text-sm font-medium text-gray-500 flex items-center gap-2"><FaFilter /> Filter:</span>
        {statuses.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${statusFilter === s ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Patient</th>
                <th className="table-th">Date & Time</th>
                <th className="table-th">Type</th>
                <th className="table-th">Symptoms</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan={6} className="table-td text-center py-12">
                  <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                </td></tr>
              ) : appointments.length === 0 ? (
                <tr><td colSpan={6} className="table-td text-center py-12 text-gray-400">No appointments found</td></tr>
              ) : appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <img src={apt.patientId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.patientId?.userId?.name || 'P')}&size=36`}
                        className="w-9 h-9 rounded-lg object-cover" alt="" />
                      <div>
                        <p className="font-semibold text-sm">{apt.patientId?.userId?.name}</p>
                        <p className="text-xs text-gray-400">{apt.patientId?.userId?.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-sm">{new Date(apt.appointmentDate).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">{apt.timeSlot}</p>
                  </td>
                  <td className="table-td"><span className="badge bg-indigo-100 text-indigo-700 capitalize">{apt.type}</span></td>
                  <td className="table-td"><p className="text-xs text-gray-500 max-w-32 truncate">{apt.symptoms || '—'}</p></td>
                  <td className="table-td"><StatusBadge status={apt.status} /></td>
                  <td className="table-td">
                    <div className="flex items-center gap-1.5">
                      {apt.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatus(apt._id, 'approved')} className="px-2.5 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors">Accept</button>
                          <button onClick={() => handleStatus(apt._id, 'rejected')} className="px-2.5 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors">Reject</button>
                        </>
                      )}
                      {apt.status === 'approved' && (
                        <button onClick={() => setPrescModal(apt)} className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors">
                          <FaPrescriptionBottleAlt className="text-xs" /> Prescribe
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
      </div>

      <Modal isOpen={!!prescModal} onClose={() => setPrescModal(null)} title="Add Prescription" size="lg">
        {prescModal && (
          <div>
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm">
              <p className="font-semibold text-blue-800 dark:text-blue-300">Patient: {prescModal.patientId?.userId?.name}</p>
              <p className="text-blue-600 dark:text-blue-400 text-xs mt-0.5">Date: {new Date(prescModal.appointmentDate).toLocaleDateString()} · {prescModal.timeSlot}</p>
            </div>
            <PrescriptionForm appointment={prescModal} onSubmit={handlePrescription} loading={prescLoading} />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default DoctorAppointments
