import { useState, useEffect } from 'react'
import { FaCamera, FaSave, FaPlus, FaTrash, FaLock } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const PatientProfile = () => {
  const { user, updateUser, fetchMe } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('personal')
  const [form, setForm] = useState({
    name: '', phone: '', age: '', gender: '', bloodGroup: '',
    street: '', city: '', state: '', zipCode: '', country: '',
    emergencyName: '', emergencyPhone: '', emergencyRelationship: '',
  })
  const [allergies, setAllergies] = useState([])
  const [newAllergy, setNewAllergy] = useState('')
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  useEffect(() => { fetchProfile() }, [])

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/me')
      const u = data.user; const p = data.profile
      setForm({
        name: u.name || '', phone: u.phone || '',
        age: p?.age || '', gender: p?.gender || '', bloodGroup: p?.bloodGroup || '',
        street: p?.address?.street || '', city: p?.address?.city || '',
        state: p?.address?.state || '', zipCode: p?.address?.zipCode || '', country: p?.address?.country || '',
        emergencyName: p?.emergencyContact?.name || '',
        emergencyPhone: p?.emergencyContact?.phone || '',
        emergencyRelationship: p?.emergencyContact?.relationship || '',
      })
      setAllergies(p?.allergies || [])
    } catch { toast.error('Failed to load profile') }
    finally { setLoading(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/patients/me/profile', {
        name: form.name, phone: form.phone, age: form.age, gender: form.gender, bloodGroup: form.bloodGroup,
        address: { street: form.street, city: form.city, state: form.state, zipCode: form.zipCode, country: form.country },
        emergencyContact: { name: form.emergencyName, phone: form.emergencyPhone, relationship: form.emergencyRelationship },
        allergies,
      })
      toast.success('Profile updated!')
      await fetchMe()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') }
    finally { setSaving(false) }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return
    const fd = new FormData(); fd.append('profileImage', file)
    setUploading(true)
    try {
      const { data } = await api.post('/patients/me/upload-picture', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser({ profileImage: data.profileImage })
      toast.success('Profile picture updated!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwdForm.newPassword !== pwdForm.confirmPassword) return toast.error('Passwords do not match')
    try {
      await api.put('/auth/change-password', { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword })
      toast.success('Password changed successfully!')
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password') }
  }

  const addAllergy = () => { if (newAllergy.trim()) { setAllergies([...allergies, newAllergy.trim()]); setNewAllergy('') } }
  const h = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const tabs = [
    { id: 'personal', label: 'Personal Info' },
    { id: 'address', label: 'Address' },
    { id: 'emergency', label: 'Emergency Contact' },
    { id: 'medical', label: 'Medical Info' },
    { id: 'security', label: 'Security' },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div><h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Profile</h1>
          <p className="text-gray-500 text-sm">Manage your personal information</p></div>
        {activeTab !== 'security' && (
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            <FaSave />{saving ? 'Saving...' : 'Save Changes'}
          </button>
        )}
      </div>

      {/* Avatar card */}
      <div className="card flex items-center gap-6">
        <div className="relative">
          <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'P')}&size=100&background=10b981&color=fff`}
            className="w-24 h-24 rounded-2xl object-cover shadow-lg" alt="Profile" />
          <label className={`absolute -bottom-2 -right-2 w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center cursor-pointer shadow-md hover:bg-primary-700 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <FaCamera className="text-white text-xs" />
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
          </label>
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{user?.name}</p>
          <p className="text-gray-400 text-sm">{user?.email}</p>
          <p className="text-gray-400 text-sm">{user?.phone}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === t.id ? 'bg-primary-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Personal Info */}
      {activeTab === 'personal' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="label">Full Name</label><input name="name" value={form.name} onChange={h} className="input-field" /></div>
            <div><label className="label">Phone Number</label><input name="phone" value={form.phone} onChange={h} className="input-field" /></div>
            <div><label className="label">Age</label><input name="age" type="number" value={form.age} onChange={h} className="input-field" /></div>
            <div>
              <label className="label">Gender</label>
              <select name="gender" value={form.gender} onChange={h} className="input-field">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Blood Group</label>
              <select name="bloodGroup" value={form.bloodGroup} onChange={h} className="input-field">
                <option value="">Select Blood Group</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Address */}
      {activeTab === 'address' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Address Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2"><label className="label">Street Address</label><input name="street" value={form.street} onChange={h} className="input-field" placeholder="123 Main St" /></div>
            <div><label className="label">City</label><input name="city" value={form.city} onChange={h} className="input-field" /></div>
            <div><label className="label">State</label><input name="state" value={form.state} onChange={h} className="input-field" /></div>
            <div><label className="label">ZIP Code</label><input name="zipCode" value={form.zipCode} onChange={h} className="input-field" /></div>
            <div><label className="label">Country</label><input name="country" value={form.country} onChange={h} className="input-field" /></div>
          </div>
        </div>
      )}

      {/* Emergency Contact */}
      {activeTab === 'emergency' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Emergency Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="label">Contact Name</label><input name="emergencyName" value={form.emergencyName} onChange={h} className="input-field" placeholder="Jane Doe" /></div>
            <div><label className="label">Contact Phone</label><input name="emergencyPhone" value={form.emergencyPhone} onChange={h} className="input-field" /></div>
            <div><label className="label">Relationship</label><input name="emergencyRelationship" value={form.emergencyRelationship} onChange={h} className="input-field" placeholder="Spouse, Parent, etc." /></div>
          </div>
        </div>
      )}

      {/* Medical Info */}
      {activeTab === 'medical' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Medical Information</h2>
          <div>
            <label className="label">Known Allergies</label>
            <div className="flex gap-2 mb-3">
              <input value={newAllergy} onChange={(e) => setNewAllergy(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                className="input-field flex-1" placeholder="Type an allergy and press Enter or click Add" />
              <button type="button" onClick={addAllergy} className="btn-primary px-4"><FaPlus /></button>
            </div>
            {allergies.length === 0 ? (
              <p className="text-gray-400 text-sm">No allergies added</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allergies.map((a, i) => (
                  <span key={i} className="flex items-center gap-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-3 py-1.5 rounded-full text-sm font-medium">
                    {a}
                    <button onClick={() => setAllergies(allergies.filter((_, idx) => idx !== i))} className="hover:text-red-900 transition-colors">
                      <FaTrash className="text-xs" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Security */}
      {activeTab === 'security' && (
        <div className="card max-w-md">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <FaLock className="text-primary-600" /> Change Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div><label className="label">Current Password</label><input type="password" required value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} className="input-field" /></div>
            <div><label className="label">New Password</label><input type="password" required value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} className="input-field" placeholder="Min. 6 characters" /></div>
            <div><label className="label">Confirm New Password</label><input type="password" required value={pwdForm.confirmPassword} onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} className="input-field" /></div>
            <button type="submit" className="btn-primary w-full">Update Password</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default PatientProfile
