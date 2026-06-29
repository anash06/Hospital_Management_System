import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaSearch, FaUserMd, FaStar, FaCalendarAlt, FaClock,
  FaFilter, FaCheckCircle, FaTimesCircle, FaInfoCircle,
} from 'react-icons/fa'
import { toast } from 'react-toastify'
import api from '../../services/api'

// Day name from JS date
const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

const BookAppointment = () => {
  const navigate = useNavigate()

  // Step
  const [step, setStep] = useState(1)

  // Step 1 — doctor list
  const [doctors, setDoctors]       = useState([])
  const [departments, setDepartments] = useState([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [search, setSearch]         = useState('')
  const [deptFilter, setDeptFilter] = useState('')

  // Step 2 — selected doctor + date/slot
  const [selectedDoctor, setSelectedDoctor]   = useState(null)
  const [availableDays, setAvailableDays]     = useState([])   // e.g. ['Monday','Wednesday']
  const [selectedDate, setSelectedDate]       = useState('')
  const [slots, setSlots]                     = useState([])   // all generated slots for selected date
  const [bookedSlots, setBookedSlots]         = useState([])   // already booked
  const [dayAvailable, setDayAvailable]       = useState(null) // null = not checked yet
  const [loadingSlots, setLoadingSlots]       = useState(false)
  const [selectedSlot, setSelectedSlot]       = useState('')

  // Step 3 — form
  const [form, setForm]     = useState({ symptoms: '', notes: '', type: 'in-person' })
  const [booking, setBooking] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  // ── Fetch doctors & departments ──────────────────────────────────────────
  useEffect(() => { fetchDoctors() }, [search, deptFilter])
  useEffect(() => { fetchDepartments() }, [])

  const fetchDoctors = async () => {
    setLoadingDocs(true)
    try {
      const { data } = await api.get(`/doctors?search=${search}&department=${deptFilter}&limit=20`)
      setDoctors(data.doctors || [])
    } catch {}
    finally { setLoadingDocs(false) }
  }

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments')
      setDepartments(data.departments || [])
    } catch {}
  }

  // ── When doctor selected: fetch available days ───────────────────────────
  const handleSelectDoctor = async (doc) => {
    setSelectedDoctor(doc)
    setSelectedDate('')
    setSelectedSlot('')
    setSlots([])
    setBookedSlots([])
    setDayAvailable(null)

    try {
      const { data } = await api.get(`/doctors/${doc._id}/available-days`)
      setAvailableDays(data.availableDays || [])
    } catch {
      setAvailableDays([])
    }
    setStep(2)
    window.scrollTo(0, 0)
  }

  // ── When date selected: fetch slots + booked in real-time ────────────────
  const fetchSlotsForDate = useCallback(async (doctorId, date) => {
    if (!doctorId || !date) return
    setLoadingSlots(true)
    setSelectedSlot('')
    setSlots([])
    setBookedSlots([])
    setDayAvailable(null)
    try {
      const { data } = await api.get(`/doctors/${doctorId}/availability?date=${date}`)
      setDayAvailable(data.available)
      setSlots(data.slots || [])
      setBookedSlots(data.bookedSlots || [])
    } catch {
      setDayAvailable(false)
    } finally {
      setLoadingSlots(false)
    }
  }, [])

  const handleDateChange = (date) => {
    setSelectedDate(date)
    setSelectedSlot('')
    if (date && selectedDoctor) {
      fetchSlotsForDate(selectedDoctor._id, date)
    }
  }

  // ── Polling: refresh booked slots every 15s while on step 2 ─────────────
  useEffect(() => {
    if (step !== 2 || !selectedDoctor || !selectedDate) return
    const interval = setInterval(() => {
      fetchSlotsForDate(selectedDoctor._id, selectedDate)
    }, 15000)
    return () => clearInterval(interval)
  }, [step, selectedDoctor, selectedDate, fetchSlotsForDate])

  // ── Book appointment ─────────────────────────────────────────────────────
  const handleBook = async () => {
    if (!selectedDate) return toast.error('Please select a date')
    if (!selectedSlot) return toast.error('Please select a time slot')
    setBooking(true)
    try {
      await api.post('/appointments', {
        doctorId:        selectedDoctor._id,
        appointmentDate: selectedDate,
        timeSlot:        selectedSlot,
        symptoms:        form.symptoms,
        notes:           form.notes,
        type:            form.type,
      })
      toast.success('Appointment booked successfully!')
      navigate('/patient/appointments')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────
  const isDayDisabled = (dateStr) => {
    if (!dateStr) return false
    const dayName = DAY_NAMES[new Date(dateStr).getDay()]
    return availableDays.length > 0 && !availableDays.includes(dayName)
  }

  const getMinDate = () => today

  // Disable past dates and days doctor is not available
  const isDateAllowed = (dateStr) => {
    if (!dateStr || dateStr < today) return false
    if (availableDays.length === 0) return true
    const dayName = DAY_NAMES[new Date(dateStr).getDay()]
    return availableDays.includes(dayName)
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Book Appointment</h1>
        <p className="text-gray-500 text-sm mt-1">Find the right doctor and schedule your visit</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[
          { n: 1, label: 'Choose Doctor' },
          { n: 2, label: 'Date & Time' },
          { n: 3, label: 'Confirm' },
        ].map(({ n, label }, i) => (
          <div key={n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= n ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>{n}</div>
            <span className={`text-sm font-medium hidden sm:block ${step >= n ? 'text-primary-600' : 'text-gray-400'}`}>{label}</span>
            {i < 2 && <div className={`h-0.5 w-8 sm:w-12 transition-all ${step > n ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      {/* ── STEP 1: Choose Doctor ── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="card flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-48">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10" placeholder="Search doctors by name..." />
            </div>
            <div className="relative min-w-48">
              <FaFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field pl-10 pr-8">
                <option value="">All Departments</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>

          {loadingDocs ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="card text-center py-16 text-gray-400">
              <FaUserMd className="text-5xl mx-auto mb-3 text-gray-300" />
              <p>No doctors found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {doctors.map((doc) => (
                <div key={doc._id}
                  className="card hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer group border-2 border-transparent hover:border-primary-200"
                  onClick={() => handleSelectDoctor(doc)}>
                  <div className="flex items-start gap-4">
                    <img
                      src={doc.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.userId?.name || 'D')}&background=2563eb&color=fff&size=60`}
                      className="w-16 h-16 rounded-2xl object-cover shadow-md flex-shrink-0" alt="" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-primary-600 transition-colors truncate">{doc.userId?.name}</h3>
                      <p className="text-primary-600 text-sm font-medium">{doc.specialization}</p>
                      <p className="text-gray-400 text-xs">{doc.department?.name}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><FaStar className="text-yellow-400" />{Number(doc.rating || 4.8).toFixed(1)}</span>
                        <span>·</span>
                        <span>{doc.experience} yrs</span>
                      </div>
                      {/* Show available days preview */}
                      {doc.availability?.filter(a => a.isAvailable).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {doc.availability.filter(a => a.isAvailable).map(a => (
                            <span key={a.day} className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-md font-medium">
                              {a.day.slice(0,3)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span className="text-green-600 font-bold text-lg">₹{doc.consultationFee}</span>
                    <span className="text-xs text-gray-400">per visit</span>
                    <button className="btn-primary text-xs py-2 px-4">Select</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── STEP 2: Date & Time ── */}
      {step === 2 && selectedDoctor && (
        <div className="space-y-5">
          <button onClick={() => setStep(1)} className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
            ← Back to Doctors
          </button>

          {/* Doctor card */}
          <div className="card flex items-center gap-4">
            <img
              src={selectedDoctor.userId?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedDoctor.userId?.name || 'D')}&background=2563eb&color=fff&size=60`}
              className="w-16 h-16 rounded-2xl object-cover flex-shrink-0" alt="" />
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{selectedDoctor.userId?.name}</h3>
              <p className="text-primary-600 font-medium">{selectedDoctor.specialization}</p>
              <p className="text-gray-400 text-sm">{selectedDoctor.department?.name} · ₹{selectedDoctor.consultationFee}/visit</p>
            </div>
          </div>

          {/* Available days info */}
          {availableDays.length > 0 ? (
            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl text-sm">
              <FaInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-800 dark:text-blue-300">Available Days</p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {availableDays.map(day => (
                    <span key={day} className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-semibold">{day}</span>
                  ))}
                </div>
                <p className="text-blue-600 dark:text-blue-400 text-xs mt-1.5">Only available days can be selected in the calendar.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl text-sm">
              <FaInfoCircle className="text-yellow-500 flex-shrink-0" />
              <p className="text-yellow-800 dark:text-yellow-300">This doctor hasn't set their availability yet. You can still pick any date.</p>
            </div>
          )}

          {/* Date picker */}
          <div className="card">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
              <FaCalendarAlt className="text-primary-600" /> Select Appointment Date
            </h3>
            <div className="flex flex-wrap gap-3 items-center">
              <input
                type="date"
                value={selectedDate}
                min={getMinDate()}
                onChange={(e) => handleDateChange(e.target.value)}
                className="input-field max-w-xs"
              />
              {selectedDate && isDayDisabled(selectedDate) && (
                <div className="flex items-center gap-2 text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-xl border border-red-200 dark:border-red-700">
                  <FaTimesCircle />
                  <span>Doctor is not available on {DAY_NAMES[new Date(selectedDate).getDay()]}s. Please pick another day.</span>
                </div>
              )}
              {selectedDate && !isDayDisabled(selectedDate) && dayAvailable === true && (
                <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                  <FaCheckCircle /> Doctor is available on {DAY_NAMES[new Date(selectedDate).getDay()]}
                </div>
              )}
            </div>
          </div>

          {/* Slots */}
          {selectedDate && !isDayDisabled(selectedDate) && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                  <FaClock className="text-primary-600" /> Available Time Slots
                </h3>
                {/* Real-time refresh indicator */}
                <span className="text-xs text-gray-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block" />
                  Live availability
                </span>
              </div>

              {loadingSlots ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : dayAvailable === false ? (
                <div className="text-center py-8 text-gray-400">
                  <FaTimesCircle className="text-3xl mx-auto mb-2 text-red-300" />
                  <p className="font-medium">Doctor is not available on this day.</p>
                  <p className="text-sm mt-1">Please select a different date.</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <FaClock className="text-3xl mx-auto mb-2 text-gray-300" />
                  <p>No slots available for this date.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {slots.map(slot => {
                      const isBooked = bookedSlots.includes(slot)
                      const isSelected = selectedSlot === slot
                      return (
                        <button
                          key={slot}
                          disabled={isBooked}
                          onClick={() => !isBooked && setSelectedSlot(slot)}
                          className={`py-2.5 px-2 rounded-xl text-sm font-medium border-2 transition-all relative
                            ${isBooked
                              ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed opacity-60 line-through'
                              : isSelected
                                ? 'bg-primary-600 text-white border-primary-600 shadow-md scale-105'
                                : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                            }`}
                        >
                          {slot}
                          {isBooked && (
                            <span className="block text-xs mt-0.5 text-gray-400 no-underline" style={{ textDecoration: 'none' }}>Booked</span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-primary-600" />
                      <span>Selected</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200" />
                      <span>Booked</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded border-2 border-gray-200" />
                      <span>Available</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {selectedDate && selectedSlot && !isDayDisabled(selectedDate) && (
            <button onClick={() => setStep(3)} className="btn-primary">
              Continue to Confirm →
            </button>
          )}
        </div>
      )}

      {/* ── STEP 3: Confirm ── */}
      {step === 3 && selectedDoctor && (
        <div className="space-y-5">
          <button onClick={() => setStep(2)} className="text-sm text-primary-600 hover:underline font-medium">← Back to Schedule</button>

          <div className="card">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Appointment Summary</h3>

            <div className="grid grid-cols-2 gap-3 text-sm mb-5">
              {[
                ['Doctor',         selectedDoctor.userId?.name],
                ['Specialization', selectedDoctor.specialization],
                ['Department',     selectedDoctor.department?.name || 'N/A'],
                ['Day',            DAY_NAMES[new Date(selectedDate).getDay()]],
                ['Date',           new Date(selectedDate).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })],
                ['Time Slot',      selectedSlot],
                ['Fee',            `₹${selectedDoctor.consultationFee}`],
              ].map(([label, val]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{label}</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{val}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {/* Type */}
              <div>
                <label className="label">Appointment Type</label>
                <div className="flex gap-3">
                  {['in-person','online'].map(t => (
                    <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${form.type === t ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                      {t === 'in-person' ? '🏥 In-Person' : '💻 Online'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <label className="label">Symptoms / Reason for Visit</label>
                <textarea rows={3} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                  className="input-field resize-none" placeholder="Describe your symptoms or reason for this appointment..." />
              </div>

              {/* Notes */}
              <div>
                <label className="label">Additional Notes (Optional)</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field resize-none" placeholder="Any additional information for the doctor..." />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button onClick={handleBook} disabled={booking} className="btn-primary flex-1 py-3 text-base">
                {booking ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Booking...
                  </span>
                ) : '✓ Confirm Booking'}
              </button>
              <button onClick={() => setStep(1)} className="btn-secondary py-3 px-6">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookAppointment
