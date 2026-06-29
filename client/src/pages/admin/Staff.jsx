import { useState, useEffect } from 'react'
import { FaPlus, FaSearch, FaEdit, FaTrash, FaEye, FaUsersCog, FaCamera } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'
import CameraModal from '../../components/CameraModal'

const StaffForm = ({ initial, onSubmit, loading, departments }) => {
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name || '',
          email: initial.email || '',
          phone: initial.phone || '',
          role: initial.role || 'Nurse',
          department: initial.department?._id || '',
          salary: initial.salary || '',
          joiningDate: initial.joiningDate ? new Date(initial.joiningDate).toISOString().split('T')[0] : '',
          status: initial.status || 'Active',
          profileImage: localStorage.getItem('profile_photo_staff_' + initial.email.toLowerCase()) || initial.profileImage || '',
        }
      : {
          name: '',
          email: '',
          phone: '',
          role: 'Nurse',
          department: '',
          salary: '',
          joiningDate: new Date().toISOString().split('T')[0],
          status: 'Active',
          profileImage: '',
        }
  )

  const [cameraOpen, setCameraOpen] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setForm({ ...form, profileImage: reader.result })
    }
    reader.readAsDataURL(file)
  }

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
          src={form.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'S')}&background=3b82f6&color=fff&size=100`}
          className="w-24 h-24 rounded-2xl object-cover border-2 border-white dark:border-gray-700 shadow-md"
          alt="Staff Avatar"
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
            onChange={handleChange}
            className="input-field"
            placeholder="Jane Doe"
          />
        </div>
        <div>
          <label className="label">Email *</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="input-field"
            placeholder="staff@hospital.com"
          />
        </div>
        <div>
          <label className="label">Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            className="input-field"
            placeholder="+1 234 567 8900"
          />
        </div>
        <div>
          <label className="label">Role *</label>
          <select name="role" required value={form.role} onChange={handleChange} className="input-field">
            {['Nurse', 'Receptionist', 'Pharmacist', 'Technician', 'HR', 'Other'].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Department</label>
          <select name="department" value={form.department} onChange={handleChange} className="input-field">
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Monthly Salary (₹)</label>
          <input
            name="salary"
            type="number"
            value={form.salary}
            onChange={handleChange}
            className="input-field"
            placeholder="35000"
          />
        </div>
        <div>
          <label className="label">Joining Date</label>
          <input
            name="joiningDate"
            type="date"
            value={form.joiningDate}
            onChange={handleChange}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" value={form.status} onChange={handleChange} className="input-field">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Saving...' : initial ? 'Update Staff Profile' : 'Add Staff Member'}
      </button>

      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(base64) => setForm({ ...form, profileImage: base64 })}
      />
    </form>
  )
}

const AdminStaff = () => {
  const [staff, setStaff] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editStaff, setEditStaff] = useState(null)
  const [viewStaff, setViewStaff] = useState(null)
  const [saving, setSaving] = useState(false)

  // Filtering & Pagination
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchStaff()
    fetchDepartments()
  }, [page, search, deptFilter, roleFilter])

  const fetchStaff = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(
        `/staff?page=${page}&limit=10&search=${search}&department=${deptFilter}&role=${roleFilter}`
      )
      setStaff(data.staff || [])
      setTotalPages(data.pages || 1)
    } catch {
      toast.error('Failed to load staff details')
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
      const { data } = await api.post('/staff', form)
      toast.success('Staff member registered successfully!')
      if (form.profileImage) {
        localStorage.setItem('profile_photo_staff_' + form.email.toLowerCase(), form.profileImage)
      }
      setAddModalOpen(false)
      fetchStaff()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add staff member')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (form) => {
    setSaving(true)
    try {
      const { data } = await api.put(`/staff/${editStaff._id}`, form)
      toast.success('Staff profile updated successfully!')
      if (form.profileImage) {
        localStorage.setItem('profile_photo_staff_' + form.email.toLowerCase(), form.profileImage)
      } else {
        localStorage.removeItem('profile_photo_staff_' + form.email.toLowerCase())
      }
      setEditStaff(null)
      fetchStaff()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update staff member')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const target = staff.find((s) => s._id === id)
    if (!confirm('Are you sure you want to delete this staff member?')) return
    try {
      await api.delete(`/staff/${id}`)
      if (target?.email) {
        localStorage.removeItem('profile_photo_staff_' + target.email.toLowerCase())
      }
      toast.success('Staff member deleted successfully')
      fetchStaff()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete staff member')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Staff Members</h1>
          <p className="text-gray-500 text-sm">Manage all hospital administrative and medical staff details (no login credentials required)</p>
        </div>
        <button onClick={() => setAddModalOpen(true)} className="btn-primary flex items-center gap-2">
          <FaPlus />
          <span>Add Staff</span>
        </button>
      </div>

      {/* Filters and Search */}
      <div className="card grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="input-field pl-10"
            placeholder="Search staff by name or email..."
          />
        </div>
        <div>
          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value)
              setPage(1)
            }}
            className="input-field"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value)
              setPage(1)
            }}
            className="input-field"
          >
            <option value="">All Roles</option>
            {['Nurse', 'Receptionist', 'Pharmacist', 'Technician', 'HR', 'Other'].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Staff Member</th>
                <th className="table-th">Role</th>
                <th className="table-th">Department</th>
                <th className="table-th">Monthly Salary</th>
                <th className="table-th">Joining Date</th>
                <th className="table-th">Status</th>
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
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-td text-center py-12 text-gray-400">
                    <FaUsersCog className="text-4xl mx-auto mb-3 text-gray-300" />
                    <p>No staff members found</p>
                  </td>
                </tr>
              ) : (
                staff.map((s) => {
                  const cachedPhoto = localStorage.getItem('profile_photo_staff_' + s.email.toLowerCase())
                  return (
                    <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              cachedPhoto ||
                              s.profileImage ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                s.name || 'S'
                              )}&background=3b82f6&color=fff`
                            }
                            className="w-10 h-10 rounded-full object-cover"
                            alt=""
                          />
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">{s.name}</p>
                            <p className="text-xs text-gray-400">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td">
                        <span className="badge bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-semibold">
                          {s.role}
                        </span>
                      </td>
                      <td className="table-td">{s.department?.name || '—'}</td>
                      <td className="table-td font-semibold text-green-600">₹{s.salary}</td>
                      <td className="table-td">{new Date(s.joiningDate).toLocaleDateString()}</td>
                      <td className="table-td">
                        <span
                          className={`badge font-bold ${
                            s.status === 'Active'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setViewStaff(s)}
                            className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => setEditStaff(s)}
                            className="p-2 text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors"
                            title="Edit Profile"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(s._id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete Member"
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

      {/* Add Staff Modal */}
      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Register New Staff Member">
        <StaffForm onSubmit={handleAdd} loading={saving} departments={departments} />
      </Modal>

      {/* Edit Staff Modal */}
      <Modal isOpen={!!editStaff} onClose={() => setEditStaff(null)} title="Edit Staff Profile">
        {editStaff && <StaffForm initial={editStaff} onSubmit={handleEdit} loading={saving} departments={departments} />}
      </Modal>

      {/* View Details Modal */}
      <Modal isOpen={!!viewStaff} onClose={() => setViewStaff(null)} title="Staff Member Details">
        {viewStaff && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={
                  localStorage.getItem('profile_photo_staff_' + viewStaff.email.toLowerCase()) ||
                  viewStaff.profileImage ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    viewStaff.name || 'S'
                  )}&background=3b82f6&color=fff&size=80`
                }
                className="w-20 h-20 rounded-2xl object-cover"
                alt=""
              />
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{viewStaff.name}</h3>
                <p className="text-gray-400 text-sm">{viewStaff.email}</p>
                <p className="text-gray-400 text-sm">{viewStaff.phone || 'No phone provided'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Designated Role', viewStaff.role],
                ['Department', viewStaff.department?.name || 'Unassigned'],
                ['Monthly Salary', `₹${viewStaff.salary}`],
                ['Joined Date', new Date(viewStaff.joiningDate).toLocaleDateString()],
                ['Status', viewStaff.status],
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{label}</p>
                  <p className="font-semibold">{val}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminStaff
