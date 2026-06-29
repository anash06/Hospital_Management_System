import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../../services/api'
import { FaHospital, FaEnvelope, FaArrowLeft } from 'react-icons/fa'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
      toast.success('Reset email sent! Check your inbox.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl backdrop-blur-sm mb-3">
            <FaHospital className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white">Forgot Password</h1>
          <p className="text-blue-200 mt-1">Enter your email to reset your password</p>
        </div>
        <div className="glass-card bg-white/10 backdrop-blur-xl border-white/20">
          {sent ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaEnvelope className="text-green-400 text-2xl" />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">Email Sent!</h3>
              <p className="text-blue-200 text-sm">Check your inbox for the password reset link. It expires in 10 minutes.</p>
              <Link to="/login" className="inline-flex items-center gap-2 mt-6 text-white hover:underline text-sm">
                <FaArrowLeft className="text-xs" /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-1.5">Email Address</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300 text-sm" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                    placeholder="your@email.com" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-white text-primary-700 font-bold py-3 rounded-xl hover:bg-blue-50 transition-all disabled:opacity-60">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <p className="text-center">
                <Link to="/login" className="text-blue-200 hover:text-white text-sm flex items-center justify-center gap-2 transition-colors">
                  <FaArrowLeft className="text-xs" /> Back to Login
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
