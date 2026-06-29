import { useState, useEffect } from 'react'
import { FaPlus, FaEdit, FaTrash, FaBuilding } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'

const DeptForm = ({ initial, onSubmit, loading }) => {
  const [form, setForm] = useState(initial || { name:'', description:'', icon:'hospital' })
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div><label className="label">Department Name *</label><input required value={form.name} onChange={(e) => setForm({...form,name:e.target.value})} className="input-field" placeholder="e.g. Cardiology" /></div>
      <div><label className="label">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm({...form,description:e.target.value})} className="input-field resize-none" placeholder="Describe this department..." /></div>
      <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Saving...' : initial ? 'Update Department' : 'Add Department'}</button>
    </form>
  )
}

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editDept, setEditDept] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchDepartments() }, [])

  const fetchDepartments = async () => {
    try { const { data } = await api.get('/departments'); setDepartments(data.departments || []) }
    catch { toast.error('Failed to load departments') }
    finally { setLoading(false) }
  }

  const handleAdd = async (form) => {
    setSaving(true)
    try { await api.post('/departments', form); toast.success('Department created!'); setModalOpen(false); fetchDepartments() }
    catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleEdit = async (form) => {
    setSaving(true)
    try { await api.put(`/departments/${editDept._id}`, form); toast.success('Department updated!'); setEditDept(null); fetchDepartments() }
    catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this department?')) return
    try { await api.delete(`/departments/${id}`); toast.success('Deleted!'); fetchDepartments() }
    catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Departments</h1><p className="text-gray-500 text-sm">Manage hospital departments</p></div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2"><FaPlus /><span>Add Department</span></button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {departments.length === 0 ? (
            <div className="col-span-3 text-center py-12 text-gray-400">
              <FaBuilding className="text-5xl mx-auto mb-3 text-gray-300" />
              <p>No departments yet. Add your first department!</p>
            </div>
          ) : departments.map((dept) => (
            <div key={dept._id} className="card hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                  <FaBuilding className="text-primary-600 text-xl" />
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditDept(dept)} className="p-2 text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"><FaEdit /></button>
                  <button onClick={() => handleDelete(dept._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><FaTrash /></button>
                </div>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{dept.name}</h3>
              <p className="text-gray-400 text-sm mt-1 leading-relaxed">{dept.description || 'No description'}</p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500"><span className="font-semibold text-primary-600">{dept.doctorCount || 0}</span> Doctors</span>
                {dept.isActive ? <span className="badge bg-green-100 text-green-700">Active</span> : <span className="badge bg-gray-100 text-gray-600">Inactive</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Department">
        <DeptForm onSubmit={handleAdd} loading={saving} />
      </Modal>
      <Modal isOpen={!!editDept} onClose={() => setEditDept(null)} title="Edit Department">
        {editDept && <DeptForm initial={editDept} onSubmit={handleEdit} loading={saving} />}
      </Modal>
    </div>
  )
}

export default AdminDepartments
