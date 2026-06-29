import { useState, useEffect } from 'react'
import { FaRupeeSign, FaDownload, FaFileInvoice, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import StatusBadge from '../../components/StatusBadge'

const PatientPayments = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 })

  useEffect(() => { fetchPayments() }, [])

  const fetchPayments = async () => {
    try {
      const { data } = await api.get('/payments/history')
      const pays = data.payments || []
      setPayments(pays)
      setStats({
        total: pays.reduce((acc, p) => acc + (p.paymentStatus === 'completed' ? p.amount : 0), 0),
        completed: pays.filter(p => p.paymentStatus === 'completed').length,
        pending: pays.filter(p => p.paymentStatus === 'pending').length,
      })
    } catch { toast.error('Failed to load payment history') }
    finally { setLoading(false) }
  }

  const statusIcon = (s) => {
    if (s === 'completed') return <FaCheckCircle className="text-green-500" />
    if (s === 'failed') return <FaTimesCircle className="text-red-500" />
    return <FaClock className="text-yellow-500" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Payments</h1>
          <p className="text-gray-500 text-sm">Your payment history and invoices</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'Total Spent', val: `₹${stats.total.toLocaleString()}`, icon: FaRupeeSign, color: 'bg-green-500' },
          { label: 'Completed Payments', val: stats.completed, icon: FaCheckCircle, color: 'bg-blue-500' },
          { label: 'Pending Payments', val: stats.pending, icon: FaClock, color: 'bg-yellow-500' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-14 h-14 ${s.color} rounded-2xl flex items-center justify-center shadow-lg`}>
              <s.icon className="text-white text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{s.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Payment list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : payments.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FaRupeeSign className="text-5xl mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No payment records</p>
          <p className="text-sm mt-1">Your payment history will appear here after your appointments.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => (
            <div key={p._id} className="card hover:shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaFileInvoice className="text-green-600 dark:text-green-400 text-xl" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900 dark:text-gray-100">{p.invoiceNumber}</p>
                      <StatusBadge status={p.paymentStatus} />
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {p.appointmentId ? `Dr. ${p.appointmentId?.doctorId?.userId?.name || 'Unknown'}` : p.description || 'Consultation Payment'}
                    </p>
                    <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">₹{p.amount}</p>
                    <p className="text-xs text-gray-400 capitalize">{p.paymentMethod}</p>
                  </div>
                  <button
                    onClick={() => toast.info('PDF invoice download coming soon!')}
                    className="p-2.5 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-500 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                    title="Download Invoice"
                  >
                    <FaDownload />
                  </button>
                </div>
              </div>
              {p.transactionId && (
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-400">Transaction ID: <span className="font-mono text-gray-600 dark:text-gray-300">{p.transactionId}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientPayments
