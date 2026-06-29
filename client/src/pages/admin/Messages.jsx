import { useState, useEffect } from 'react'
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaReply, FaSearch } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Pagination from '../../components/Pagination'

const AdminMessages = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading]   = useState(true)
  const [selected, setSelected] = useState(null)
  const [page, setPage]         = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [unreadCount, setUnreadCount] = useState(0)
  const [filter, setFilter]     = useState('all') // all | unread | read

  useEffect(() => { fetchMessages() }, [page, filter])

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const query = filter === 'unread' ? '&isRead=false' : filter === 'read' ? '&isRead=true' : ''
      const { data } = await api.get(`/contact?page=${page}&limit=15${query}`)
      setMessages(data.messages || [])
      setTotalPages(data.pages || 1)
      setUnreadCount(data.unreadCount || 0)
    } catch { toast.error('Failed to load messages') }
    finally { setLoading(false) }
  }

  const handleView = async (msg) => {
    setSelected(msg)
    if (!msg.isRead) {
      try {
        await api.put(`/contact/${msg._id}/read`)
        setMessages(prev => prev.map(m => m._id === msg._id ? { ...m, isRead: true } : m))
        setUnreadCount(prev => Math.max(0, prev - 1))
      } catch {}
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return
    try {
      await api.delete(`/contact/${id}`)
      toast.success('Message deleted')
      setSelected(null)
      fetchMessages()
    } catch { toast.error('Failed to delete') }
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            Contact Messages
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount} new</span>
            )}
          </h1>
          <p className="text-gray-500 text-sm">Messages submitted via the website contact form</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all',    label: 'All Messages' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'read',   label: 'Read' },
        ].map(f => (
          <button key={f.key} onClick={() => { setFilter(f.key); setPage(1) }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f.key ? 'bg-primary-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Messages list */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <FaEnvelopeOpen className="text-5xl mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No messages found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {messages.map((msg) => (
              <div key={msg._id}
                onClick={() => handleView(msg)}
                className={`flex items-start gap-4 px-6 py-4 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!msg.isRead ? 'bg-blue-50/60 dark:bg-blue-900/10' : ''}`}>
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${!msg.isRead ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                  {msg.isRead
                    ? <FaEnvelopeOpen className="text-gray-400 text-sm" />
                    : <FaEnvelope className="text-primary-600 text-sm" />}
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-semibold text-sm truncate ${!msg.isRead ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}>
                      {msg.name}
                      {!msg.isRead && <span className="ml-2 w-2 h-2 bg-primary-500 rounded-full inline-block" />}
                    </p>
                    <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(msg.createdAt)}</span>
                  </div>
                  <p className={`text-xs mt-0.5 truncate ${!msg.isRead ? 'text-primary-600 dark:text-primary-400 font-medium' : 'text-gray-500'}`}>
                    {msg.subject}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{msg.message}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{msg.email}</p>
                </div>
                {/* Delete */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(msg._id) }}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                  title="Delete">
                  <FaTrash className="text-xs" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Message detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Contact Message" size="md">
        {selected && (
          <div className="space-y-4">
            {/* Sender info */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <FaEnvelopeOpen className="text-primary-600 text-lg" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100">{selected.name}</p>
                <p className="text-sm text-primary-600">{selected.email}</p>
                <p className="text-xs text-gray-400">{formatDate(selected.createdAt)}</p>
              </div>
            </div>

            {/* Subject */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl px-4 py-3">
              <p className="text-xs text-blue-500 font-medium mb-1">Subject</p>
              <p className="font-semibold text-gray-800 dark:text-gray-200">{selected.subject}</p>
            </div>

            {/* Message body */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
              <p className="text-xs text-gray-400 font-medium mb-2">Message</p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                className="btn-primary flex items-center gap-2 flex-1 justify-center">
                <FaReply /> Reply via Email
              </a>
              <button onClick={() => handleDelete(selected._id)}
                className="btn-danger flex items-center gap-2">
                <FaTrash /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminMessages
