const Notification = require('../models/Notification');

/**
 * Create a notification and emit via socket
 */
const createNotification = async (io, { userId, title, message, type = 'general', link = '' }) => {
  try {
    const notification = await Notification.create({ userId, title, message, type, link });
    if (io) {
      io.to(userId.toString()).emit('notification', notification);
    }
    return notification;
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

/**
 * Bulk notify multiple users
 */
const notifyMany = async (io, userIds, payload) => {
  return Promise.all(userIds.map(userId => createNotification(io, { ...payload, userId })));
};

module.exports = { createNotification, notifyMany };
