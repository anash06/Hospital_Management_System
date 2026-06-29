import { useState, useEffect } from 'react'
import { FaRupeeSign } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'

const AdminPayments = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => { fetchPayments() }, [page, statusFilter])

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/payments?page=${page}&limit=10&status=${statusFilter}`)
      setPayments(data.payments || []); setTotalPages(data.pages || 1)
    } catch { toast.error('Failed to load payments') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Payments</h1><p className="text-gray-500 text-sm">All payment transactions</p></div>

      <div className="card flex gap-3">
        {['','completed','pending','failed','refunded'].map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Invoice #</th>
                <th className="table-th">Patient</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Method</th>
                <th className="table-th">Status</th>
                <th className="table-th">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan={6} className="table-td text-center py-12">
                  <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                </td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={6} className="table-td text-center py-12 text-gray-400">
                  <FaRupeeSign className="text-4xl mx-auto mb-3 text-gray-300" />
                  No payments found
                </td></tr>
              ) : payments.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="table-td"><span className="font-mono text-xs text-gray-600 dark:text-gray-400">{p.invoiceNumber}</span></td>
                  <td className="table-td">
                    <p className="font-medium">{p.patientId?.userId?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-400">{p.patientId?.userId?.email}</p>
                  </td>
                  <td className="table-td"><span className="font-bold text-green-600 text-lg">₹{p.amount}</span></td>
                  <td className="table-td capitalize"><span className="badge bg-blue-100 text-blue-700">{p.paymentMethod}</span></td>
                  <td className="table-td"><StatusBadge status={p.paymentStatus} /></td>
                  <td className="table-td">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
      </div>
    </div>
  )
}

export default AdminPayments
