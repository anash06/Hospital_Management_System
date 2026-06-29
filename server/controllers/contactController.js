const ContactMessage = require('../models/ContactMessage');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/User');

// @desc Submit contact form (public)
exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Save to DB
    const contact = await ContactMessage.create({
      name, email, subject, message,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    // Get admin email(s)
    const admins = await User.find({ role: 'admin', isActive: true }, 'email name');

    // Notify each admin by email (non-blocking)
    admins.forEach(admin => {
      sendEmail({
        to: admin.email,
        subject: `📬 New Contact Message: ${subject}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9fafb;padding:20px;border-radius:12px;">
            <div style="background:linear-gradient(135deg,#1e40af,#2563eb);padding:24px;border-radius:8px;margin-bottom:20px;">
              <h2 style="color:white;margin:0;font-size:20px;">📬 New Contact Form Submission</h2>
              <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;font-size:14px;">HMS Hospital - Contact Form</p>
            </div>
            <div style="background:white;padding:20px;border-radius:8px;margin-bottom:16px;border-left:4px solid #2563eb;">
              <table style="width:100%;border-collapse:collapse;">
                <tr><td style="padding:8px 0;color:#6b7280;font-size:13px;width:80px;">Name</td><td style="padding:8px 0;font-weight:600;color:#111827;">${name}</td></tr>
                <tr><td style="padding:8px 0;color:#6b7280;font-size:13px;">Email</td><td style="padding:8px 0;font-weight:600;color:#2563eb;"><a href="mailto:${email}" style="color:#2563eb;">${email}</a></td></tr>
                <tr><td style="padding:8px 0;color:#6b7280;font-size:13px;">Subject</td><td style="padding:8px 0;font-weight:600;color:#111827;">${subject}</td></tr>
                <tr><td style="padding:8px 0;color:#6b7280;font-size:13px;">Time</td><td style="padding:8px 0;color:#6b7280;font-size:13px;">${new Date().toLocaleString()}</td></tr>
              </table>
            </div>
            <div style="background:white;padding:20px;border-radius:8px;margin-bottom:16px;">
              <p style="color:#6b7280;font-size:13px;margin:0 0 8px;">Message:</p>
              <p style="color:#111827;line-height:1.6;margin:0;padding:12px;background:#f9fafb;border-radius:6px;">${message}</p>
            </div>
            <div style="text-align:center;">
              <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject)}" 
                style="display:inline-block;background:#2563eb;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
                Reply to ${name}
              </a>
            </div>
            <p style="color:#9ca3af;font-size:12px;text-align:center;margin-top:16px;">
              This message was submitted via the HMS Hospital contact form.
            </p>
          </div>`,
      }).catch(() => {});
    });

    // Send confirmation email to the sender
    sendEmail({
      to: email,
      subject: 'We received your message – HMS Hospital',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:linear-gradient(135deg,#1e40af,#2563eb);padding:24px;border-radius:8px 8px 0 0;">
            <h2 style="color:white;margin:0;">Thank you, ${name}! 🙏</h2>
          </div>
          <div style="background:white;padding:24px;border-radius:0 0 8px 8px;border:1px solid #e5e7eb;">
            <p style="color:#374151;">We've received your message and will get back to you as soon as possible.</p>
            <div style="background:#f9fafb;border-radius:8px;padding:16px;margin:16px 0;">
              <p style="color:#6b7280;font-size:13px;margin:0 0 4px;">Your message:</p>
              <p style="color:#111827;margin:0;font-style:italic;">"${message}"</p>
            </div>
            <p style="color:#374151;">Our team typically responds within <strong>24 hours</strong>.</p>
            <p style="color:#6b7280;font-size:14px;margin-top:24px;">– HMS Hospital Team</p>
          </div>
        </div>`,
    }).catch(() => {});

    // Create in-app notification for admins via socket
    const io = req.app.get('io');
    if (io) {
      admins.forEach(admin => {
        io.to(admin._id.toString()).emit('notification', {
          title: 'New Contact Message',
          message: `${name} sent a message: "${subject}"`,
          type: 'general',
        });
      });
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully! We will get back to you soon.',
      contact: { _id: contact._id, name, email, subject, createdAt: contact.createdAt },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all contact messages (admin only)
exports.getAllMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20, isRead } = req.query;
    const query = {};
    if (isRead !== undefined) query.isRead = isRead === 'true';

    const total = await ContactMessage.countDocuments(query);
    const messages = await ContactMessage.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const unreadCount = await ContactMessage.countDocuments({ isRead: false });

    res.json({ success: true, messages, total, unreadCount, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id, { isRead: true }, { new: true }
    );
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, message: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete message
exports.deleteMessage = async (req, res) => {
  try {
    await ContactMessage.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
