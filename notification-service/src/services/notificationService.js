const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
const axios = require('axios');
const NotificationHistory = require('../models/notificationHistory');
const Preference = require('../models/preference');

// Channel senders
const sendPush = async (userId, message, data) => {
  // Assume we have device tokens stored somewhere; for simplicity, mock
  // In real, get from DB or cache
  try {
    // admin.messaging().send({ token: deviceToken, notification: { title, body }, data });
    console.log(`Sending push to ${userId}: ${message}`);
    return { success: true };
  } catch (error) {
    console.error('Push failed:', error);
    return { success: false, error };
  }
};

const sendInApp = (wss, userId, message, data) => {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN && client.userId === userId) {
      client.send(JSON.stringify({ type: 'notification', message, data }));
    }
  });
  return { success: true };
};

const sendEmail = async (userId, message, data) => {
  const transporter = nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: `${userId}@example.com`, // Mock email
      subject: 'Notification',
      text: message,
    });
    return { success: true };
  } catch (error) {
    console.error('Email failed:', error);
    return { success: false, error };
  }
};

const sendSms = async (userId, message) => {
  // Mock SMS, as rare
  console.log(`Sending SMS to ${userId}: ${message}`);
  return { success: true };
};

const sendSlack = async (message) => {
  try {
    await axios.post(process.env.SLACK_WEBHOOK_URL, {
      text: message,
    });
    return { success: true };
  } catch (error) {
    console.error('Slack failed:', error);
    return { success: false, error };
  }
};

const channelOrder = ['push', 'in_app', 'email', 'slack', 'sms'];

const sendNotification = async (event, pool, wss) => {
  const { userId, type, message, category, data = {} } = event;
  const pref = await Preference.getByUserId(userId);
  const allowedChannels = pref?.categories?.[category] || ['push', 'in_app', 'email'];

  let sent = false;
  for (const channel of channelOrder) {
    if (!allowedChannels.includes(channel)) continue;

    let result;
    switch (channel) {
      case 'push':
        result = await sendPush(userId, message, data);
        break;
      case 'in_app':
        result = sendInApp(wss, userId, message, data);
        break;
      case 'email':
        result = await sendEmail(userId, message, data);
        break;
      case 'slack':
        result = await sendSlack(message);
        break;
      case 'sms':
        result = await sendSms(userId, message);
        break;
    }

    await NotificationHistory.create({
      userId,
      type,
      channel,
      status: result.success ? 'sent' : 'failed',
      message,
      metadata: result.error ? { error: result.error.message } : {},
    });

    if (result.success) {
      sent = true;
      break; // Stop at first success
    }
  }

  if (!sent) {
    console.error('All channels failed for notification');
  }
};

module.exports = { sendNotification };