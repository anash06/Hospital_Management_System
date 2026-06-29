import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-toastify'
import {
  FaHospital, FaUser, FaEnvelope, FaLock, FaPhone,
  FaEye, FaEyeSlash, FaExclamationCircle,
} from 'react-icons/fa'

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', age: '', gender: '', bloodGroup: '',
  })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const { register }          = useAuth()
  const navigate              = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const user = await register({
        name:       form.name.trim(),
        email:      form.email.trim().toLowerCase(),
        password:   form.password,
        phone:      form.phone,
        age:        form.age,
        gender:     form.gender,
        bloodGroup: form.bloodGroup,
      })
      toast.success('Account created successfully! Welcome to HMS Hospital.')
      navigate('/patient/dashboard', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const h = (e) => {
    setError('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const inputCls = 'w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all'
  const labelCls = 'block text-sm font-medium text-blue-200 mb-1.5'

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-2xl">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl backdrop-blur-sm mb-3 shadow-lg">
            <FaHospital className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-blue-200 mt-1">Join HMS Hospital as a Patient</p>
        </div>

        {/* Card */}
        <div className="glass-card bg-white/10 backdrop-blur-xl border-white/20">

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 mb-5 text-sm">
              <FaExclamationCircle className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Full Name */}
              <div>
                <label className={labelCls}>Full Name *</label>
                <div className="relative">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input name="name" required value={form.name} onChange={h}
                    className={`${inputCls} pl-10`} placeholder="John Doe"
                    autoComplete="name" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className={labelCls}>Email Address *</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input name="email" type="email" required value={form.email} onChange={h}
                    className={`${inputCls} pl-10`} placeholder="john@example.com"
                    autoComplete="email" />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className={labelCls}>Phone Number</label>
                <div className="relative">
                  <FaPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input name="phone" value={form.phone} onChange={h}
                    className={`${inputCls} pl-10`} placeholder="+1 234 567 8900"
                    autoComplete="tel" />
                </div>
              </div>

              {/* Age */}
              <div>
                <label className={labelCls}>Age</label>
                <input name="age" type="number" min="1" max="120" value={form.age} onChange={h}
                  className={inputCls} placeholder="25" />
              </div>

              {/* Gender */}
              <div>
                <label className={labelCls}>Gender</label>
                <select name="gender" value={form.gender} onChange={h} className={inputCls}>
                  <option value="" className="text-gray-900">Select Gender</option>
                  <option value="male"   className="text-gray-900">Male</option>
                  <option value="female" className="text-gray-900">Female</option>
                  <option value="other"  className="text-gray-900">Other</option>
                </select>
              </div>

              {/* Blood Group */}
              <div>
                <label className={labelCls}>Blood Group</label>
                <select name="bloodGroup" value={form.bloodGroup} onChange={h} className={inputCls}>
                  <option value="" className="text-gray-900">Select Blood Group</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => (
                    <option key={g} value={g} className="text-gray-900">{g}</option>
                  ))}
                </select>
              </div>

              {/* Password */}
              <div>
                <label className={labelCls}>Password *</label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input name="password" type={showPwd ? 'text' : 'password'} required
                    value={form.password} onChange={h}
                    className={`${inputCls} pl-10 pr-12`} placeholder="Min. 6 characters"
                    autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white">
                    {showPwd ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className={labelCls}>Confirm Password *</label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input name="confirmPassword" type={showPwd ? 'text' : 'password'} required
                    value={form.confirmPassword} onChange={h}
                    className={`${inputCls} pl-10`} placeholder="Confirm password"
                    autoComplete="new-password" />
                </div>
              </div>

            </div>

            <button type="submit" disabled={loading}
              className="w-full mt-6 bg-white text-primary-700 font-bold py-3 rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg active:scale-95 disabled:opacity-60">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-blue-200 text-sm mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-semibold hover:underline">Sign In</Link>
          </p>
        </div>

      </div>
    </div>
  )
}

export default Register
