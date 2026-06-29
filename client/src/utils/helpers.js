/**
 * Format currency
 */
export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)

/**
 * Format date to readable string
 */
export const formatDate = (date, options = {}) =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', ...options,
  })

/**
 * Format date + time
 */
export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

/**
 * Get avatar URL from ui-avatars
 */
export const getAvatar = (name, bg = '2563eb', color = 'fff', size = 40) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=${bg}&color=${color}&size=${size}`

/**
 * Truncate text
 */
export const truncate = (str, maxLen = 50) =>
  str && str.length > maxLen ? str.substring(0, maxLen) + '...' : str

/**
 * Get status color classes
 */
export const getStatusColor = (status) => {
  const map = {
    pending:     'text-yellow-600 bg-yellow-100',
    approved:    'text-green-600 bg-green-100',
    completed:   'text-blue-600 bg-blue-100',
    rejected:    'text-red-600 bg-red-100',
    cancelled:   'text-gray-600 bg-gray-100',
    rescheduled: 'text-purple-600 bg-purple-100',
    paid:        'text-green-600 bg-green-100',
    failed:      'text-red-600 bg-red-100',
  }
  return map[status?.toLowerCase()] || 'text-gray-600 bg-gray-100'
}

/**
 * Debounce function
 */
export const debounce = (fn, delay = 300) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Check if date is today
 */
export const isToday = (date) => {
  const today = new Date()
  const d = new Date(date)
  return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
}

/**
 * Generate time slots array
 */
export const generateTimeSlots = (start = '09:00', end = '17:00', interval = 30) => {
  const slots = []
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  let current = sh * 60 + sm
  const endMinutes = eh * 60 + em
  while (current < endMinutes) {
    const h = Math.floor(current / 60)
    const m = current % 60
    const ampm = h >= 12 ? 'PM' : 'AM'
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h
    slots.push(`${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`)
    current += interval
  }
  return slots
}
