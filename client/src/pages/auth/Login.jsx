import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-toastify'
import { FaHospital, FaEye, FaEyeSlash, FaEnvelope, FaLock, FaExclamationCircle } from 'react-icons/fa'

const Login = () => {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const { login }             = useAuth()
  const navigate              = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email.trim().toLowerCase(), form.password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(`/${user.role}/dashboard`, { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please try again.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl backdrop-blur-sm mb-4 shadow-lg">
            <FaHospital className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-white">HMS Hospital</h1>
          <p className="text-blue-200 mt-1">Professional Healthcare Management</p>
        </div>

        {/* Card */}
        <div className="glass-card bg-white/10 backdrop-blur-xl border-white/20">
          <h2 className="text-xl font-bold text-white mb-6">Sign in to your account</h2>

          {/* Inline error banner */}
          {error && (
            <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 mb-4 text-sm">
              <FaExclamationCircle className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-1.5">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                <input
                  type="email" required
                  value={form.email}
                  onChange={(e) => { setError(''); setForm({ ...form, email: e.target.value }) }}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-200 mb-1.5">Password</label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                <input
                  type={showPwd ? 'text' : 'password'} required
                  value={form.password}
                  onChange={(e) => { setError(''); setForm({ ...form, password: e.target.value }) }}
                  className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition-colors"
                >
                  {showPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>


            <button
              type="submit" disabled={loading}
              className="w-full bg-white text-primary-700 font-bold py-3 rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-blue-200 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-white font-semibold hover:underline">Register as Patient</Link>
          </p>
          <p className="text-center text-blue-200 text-sm mt-2">
            <Link to="/" className="hover:text-white transition-colors">← Back to Home</Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-xl text-xs text-blue-200 space-y-1">
          <p className="font-semibold text-white mb-1">Demo Credentials:</p>
          <p>Admin &nbsp;&nbsp;: admin@hms.com &nbsp;/ admin123</p>
          <p>Doctor &nbsp;: doctor@hms.com / doctor123</p>
          <p>Patient: patient@hms.com / patient123</p>
        </div>

      </div>
    </div>
  )
}

export default Login
