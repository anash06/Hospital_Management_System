import { useState, useEffect } from 'react'
import { FaPlus, FaSearch, FaEdit, FaTrash, FaEye, FaCamera, FaUpload } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'
import CameraModal from '../../components/CameraModal'

const DoctorForm = ({ initial, onSubmit, loading, departments }) => {
  const [form, setForm] = useState(
    initial || {
      name: '',
      email: '',
      password: '',
      phone: '',
      specialization: '',
      department: '',
      experience: '',
      consultationFee: '',
      bio: '',
      profileImage: '',
    }
  )
  const [cameraOpen, setCameraOpen] = useState(false)

  const h = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setForm({ ...form, profileImage: reader.result })
    }
    reader.readAsDataURL(file)
  }

  const cachedAvatarKey = initial?.userId ? 'profile_photo_doctor_' + initial.userId : ''
  const displayAvatar = form.profileImage || (cachedAvatarKey ? localStorage.getItem(cachedAvatarKey) : '') || '';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(form)
      }}
      className="space-y-4"
    >
      {/* Profile Picture Uploader & Camera Capture */}
      <div className="flex flex-col items-center gap-3 col-span-2 mb-2 bg-gray-50 dark:bg-gray-800/40 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/50">
        <img
          src={displayAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'D')}&background=2563eb&color=fff&size=100`}
          className="w-24 h-24 rounded-2xl object-cover border-2 border-white dark:border-gray-700 shadow-md"
          alt="Doctor Avatar"
        />
        <div className="flex gap-2">
          <label className="px-3 py-1.5 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-200 cursor-pointer transition-colors shadow-sm">
            Upload File
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="px-3 py-1.5 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-1 transition-colors shadow-sm"
          >
            <FaCamera className="text-[10px]" /> Capture Camera
          </button>
          {form.profileImage && (
            <button
              type="button"
              onClick={() => setForm({ ...form, profileImage: '' })}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name *</label>
          <input
            name="name"
            required
            value={form.name}
            onChange={h}
            className="input-field"
            placeholder="Dr. John Smith"
          />
        </div>
        <div>
          <label className="label">Email *</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={h}
            className="input-field"
            placeholder="doctor@hospital.com"
          />
        </div>
        {!initial && (
          <div>
            <label className="label">Password *</label>
            <input
              name="password"
              type="password"
              required
              value={form.password}
              onChange={h}
              className="input-field"
              placeholder="Min 6 chars"
            />
          </div>
        )}
        <div>
          <label className="label">Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={h}
            className="input-field"
            placeholder="+1 234 567 8900"
          />
        </div>
        <div>
          <label className="label">Specialization *</label>
          <input
            name="specialization"
            required
            value={form.specialization}
            onChange={h}
            className="input-field"
            placeholder="Cardiologist"
          />
        </div>
        <div>
          <label className="label">Department</label>
          <select name="department" value={form.department} onChange={h} className="input-field">
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Experience (years)</label>
          <input
            name="experience"
            type="number"
            value={form.experience}
            onChange={h}
            className="input-field"
            placeholder="5"
          />
        </div>
        <div>
          <label className="label">Consultation Fee (₹)</label>
          <input
            name="consultationFee"
            type="number"
            value={form.consultationFee}
            onChange={h}
            className="input-field"
            placeholder="100"
          />
        </div>
      </div>
      <div>
        <label className="label">Bio</label>
        <textarea
          name="bio"
          rows={3}
          value={form.bio}
          onChange={h}
          className="input-field resize-none"
          placeholder="Doctor's bio..."
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Saving...' : initial ? 'Update Doctor' : 'Add Doctor'}
      </button>

      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(base64) => setForm({ ...form, profileImage: base64 })}
      />
    </form>
  )
}

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editDoc, setEditDoc] = useState(null)
  const [viewDoc, setViewDoc] = useState(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchDoctors()
    fetchDepartments()
  }, [page, search])

  const fetchDoctors = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/doctors?page=${page}&limit=10&search=${search}`)
      setDoctors(data.doctors || [])
      setTotalPages(data.pages || 1)
    } catch {
      toast.error('Failed to load doctors')
    } finally {
      setLoading(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments')
      setDepartments(data.departments || [])
    } catch {}
  }

  const handleAdd = async (form) => {
    setSaving(true)
    try {
      const { data } = await api.post('/doctors', form)
      toast.success('Doctor added successfully!')
      if (form.profileImage && data.doctor?.userId?._id) {
        localStorage.setItem('profile_photo_doctor_' + data.doctor.userId._id, form.profileImage)
      }
      setModalOpen(false)
      fetchDoctors()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add doctor')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (form) => {
    setSaving(true)
    try {
      const { data } = await api.put(`/doctors/${editDoc._id}`, form)
      toast.success('Doctor updated!')
      if (form.profileImage && editDoc.userId?._id) {
        localStorage.setItem('profile_photo_doctor_' + editDoc.userId._id, form.profileImage)
      }
      setEditDoc(null)
      fetchDoctors()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const target = doctors.find((d) => d._id === id)
    if (!confirm('Delete this doctor?')) return
    try {
      await api.delete(`/doctors/${id}`)
      if (target?.userId?._id) {
        localStorage.removeItem('profile_photo_doctor_' + target.userId._id)
      }
      toast.success('Doctor deleted')
      fetchDoctors()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Doctors</h1>
          <p className="text-gray-500 text-sm">Manage all hospital doctors</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <FaPlus />
          <span>Add Doctor</span>
        </button>
      </div>

      {/* Search */}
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
            placeholder="Search doctors by name..."
          />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Doctor</th>
                <th className="table-th">Specialization</th>
                <th className="table-th">Department</th>
                <th className="table-th">Experience</th>
                <th className="table-th">Fee</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-12">
                    <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : doctors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-12 text-gray-400">
                    No doctors found
                  </td>
                </tr>
              ) : (
                doctors.map((doc) => {
                  const cachedPhoto = doc.userId?._id ? localStorage.getItem('profile_photo_doctor_' + doc.userId._id) : null
                  return (
                    <tr key={doc._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              cachedPhoto ||
                              doc.userId?.profileImage ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                doc.userId?.name || 'D'
                              )}&background=2563eb&color=fff`
                            }
                            className="w-10 h-10 rounded-full object-cover"
                            alt=""
                          />
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">{doc.userId?.name}</p>
                            <p className="text-xs text-gray-400">{doc.userId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td font-medium text-primary-600">{doc.specialization}</td>
                      <td className="table-td">{doc.department?.name || '—'}</td>
                      <td className="table-td">{doc.experience} yrs</td>
                      <td className="table-td font-semibold text-green-600">₹{doc.consultationFee}</td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setViewDoc(doc)}
                            className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => setEditDoc(doc)}
                            className="p-2 text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(doc._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Doctor" size="lg">
        <DoctorForm onSubmit={handleAdd} loading={saving} departments={departments} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editDoc} onClose={() => setEditDoc(null)} title="Edit Doctor" size="lg">
        {editDoc && (
          <DoctorForm
            initial={{
              name: editDoc.userId?.name,
              email: editDoc.userId?.email,
              phone: editDoc.userId?.phone,
              specialization: editDoc.specialization,
              department: editDoc.department?._id || '',
              experience: editDoc.experience,
              consultationFee: editDoc.consultationFee,
              bio: editDoc.bio,
              userId: editDoc.userId?._id,
              profileImage: editDoc.userId?.profileImage || '',
            }}
            onSubmit={handleEdit}
            loading={saving}
            departments={departments}
          />
        )}
      </Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewDoc} onClose={() => setViewDoc(null)} title="Doctor Details">
        {viewDoc && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={
                  (viewDoc.userId?._id ? localStorage.getItem('profile_photo_doctor_' + viewDoc.userId._id) : null) ||
                  viewDoc.userId?.profileImage ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    viewDoc.userId?.name || 'D'
                  )}&background=2563eb&color=fff&size=80`
                }
                className="w-20 h-20 rounded-2xl object-cover"
                alt=""
              />
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{viewDoc.userId?.name}</h3>
                <p className="text-primary-600 font-medium">{viewDoc.specialization}</p>
                <p className="text-gray-400 text-sm">{viewDoc.userId?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Department</p>
                <p className="font-semibold">{viewDoc.department?.name || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Experience</p>
                <p className="font-semibold">{viewDoc.experience} years</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Consultation Fee</p>
                <p className="font-semibold text-green-600">₹{viewDoc.consultationFee}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Phone</p>
                <p className="font-semibold">{viewDoc.userId?.phone || 'N/A'}</p>
              </div>
            </div>
            {viewDoc.bio && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 text-sm">
                <p className="text-gray-400 text-xs mb-1">Bio</p>
                <p>{viewDoc.bio}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminDoctors
