import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FaHospital, FaUserMd, FaCalendarCheck, FaClock, FaNotesMedical,
  FaHeartbeat, FaPhone, FaEnvelope, FaMapMarkerAlt, FaBars, FaTimes,
  FaStar, FaFacebook, FaTwitter, FaLinkedin, FaInstagram, FaAmbulance,
  FaBrain, FaBone, FaEye, FaTooth, FaFlask, FaBuilding,
  FaCheckCircle, FaPaperPlane,
} from 'react-icons/fa'
import api from '../../services/api'

// ── Contact Form Component ──────────────────────────────────────────────────
const ContactForm = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      await api.post('/contact', form)
      setSent(true)
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaCheckCircle className="text-green-500 text-3xl" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
        <p className="text-gray-500 mb-1">Thank you for reaching out. We'll get back to you within 24 hours.</p>
        <p className="text-gray-400 text-sm">A confirmation has been sent to your email.</p>
        <button onClick={() => setSent(false)}
          className="mt-6 text-primary-600 hover:underline text-sm font-medium">
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Name *</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field" placeholder="Your name" />
        </div>
        <div>
          <label className="label">Email *</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field" placeholder="your@email.com" />
        </div>
      </div>
      <div>
        <label className="label">Subject *</label>
        <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="input-field" placeholder="How can we help?" />
      </div>
      <div>
        <label className="label">Message *</label>
        <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="input-field resize-none" placeholder="Your message..." />
      </div>
      <button type="submit" disabled={sending}
        className="btn-primary w-full flex items-center justify-center gap-2">
        {sending ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <FaPaperPlane className="text-sm" />
            Send Message
          </>
        )}
      </button>
    </form>
  )
}

const staticDepartments = [
  { name: 'Cardiology',   icon: FaHeartbeat, color: 'red',    desc: 'Expert heart care & cardiac surgeries' },
  { name: 'Neurology',    icon: FaBrain,     color: 'purple', desc: 'Brain & nervous system specialists' },
  { name: 'Orthopedics',  icon: FaBone,      color: 'orange', desc: 'Bone, joint & muscle treatment' },
  { name: 'Ophthalmology',icon: FaEye,       color: 'blue',   desc: 'Complete eye care services' },
  { name: 'Dentistry',    icon: FaTooth,     color: 'teal',   desc: 'Comprehensive dental solutions' },
  { name: 'Laboratory',   icon: FaFlask,     color: 'green',  desc: 'Advanced diagnostic testing' },
]

const colorMap = {
  red:    'bg-red-100 text-red-600',
  purple: 'bg-purple-100 text-purple-600',
  orange: 'bg-orange-100 text-orange-600',
  blue:   'bg-blue-100 text-blue-600',
  teal:   'bg-teal-100 text-teal-600',
  green:  'bg-green-100 text-green-600',
}

const deptColorList = ['red','purple','orange','blue','teal','green']

const testimonials = [
  { name: 'Robert M.', text: 'Exceptional care! The booking system is very convenient and doctors are professional.', rating: 5 },
  { name: 'Lisa K.',   text: "Best hospital experience I've had. The online appointment saved me so much time.",    rating: 5 },
  { name: 'David P.',  text: 'Amazing doctors and staff. The medical records system keeps everything organized.',   rating: 5 },
]

const LandingPage = () => {
  const [menuOpen, setMenuOpen]     = useState(false)
  const [scrolled, setScrolled]     = useState(false)
  const [doctors, setDoctors]       = useState([])
  const [departments, setDepartments] = useState([])
  const [stats, setStats]           = useState({ doctors: 0, patients: 0, departments: 0 })
  const [loadingDocs, setLoadingDocs] = useState(true)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    fetchDoctors()
    fetchDepartments()
  }, [])

  const fetchDoctors = async () => {
    try {
      const { data } = await api.get('/doctors?limit=8&page=1')
      const list = (data.doctors || []).filter(d => d.userId)
      setDoctors(list)
      setStats(prev => ({ ...prev, doctors: data.total || list.length }))
    } catch {
      setDoctors([])
    } finally {
      setLoadingDocs(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments')
      const list = data.departments || []
      setDepartments(list)
      setStats(prev => ({ ...prev, departments: list.length }))
    } catch {
      setDepartments([])
    }
  }

  // Merge static icons/colors with real department data
  const displayDepts = departments.length > 0
    ? departments.slice(0, 6).map((dept, i) => {
        const match = staticDepartments.find(s => s.name.toLowerCase() === dept.name.toLowerCase())
        return {
          ...dept,
          icon:  match?.icon  || FaBuilding,
          color: match?.color || deptColorList[i % deptColorList.length],
          desc:  match?.desc  || dept.description || 'Quality medical care',
        }
      })
    : staticDepartments

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <FaHospital className={`text-2xl ${scrolled ? 'text-primary-600' : 'text-white'}`} />
              <span className={`text-xl font-bold ${scrolled ? 'text-gray-900' : 'text-white'}`}>HMS Hospital</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              {['Home','About','Services','Doctors','Contact'].map(item => (
                <a key={item} href={`#${item.toLowerCase()}`}
                  className={`font-medium transition-colors hover:text-primary-500 ${scrolled ? 'text-gray-700' : 'text-white/90'}`}>
                  {item}
                </a>
              ))}
            </div>
            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className={`font-semibold px-4 py-2 rounded-xl transition-all ${scrolled ? 'text-primary-600 hover:bg-primary-50' : 'text-white hover:bg-white/10'}`}>Login</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </div>
            <button className={`md:hidden p-2 ${scrolled ? 'text-gray-700' : 'text-white'}`} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-white shadow-lg p-4 space-y-3">
            {['Home','About','Services','Doctors','Contact'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}
                className="block text-gray-700 font-medium py-2 hover:text-primary-600">{item}</a>
            ))}
            <Link to="/login"    className="block text-center btn-secondary w-full">Login</Link>
            <Link to="/register" className="block text-center btn-primary  w-full">Get Started</Link>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section id="home" className="relative min-h-screen bg-gradient-to-br from-primary-900 via-blue-800 to-indigo-900 flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay:'1s'}} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-white/20">
                <FaAmbulance className="text-red-400" />
                <span className="text-sm font-medium">Emergency: +1 (800) HMS-HELP</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Your Health,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-300">Our Priority</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8 leading-relaxed">
                Book appointments online with top specialists. Access your medical records anytime.
                Experience healthcare reimagined with HMS Hospital.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register" className="bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95">
                  Book Appointment
                </Link>
                <a href="#services" className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all">
                  Our Services
                </a>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/20">
                {[
                  { num: stats.doctors > 0 ? `${stats.doctors}+` : '500+', label: 'Doctors' },
                  { num: '50K+', label: 'Patients' },
                  { num: stats.departments > 0 ? `${stats.departments}+` : '25+', label: 'Departments' },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <p className="text-3xl font-bold text-white">{s.num}</p>
                    <p className="text-blue-200 text-sm mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="w-96 h-96 mx-auto bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl flex items-center justify-center overflow-hidden">
                  <div className="text-center text-white">
                    <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FaHeartbeat className="text-5xl text-red-300" />
                    </div>
                    <p className="text-xl font-bold">24/7 Healthcare</p>
                    <p className="text-blue-200 text-sm mt-1">Always here for you</p>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 text-center">
                  <p className="text-2xl font-bold text-primary-700">98%</p>
                  <p className="text-xs text-gray-500">Patient Satisfaction</p>
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">4.9★</p>
                  <p className="text-xs text-gray-500">Average Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
            <h2 className="text-4xl font-bold text-gray-900 mt-2 mb-4">Healthcare Features</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Advanced medical technology combined with compassionate care for the best patient experience.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: FaUserMd,       color: 'bg-blue-500',   title: 'Expert Doctors',   desc: '500+ certified specialists across all medical fields' },
              { icon: FaCalendarCheck,color: 'bg-green-500',  title: 'Online Booking',   desc: 'Book appointments 24/7 from anywhere, anytime' },
              { icon: FaClock,        color: 'bg-purple-500', title: '24/7 Support',     desc: 'Round-the-clock emergency support and assistance' },
              { icon: FaNotesMedical, color: 'bg-orange-500', title: 'Medical Records',  desc: 'Secure digital records accessible whenever you need' },
            ].map((f) => (
              <div key={f.title} className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center group">
                <div className={`w-16 h-16 ${f.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <f.icon className="text-white text-2xl" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Departments (live from DB) ── */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Specializations</span>
            <h2 className="text-4xl font-bold text-gray-900 mt-2 mb-4">Our Departments</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">World-class medical departments equipped with the latest technology.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayDepts.map((dept, i) => (
              <div key={dept._id || dept.name} className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group cursor-pointer border-2 hover:border-primary-200">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 ${colorMap[dept.color]} rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <dept.icon className="text-2xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{dept.name}</h3>
                    <p className="text-gray-500 text-sm mt-1 leading-relaxed">{dept.desc || dept.description}</p>
                    <Link to="/register" className="text-primary-600 text-sm font-medium mt-3 inline-block hover:underline">Book Appointment →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Doctors (live from DB) ── */}
      <section id="doctors" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Our Team</span>
            <h2 className="text-4xl font-bold text-gray-900 mt-2 mb-4">Meet Our Doctors</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Experienced specialists dedicated to providing the highest quality care.</p>
          </div>

          {loadingDocs ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FaUserMd className="text-5xl mx-auto mb-3 text-gray-300" />
              <p>No doctors registered yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {doctors.map((doc) => (
                <div key={doc._id} className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center group">
                  {/* Profile image */}
                  {doc.userId?.profileImage ? (
                    <img
                      src={doc.userId.profileImage}
                      alt={doc.userId.name}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-4 shadow-lg ring-4 ring-primary-100 group-hover:ring-primary-300 transition-all"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-105 transition-transform">
                      <FaUserMd className="text-white text-3xl" />
                    </div>
                  )}

                  <h3 className="font-bold text-gray-900 text-sm leading-snug">{doc.userId?.name}</h3>
                  <p className="text-primary-600 text-sm font-medium mt-0.5">{doc.specialization}</p>
                  {doc.department?.name && (
                    <p className="text-gray-400 text-xs mt-0.5">{doc.department.name}</p>
                  )}
                  <p className="text-gray-400 text-xs mt-1">
                    {doc.experience ? `${doc.experience} yrs experience` : ''}
                  </p>

                  <div className="flex items-center justify-center gap-1 mt-2">
                    <FaStar className="text-yellow-400 text-xs" />
                    <span className="text-sm font-semibold text-gray-700">
                      {doc.rating ? Number(doc.rating).toFixed(1) : '4.8'}
                    </span>
                  </div>

                  {doc.consultationFee > 0 && (
                    <p className="text-green-600 font-semibold text-sm mt-1">₹{doc.consultationFee} / visit</p>
                  )}

                  <Link to="/register" className="btn-primary text-xs mt-4 w-full block">Book Now</Link>
                </div>
              ))}
            </div>
          )}

          {doctors.length > 0 && (
            <div className="text-center mt-10">
              <Link to="/login" className="btn-secondary px-8 py-3">View All Doctors →</Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 bg-gradient-to-br from-primary-900 to-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-blue-300 font-semibold text-sm uppercase tracking-wider">Reviews</span>
            <h2 className="text-4xl font-bold text-white mt-2">Patient Testimonials</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-colors">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => <FaStar key={j} className="text-yellow-400" />)}
                </div>
                <p className="text-blue-100 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <FaUserMd className="text-white" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-blue-300 text-xs">Verified Patient</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
          <p className="text-gray-500 mb-8 text-lg">Join thousands of patients who trust HMS Hospital for their healthcare needs.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="btn-primary text-lg px-10 py-4">Book Appointment Now</Link>
            <a href="#contact" className="btn-secondary text-lg px-10 py-4">Contact Us</a>
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Get In Touch</h2>
              <div className="space-y-6">
                {[
                  { icon: FaPhone,        label: 'Phone',   val: '+1 (800) HMS-HELP' },
                  { icon: FaEnvelope,     label: 'Email',   val: 'contact@hmshospital.com' },
                  { icon: FaMapMarkerAlt, label: 'Address', val: '123 Medical Center Drive, Healthcare City, HC 12345' },
                ].map(c => (
                  <div key={c.label} className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <c.icon className="text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{c.label}</p>
                      <p className="text-gray-500">{c.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Send Message</h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <FaHospital className="text-primary-400 text-2xl" />
                <span className="text-xl font-bold">HMS Hospital</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">Providing world-class healthcare services with compassion and expertise.</p>
              <div className="flex gap-3 mt-4">
                {[FaFacebook, FaTwitter, FaLinkedin, FaInstagram].map((Icon, i) => (
                  <a key={i} href="#" className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-primary-600 transition-all">
                    <Icon className="text-sm" />
                  </a>
                ))}
              </div>
            </div>
            {[
              { title: 'Quick Links',  links: ['Home','About','Services','Departments','Doctors'] },
              { title: 'For Patients', links: ['Register','Book Appointment','Medical Records','Payments','Support'] },
              { title: 'Services',     links: ['Cardiology','Neurology','Orthopedics','Ophthalmology','Dentistry'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="font-bold mb-4 text-white">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(link => (
                    <li key={link}><a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
            <p>© {new Date().getFullYear()} HMS Hospital. All rights reserved. Built with ❤️ for better healthcare.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default LandingPage
