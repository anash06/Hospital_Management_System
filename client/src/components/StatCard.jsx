const StatCard = ({ title, value, icon: Icon, color, change, subtitle }) => {
  const colorMap = {
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', icon: 'bg-blue-500', text: 'text-blue-600' },
    green: { bg: 'bg-green-50 dark:bg-green-900/20', icon: 'bg-green-500', text: 'text-green-600' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', icon: 'bg-purple-500', text: 'text-purple-600' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', icon: 'bg-orange-500', text: 'text-orange-600' },
    red: { bg: 'bg-red-50 dark:bg-red-900/20', icon: 'bg-red-500', text: 'text-red-600' },
    teal: { bg: 'bg-teal-50 dark:bg-teal-900/20', icon: 'bg-teal-500', text: 'text-teal-600' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className="stat-card hover:scale-[1.02] transform transition-all duration-200">
      <div className={`w-14 h-14 ${c.icon} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
        <Icon className="text-white text-xl" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        {change !== undefined && (
          <p className={`text-xs mt-1 font-medium ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
          </p>
        )}
      </div>
    </div>
  )
}

export default StatCard
