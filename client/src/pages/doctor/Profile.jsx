import { useState, useEffect } from 'react'
import { FaCamera, FaSave, FaPlus, FaTrash, FaUpload } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import CameraModal from '../../components/CameraModal'

const DoctorProfile = () => {
  const { user, updateUser, fetchMe } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', bio: '', experience: '', consultationFee: '' })
  const [qualifications, setQualifications] = useState([])
  const [availability, setAvailability] = useState([])

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/auth/me')
      setProfile(data.profile)
      setForm({
        name: data.user.name || '',
        phone: data.user.phone || '',
        bio: data.profile?.bio || '',
        experience: data.profile?.experience || '',
        consultationFee: data.profile?.consultationFee || '',
      })
      setQualifications(data.profile?.qualification || [])
      setAvailability(data.profile?.availability || [])
    } catch {
      toast.error('Failed to load profile details')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/doctors/me/profile', {
        ...form,
        qualification: JSON.stringify(qualifications),
        availability: JSON.stringify(availability),
      })
      toast.success('Profile updated!')
      await fetchMe()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const saveProfileImage = async (base64) => {
    setUploading(true)
    try {
      const { data } = await api.post('/doctors/me/upload-picture', { profileImage: base64 })
      updateUser({ profileImage: data.profileImage })
      if (user?._id) {
        localStorage.setItem('profile_photo_doctor_' + user._id, base64)
      }
      toast.success('Profile picture updated!')
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = async () => {
      await saveProfileImage(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleCameraCapture = async (base64) => {
    await saveProfileImage(base64)
  }

  const addQualification = () =>
    setQualifications([...qualifications, { degree: '', institution: '', year: new Date().getFullYear() }])
  const removeQualification = (i) => setQualifications(qualifications.filter((_, idx) => idx !== i))
  const updateQual = (i, field, val) => {
    const q = [...qualifications]
    q[i][field] = val
    setQualifications(q)
  }
  const toggleDay = (i) => {
    const av = [...availability]
    av[i].isAvailable = !av[i].isAvailable
    setAvailability(av)
  }
  const updateTime = (i, field, val) => {
    const av = [...availability]
    av[i][field] = val
    setAvailability(av)
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )

  const cachedPhoto = user?._id ? localStorage.getItem('profile_photo_doctor_' + user._id) : null

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Profile</h1>
          <p className="text-gray-500 text-sm">Manage your professional information</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          <FaSave />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-6">
        <div className="relative">
          <img
            src={
              cachedPhoto ||
              user?.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.name || 'D'
              )}&size=100&background=2563eb&color=fff`
            }
            className="w-24 h-24 rounded-2xl object-cover shadow-lg border border-gray-100 dark:border-gray-800"
            alt="Profile"
          />
          <div className="absolute -bottom-2 -right-2 flex gap-1">
            <label
              className={`w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center cursor-pointer shadow-md hover:bg-primary-700 transition-colors ${
                uploading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              title="Upload Photo"
            >
              <FaUpload className="text-white text-xs" />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
            </label>
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="w-8 h-8 bg-teal-600 hover:bg-teal-700 rounded-xl flex items-center justify-center cursor-pointer shadow-md transition-colors"
              title="Capture Camera"
              disabled={uploading}
            >
              <FaCamera className="text-white text-xs" />
            </button>
          </div>
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{user?.name}</p>
          <p className="text-primary-600 font-medium">{profile?.specialization}</p>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* Basic Info */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="label">Full Name</label>
            <input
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
              placeholder="+1 234 567 8900"
            />
          </div>
          <div>
            <label className="label">Experience (years)</label>
            <input
              type="number"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Consultation Fee (₹)</label>
            <input
              type="number"
              value={form.consultationFee}
              onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="md:col-span-2">
            <label className="label">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="input-field resize-none"
              placeholder="Write a brief bio..."
            />
          </div>
        </div>
      </div>

      {/* Qualifications */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Qualifications</h2>
          <button
            onClick={addQualification}
            className="flex items-center gap-1 text-sm text-primary-600 hover:underline font-medium"
          >
            <FaPlus className="text-xs" /> Add
          </button>
        </div>
        <div className="space-y-3">
          {qualifications.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No qualifications added</p>
          ) : (
            qualifications.map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <div className="grid grid-cols-3 gap-3 flex-1">
                  <input
                    value={q.degree}
                    onChange={(e) => updateQual(i, 'degree', e.target.value)}
                    className="input-field text-sm"
                    placeholder="Degree (e.g. MBBS)"
                  />
                  <input
                    value={q.institution}
                    onChange={(e) => updateQual(i, 'institution', e.target.value)}
                    className="input-field text-sm"
                    placeholder="Institution"
                  />
                  <input
                    type="number"
                    value={q.year}
                    onChange={(e) => updateQual(i, 'year', e.target.value)}
                    className="input-field text-sm"
                    placeholder="Year"
                  />
                </div>
                <button
                  onClick={() => removeQualification(i)}
                  className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <FaTrash className="text-sm" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Availability */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Availability Schedule</h2>
        <div className="space-y-3">
          {availability.map((av, i) => (
            <div
              key={av.day}
              className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${
                av.isAvailable
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : 'bg-gray-50 dark:bg-gray-700'
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer min-w-32">
                <input
                  type="checkbox"
                  checked={av.isAvailable}
                  onChange={() => toggleDay(i)}
                  className="w-4 h-4 rounded text-primary-600"
                />
                <span className={`font-medium text-sm ${av.isAvailable ? 'text-green-700 dark:text-green-400' : 'text-gray-500'}`}>
                  {av.day}
                </span>
              </label>
              {av.isAvailable && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500">From</label>
                    <input
                      type="time"
                      value={av.startTime}
                      onChange={(e) => updateTime(i, 'startTime', e.target.value)}
                      className="input-field text-sm py-2 w-28"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500">To</label>
                    <input
                      type="time"
                      value={av.endTime}
                      onChange={(e) => updateTime(i, 'endTime', e.target.value)}
                      className="input-field text-sm py-2 w-28"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <CameraModal isOpen={cameraOpen} onClose={() => setCameraOpen(false)} onCapture={handleCameraCapture} />
    </div>
  )
}

export default DoctorProfile
