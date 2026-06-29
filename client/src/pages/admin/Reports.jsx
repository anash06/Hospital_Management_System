import { useState, useEffect } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { FaDownload, FaChartBar } from 'react-icons/fa'
import api from '../../services/api'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler)

const AdminReports = () => {
  const [report, setReport] = useState([])
  const [period, setPeriod] = useState('monthly')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchReport() }, [period])

  const fetchReport = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/admin/reports/revenue?period=${period}`)
      setReport(data.report || [])
    } catch {}
    finally { setLoading(false) }
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const barData = {
    labels: report.map(r => months[(r._id.month || 1) - 1]),
    datasets: [
      { label: 'Revenue (INR)', data: report.map(r => r.revenue), backgroundColor: 'rgba(37,99,235,0.8)', borderRadius: 8 },
      { label: 'Appointments', data: report.map(r => r.count * 100), backgroundColor: 'rgba(16,185,129,0.8)', borderRadius: 8 },
    ],
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Reports</h1><p className="text-gray-500 text-sm">Analytics and financial reports</p></div>
        <button className="btn-secondary flex items-center gap-2 text-sm"><FaDownload /><span>Export Report</span></button>
      </div>

      <div className="flex gap-3">
        {['monthly','daily'].map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${period === p ? 'bg-primary-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50'}`}>
            {p === 'monthly' ? 'Monthly' : 'Daily'}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <FaChartBar className="text-primary-600" /> Revenue Overview
          </h2>
        </div>
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : report.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No report data available</div>
        ) : (
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }} height={100} />
        )}
      </div>

      {/* Summary table */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Revenue Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-th">Period</th>
                <th className="table-th">Appointments</th>
                <th className="table-th">Revenue</th>
                <th className="table-th">Avg per Appointment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {report.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="table-td font-medium">{months[(r._id.month || 1) - 1]} {r._id.year}</td>
                  <td className="table-td">{r.count}</td>
                  <td className="table-td font-semibold text-green-600">₹{r.revenue?.toLocaleString()}</td>
                  <td className="table-td">₹{r.count ? Math.round(r.revenue / r.count) : 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminReports
