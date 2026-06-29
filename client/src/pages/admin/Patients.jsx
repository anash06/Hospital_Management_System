import { useState, useEffect } from 'react'
import { FaSearch, FaEye, FaTrash, FaUserInjured, FaNotesMedical } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'

const AdminPatients = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [viewPatient, setViewPatient] = useState(null)

  // Prescription records state
  const [prescriptions, setPrescriptions] = useState([])
  const [prescLoading, setPrescLoading] = useState(false)

  useEffect(() => {
    fetchPatients()
  }, [page, search])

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

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this patient account?')) return
    try {
      await api.delete(`/admin/users/${userId}`)
      toast.success('Patient deleted')
      fetchPatients()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Patients</h1>
        <p className="text-gray-500 text-sm">Manage all registered patients</p>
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
            placeholder="Search patients by name or email..."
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
                <th className="table-th">Joined</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="table-td text-center py-12">
                    <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-td text-center py-12 text-gray-400">
                    <FaUserInjured className="text-4xl mx-auto mb-3 text-gray-300" />
                    <p>No patients found</p>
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
                    <td className="table-td">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => viewMedical(p)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details & Records"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleDelete(p.userId?._id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Account"
                        >
                          <FaTrash />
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

      {/* View Details & Medical Records Modal */}
      <Modal
        isOpen={!!viewPatient}
        onClose={() => {
          setViewPatient(null)
          setPrescriptions([])
        }}
        title="Patient Details & Medical Records"
        size="lg"
      >
        {viewPatient && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <img
                src={
                  viewPatient.userId?.profileImage ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    viewPatient.userId?.name || 'P'
                  )}&background=10b981&color=fff&size=80`
                }
                className="w-20 h-20 rounded-2xl object-cover"
                alt=""
              />
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{viewPatient.userId?.name}</h3>
                <p className="text-gray-400 text-sm">{viewPatient.userId?.email}</p>
                <p className="text-gray-400 text-sm">{viewPatient.userId?.phone || 'No phone provided'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {[
                ['Age', viewPatient.age || 'N/A'],
                ['Gender', viewPatient.gender || 'N/A'],
                ['Blood Group', viewPatient.bloodGroup || 'N/A'],
                ['City', viewPatient.address?.city || 'N/A'],
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{label}</p>
                  <p className="font-semibold capitalize">{val}</p>
                </div>
              ))}
            </div>

            {/* Allergies & Chronic Conditions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-red-50/60 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl p-4">
                <p className="text-red-700 dark:text-red-400 text-xs font-bold mb-2">Known Allergies</p>
                {viewPatient.allergies?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {viewPatient.allergies.map((a) => (
                      <span key={a} className="badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-xs">
                        {a}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-xs">No known allergies</p>
                )}
              </div>
              <div className="bg-orange-50/60 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl p-4">
                <p className="text-orange-700 dark:text-orange-400 text-xs font-bold mb-2">Chronic Conditions</p>
                {viewPatient.chronicConditions?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {viewPatient.chronicConditions.map((c) => (
                      <span
                        key={c}
                        className="badge bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 text-xs"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-xs">No chronic conditions recorded</p>
                )}
              </div>
            </div>

            {/* Prescription History */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                <FaNotesMedical className="text-primary-600 dark:text-primary-400" /> Medical & Prescription History
              </h3>
              {prescLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : prescriptions.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                  No medical/prescription history found
                </p>
              ) : (
                <div className="space-y-4">
                  {prescriptions.map((presc) => (
                    <div key={presc._id} className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100">{presc.diagnosis}</p>
                          <p className="text-xs text-gray-400">
                            Prescribed by Dr. {presc.doctorId?.userId?.name || 'Unknown'} (
                            {presc.doctorId?.department?.name || 'General'})
                          </p>
                        </div>
                        <span className="text-xs text-gray-400 font-medium">
                          {new Date(presc.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {presc.medicines?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2 bg-blue-50/40 dark:bg-blue-900/10 p-2 rounded-lg">
                          {presc.medicines.map((m, i) => (
                            <span key={i} className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 text-xs">
                              {m.name} · {m.dosage} · {m.frequency} ({m.duration})
                            </span>
                          ))}
                        </div>
                      )}
                      {presc.treatmentNotes && (
                        <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                          <strong className="text-gray-700 dark:text-gray-300">Notes:</strong> {presc.treatmentNotes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminPatients
