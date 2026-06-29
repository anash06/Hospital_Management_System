import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaUserMd, FaUsers, FaCalendarCheck, FaRupeeSign, FaCalendarDay, FaEnvelope } from 'react-icons/fa'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import api from '../../services/api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler)

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentAppointments, setRecentAppointments] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchDashboard() }, [])

  const fetchDashboard = async () => {
    try {
      const [dashRes, msgRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/contact?page=1&limit=1&isRead=false'),
      ])
      setStats(dashRes.data.stats)
      setRecentAppointments(dashRes.data.recentAppointments || [])
      setMonthlyData(dashRes.data.monthlyData || [])
      setUnreadMessages(msgRes.data.unreadCount || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const lineData = {
    labels: monthlyData.map(d => months[(d._id.month || 1) - 1]),
    datasets: [{
      label: 'Appointments',
      data: monthlyData.map(d => d.count),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.1)',
      fill: true,
      tension: 0.4,
    }],
  }

  const doughnutData = {
    labels: ['Completed', 'Pending', 'Cancelled'],
    datasets: [{ data: [65, 25, 10], backgroundColor: ['#10b981','#f59e0b','#ef4444'], borderWidth: 0 }],
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Welcome back! Here's what's happening at HMS Hospital today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-5">
        <StatCard title="Total Doctors"        value={stats?.totalDoctors || 0}                                  icon={FaUserMd}       color="blue" />
        <StatCard title="Total Patients"       value={stats?.totalPatients || 0}                                 icon={FaUsers}        color="green" />
        <StatCard title="Total Appointments"   value={stats?.totalAppointments || 0}                             icon={FaCalendarCheck} color="purple" />
        <StatCard title="Today's Appointments" value={stats?.todayAppointments || 0}                             icon={FaCalendarDay}  color="orange" />
        <StatCard title="Total Revenue"        value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}         icon={FaRupeeSign}   color="teal" />
        <Link to="/admin/messages">
          <StatCard
            title="Unread Messages"
            value={unreadMessages}
            icon={FaEnvelope}
            color="red"
            subtitle={unreadMessages > 0 ? 'Click to view' : 'No new messages'}
          />
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="card xl:col-span-2">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Monthly Appointments</h2>
          <Line data={lineData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} height={80} />
        </div>
        <div className="card">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Appointment Status</h2>
          <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '70%' }} />
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Recent Appointments</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 rounded-lg">
              <tr>
                <th className="table-th">Patient</th>
                <th className="table-th">Doctor</th>
                <th className="table-th">Date</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {recentAppointments.length === 0 ? (
                <tr><td colSpan={4} className="table-td text-center text-gray-400 py-8">No appointments yet</td></tr>
              ) : recentAppointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <img src={apt.patientId?.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.patientId?.userId?.name || 'P')}&size=32`}
                        className="w-8 h-8 rounded-full object-cover" alt="" />
                      <span className="font-medium">{apt.patientId?.userId?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="table-td">{apt.doctorId?.userId?.name || 'Unknown'}</td>
                  <td className="table-td">{new Date(apt.appointmentDate).toLocaleDateString()}</td>
                  <td className="table-td"><StatusBadge status={apt.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
