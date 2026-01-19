const { sendNotification } = require('./notificationService');

const setupEventBus = (redisClient, pool, wss) => {
  redisClient.subscribe('notification:order-status', (err) => {
    if (err) console.error('Failed to subscribe:', err);
  });

  redisClient.on('message', async (channel, message) => {
    try {
      const event = JSON.parse(message);
      await sendNotification(event, pool, wss);
    } catch (error) {
      console.error('Error processing event:', error);
    }
  });
};

module.exports = { setupEventBus };