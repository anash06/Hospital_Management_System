import { FaExclamationTriangle } from 'react-icons/fa'
import Modal from './Modal'

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', confirmClass = 'btn-danger', loading = false }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="space-y-4">
      <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
        <FaExclamationTriangle className="text-yellow-500 text-lg flex-shrink-0 mt-0.5" />
        <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>
      </div>
      <div className="flex gap-3">
        <button onClick={onConfirm} disabled={loading} className={`${confirmClass} flex-1`}>
          {loading ? 'Processing...' : confirmText}
        </button>
        <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
      </div>
    </div>
  </Modal>
)

export default ConfirmDialog
