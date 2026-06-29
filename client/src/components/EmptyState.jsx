const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="card text-center py-16">
    {Icon && <Icon className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />}
    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">{title}</h3>
    {description && <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">{description}</p>}
    {action && action}
  </div>
)

export default EmptyState
