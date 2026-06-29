import { useState, useEffect } from 'react'
import { FaNotesMedical, FaPrescriptionBottleAlt, FaDownload, FaChevronDown, FaChevronUp } from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'

const PrescriptionCard = ({ presc }) => {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="card border-l-4 border-primary-500 hover:shadow-lg transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <FaPrescriptionBottleAlt className="text-primary-600 text-xl" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100">{presc.diagnosis}</h3>
            <p className="text-sm text-gray-500 mt-0.5">Dr. {presc.doctorId?.userId?.name}</p>
            <p className="text-xs text-gray-400">{presc.doctorId?.department?.name}</p>
            <p className="text-xs text-gray-400 mt-1">{new Date(presc.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge bg-blue-100 text-blue-700">{presc.medicines?.length || 0} medicines</span>
          <button onClick={() => setExpanded(!expanded)} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
            {expanded ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-4 animate-fade-in">
          {presc.medicines?.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <FaPrescriptionBottleAlt className="text-green-500" /> Prescribed Medicines
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {presc.medicines.map((med, i) => (
                  <div key={i} className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-green-800 dark:text-green-300 text-sm">{med.name}</p>
                      <span className="badge bg-green-100 text-green-700 text-xs">{med.dosage}</span>
                    </div>
                    <p className="text-xs text-gray-500">Frequency: {med.frequency || 'N/A'}</p>
                    <p className="text-xs text-gray-500">Duration: {med.duration || 'N/A'}</p>
                    {med.instructions && <p className="text-xs text-gray-400 mt-1 italic">{med.instructions}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {presc.treatmentNotes && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Treatment Notes</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{presc.treatmentNotes}</p>
            </div>
          )}
          {presc.labTests?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Lab Tests Recommended</p>
              <div className="flex flex-wrap gap-2">
                {presc.labTests.map((t, i) => <span key={i} className="badge bg-purple-100 text-purple-700">{t}</span>)}
              </div>
            </div>
          )}
          {presc.followUpDate && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-sm">
              <span className="font-semibold text-yellow-700 dark:text-yellow-400">Follow-up: </span>
              <span>{new Date(presc.followUpDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const PatientMedicalHistory = () => {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchHistory() }, [])

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/patients/me/medical-history')
      setPrescriptions(data.prescriptions || [])
    } catch { toast.error('Failed to load medical history') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Medical History</h1>
          <p className="text-gray-500 text-sm">Your complete prescription and diagnosis history</p>
        </div>
        <button className="btn-secondary flex items-center gap-2 text-sm">
          <FaDownload /><span>Export PDF</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FaNotesMedical className="text-5xl mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No medical records found</p>
          <p className="text-sm mt-1">Your prescriptions and diagnoses will appear here after your appointments.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FaNotesMedical className="text-primary-600" />
            <span><strong>{prescriptions.length}</strong> prescription records found</span>
          </div>
          {prescriptions.map((presc) => (
            <PrescriptionCard key={presc._id} presc={presc} />
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientMedicalHistory
