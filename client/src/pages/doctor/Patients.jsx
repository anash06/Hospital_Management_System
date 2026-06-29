import { useState, useEffect } from 'react'
import { FaSearch, FaNotesMedical, FaEye, FaEdit } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'

const DoctorPatients = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [viewPatient, setViewPatient] = useState(null)
  const [prescriptions, setPrescriptions] = useState([])
  const [prescLoading, setPrescLoading] = useState(false)

  // Edit Patient State
  const [editPatient, setEditPatient] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    age: '',
    gender: 'male',
    bloodGroup: 'A+',
    allergies: '',
    chronicConditions: '',
    city: '',
  })

  useEffect(() => {
    fetchPatients()
  }, [page, search])

  useEffect(() => {
    if (editPatient) {
      setForm({
        name: editPatient.userId?.name || '',
        phone: editPatient.userId?.phone || '',
        age: editPatient.age || '',
        gender: editPatient.gender || 'male',
        bloodGroup: editPatient.bloodGroup || 'A+',
        allergies: editPatient.allergies?.join(', ') || '',
        chronicConditions: editPatient.chronicConditions?.join(', ') || '',
        city: editPatient.address?.city || '',
      })
    }
  }, [editPatient])

  const fetchPatients = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/patients?page=${page}&limit=10&search=${search}`)
      setPatients(data.patients || [])
      setTotalPages(data.pages || 1)
    } catch {
      toast.error('Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  const viewMedical = async (patient) => {
    setViewPatient(patient)
    setPrescLoading(true)
    try {
      const { data } = await api.get(`/prescriptions/patient/${patient._id}`)
      setPrescriptions(data.prescriptions || [])
    } catch {
      setPrescriptions([])
    } finally {
      setPrescLoading(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put(`/patients/${editPatient._id}`, {
        ...form,
        address: { city: form.city },
      })
      toast.success('Patient details updated successfully!')
      setEditPatient(null)
      fetchPatients()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update patient details')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Patients</h1>
        <p className="text-gray-500 text-sm">View all assigned patients and their records</p>
      </div>

      <div className="card">
        <div className="relative max-w-md">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="input-field pl-10"
            placeholder="Search patients..."
          />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Patient</th>
                <th className="table-th">Age</th>
                <th className="table-th">Gender</th>
                <th className="table-th">Blood Group</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-12">
                    <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-12 text-gray-400">
                    No patients found
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            p.userId?.profileImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              p.userId?.name || 'P'
                            )}&background=10b981&color=fff`
                          }
                          className="w-10 h-10 rounded-full object-cover"
                          alt=""
                        />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100">{p.userId?.name}</p>
                          <p className="text-xs text-gray-400">{p.userId?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">{p.age || '—'}</td>
                    <td className="table-td capitalize">{p.gender || '—'}</td>
                    <td className="table-td">
                      {p.bloodGroup ? (
                        <span className="badge bg-red-100 text-red-700 font-bold">{p.bloodGroup}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="table-td">{p.userId?.phone || '—'}</td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => viewMedical(p)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/10 dark:hover:bg-primary-900/20 text-primary-600 dark:text-primary-450 rounded-lg text-xs font-semibold transition-colors"
                        >
                          <FaNotesMedical /> Medical Records
                        </button>
                        <button
                          onClick={() => setEditPatient(p)}
                          className="p-2 text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors"
                          title="Edit Patient Details"
                        >
                          <FaEdit />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* View Medical Records Modal */}
      <Modal
        isOpen={!!viewPatient}
        onClose={() => {
          setViewPatient(null)
          setPrescriptions([])
        }}
        title="Patient Medical Records"
        size="lg"
      >
        {viewPatient && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <img
                src={
                  viewPatient.userId?.profileImage ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    viewPatient.userId?.name || 'P'
                  )}&size=60`
                }
                className="w-16 h-16 rounded-xl object-cover"
                alt=""
              />
              <div>
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{viewPatient.userId?.name}</p>
                <p className="text-sm text-gray-500">
                  Age: {viewPatient.age || 'N/A'} · {viewPatient.gender || 'N/A'} · Blood:{' '}
                  {viewPatient.bloodGroup || 'N/A'}
                </p>
                <p className="text-xs text-gray-400">
                  {viewPatient.userId?.email} · {viewPatient.userId?.phone}
                </p>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                <FaNotesMedical className="text-primary-600" /> Prescription History
              </h3>
              {prescLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : prescriptions.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">No prescriptions found</p>
              ) : (
                prescriptions.map((presc) => (
                  <div key={presc._id} className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl mb-3">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-200">{presc.diagnosis}</p>
                      <span className="text-xs text-gray-400">{new Date(presc.createdAt).toLocaleDateString()}</span>
                    </div>
                    {presc.medicines?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {presc.medicines.map((m, i) => (
                          <span key={i} className="badge bg-blue-100 text-blue-700 text-xs">
                            {m.name} {m.dosage}
                          </span>
                        ))}
                      </div>
                    )}
                    {presc.treatmentNotes && <p className="text-xs text-gray-500 mt-2">{presc.treatmentNotes}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Patient Details Modal */}
      <Modal isOpen={!!editPatient} onClose={() => setEditPatient(null)} title="Edit Patient Details" size="lg">
        {editPatient && (
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Age</label>
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="input-field capitalize"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Blood Group</label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="input-field"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">City</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="label">Allergies (comma separated)</label>
              <input
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="input-field"
                placeholder="e.g. Peanuts, Penicillin"
              />
            </div>
            <div>
              <label className="label">Chronic Conditions (comma separated)</label>
              <input
                value={form.chronicConditions}
                onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
                className="input-field"
                placeholder="e.g. Asthma, Diabetes"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default DoctorPatients
