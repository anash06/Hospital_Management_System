const StatusBadge = ({ status }) => {
  const map = {
    pending:     { label: 'Pending',     cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    approved:    { label: 'Approved',    cls: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    rejected:    { label: 'Rejected',    cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    completed:   { label: 'Completed',   cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    cancelled:   { label: 'Cancelled',   cls: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' },
    rescheduled: { label: 'Rescheduled', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    paid:        { label: 'Paid',        cls: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    failed:      { label: 'Failed',      cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    refunded:    { label: 'Refunded',    cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    active:      { label: 'Active',      cls: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    inactive:    { label: 'Inactive',    cls: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' },
  }
  const s = map[status?.toLowerCase()] || { label: status, cls: 'bg-gray-100 text-gray-600' }

  return <span className={`badge ${s.cls} font-medium`}>{s.label}</span>
}

export default StatusBadge
