/**
 * Email HTML templates for HMS notifications
 */

const baseLayout = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1e40af, #2563eb); padding: 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 24px; }
    .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px; }
    .body { padding: 32px; }
    .btn { display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; margin: 16px 0; }
    .info-box { background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px; padding: 16px; margin: 16px 0; }
    .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
    h2 { color: #1e3a8a; margin-top: 0; }
    p { color: #4b5563; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏥 HMS Hospital</h1>
      <p>Professional Healthcare Management</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} HMS Hospital. All rights reserved.</p>
      <p>This email was sent automatically. Please do not reply.</p>
    </div>
  </div>
</body>
</html>`

const welcomeEmail = (name) => baseLayout(`
  <h2>Welcome to HMS Hospital, ${name}! 👋</h2>
  <p>We're excited to have you on board. Your account has been created successfully.</p>
  <div class="info-box">
    <p><strong>What you can do:</strong></p>
    <ul style="color:#4b5563; padding-left:20px; margin:8px 0;">
      <li>Book appointments with our specialist doctors</li>
      <li>Access your medical records anytime</li>
      <li>View prescriptions and treatment history</li>
      <li>Manage your health profile</li>
    </ul>
  </div>
  <a href="${process.env.CLIENT_URL}/login" class="btn">Login to Your Account</a>
  <p>If you have any questions, contact our support team.</p>`)

const appointmentConfirmEmail = (patientName, doctorName, date, time, type) => baseLayout(`
  <h2>Appointment Confirmed ✅</h2>
  <p>Dear ${patientName},</p>
  <p>Your appointment has been booked successfully!</p>
  <div class="info-box">
    <p><strong>Appointment Details:</strong></p>
    <p>👨‍⚕️ <strong>Doctor:</strong> ${doctorName}</p>
    <p>📅 <strong>Date:</strong> ${new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
    <p>🕐 <strong>Time:</strong> ${time}</p>
    <p>📍 <strong>Type:</strong> ${type}</p>
  </div>
  <a href="${process.env.CLIENT_URL}/patient/appointments" class="btn">View Appointment</a>
  <p>Please arrive 15 minutes early for in-person visits.</p>`)

const appointmentStatusEmail = (patientName, status, doctorName, date) => baseLayout(`
  <h2>Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}</h2>
  <p>Dear ${patientName},</p>
  <p>Your appointment with <strong>${doctorName}</strong> on <strong>${new Date(date).toLocaleDateString()}</strong> has been <strong>${status}</strong>.</p>
  ${status === 'approved' ? '<p>Please be ready at your scheduled time. We look forward to seeing you!</p>' : ''}
  ${status === 'rejected' || status === 'cancelled' ? '<p>We apologize for any inconvenience. Please book a new appointment at your convenience.</p>' : ''}
  <a href="${process.env.CLIENT_URL}/patient/appointments" class="btn">View My Appointments</a>`)

const passwordResetEmail = (resetUrl) => baseLayout(`
  <h2>Password Reset Request 🔐</h2>
  <p>We received a request to reset your HMS Hospital account password.</p>
  <p>Click the button below to reset your password. This link is valid for <strong>10 minutes</strong>.</p>
  <a href="${resetUrl}" class="btn">Reset Password</a>
  <div class="info-box">
    <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
  </div>`)

module.exports = { welcomeEmail, appointmentConfirmEmail, appointmentStatusEmail, passwordResetEmail }
