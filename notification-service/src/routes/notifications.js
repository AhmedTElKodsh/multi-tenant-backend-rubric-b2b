const express = require('express');
const Joi = require('joi');
const NotificationHistory = require('../models/notificationHistory');

const router = express.Router();

// GET /api/notifications/:userId
router.get('/:userId', async (req, res) => {
  const { limit } = req.query;
  try {
    const history = await NotificationHistory.getByUserId(req.params.userId, parseInt(limit) || 50);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/notifications/send - for testing, to trigger notification
router.post('/send', async (req, res) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    type: Joi.string().required(),
    message: Joi.string().required(),
    category: Joi.string().required(),
    data: Joi.object().optional(),
  });

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  // Publish to Redis - don't quit the client, it's shared with eventBus!
  const redis = require('redis');
  const client = redis.createClient({ host: process.env.REDIS_HOST, port: process.env.REDIS_PORT });
  await client.connect();
  client.publish('notification:order-status', JSON.stringify(value));
  // client.quit(); // Removed - this closes connection that eventBus needs!

  res.json({ message: 'Notification queued' });
});

module.exports = router;