require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { Pool } = require('pg');
const redis = require('redis');
const WebSocket = require('ws');
const http = require('http');
const notificationRoutes = require('./routes/notifications');
const preferenceRoutes = require('./routes/preferences');
const { initializeFirebase } = require('./utils/firebase');
const { setupEventBus } = require('./services/eventBus');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'tenant_stamp',
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASS || 'pass',
});

// Redis client
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/notifications', notificationRoutes);
app.use('/api/preferences', preferenceRoutes);

// WebSocket for in-app notifications
wss.on('connection', (ws) => {
  console.log('WebSocket connection established');
  // Handle incoming messages if needed
});

 // Initialize services
// initializeFirebase(); // Commented out for testing - requires valid Firebase credentials
setupEventBus(redisClient, pool, wss);

// Start server
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`Notification service running on port ${PORT}`);
  });
}

module.exports = { app };

// Graceful shutdown
process.on('SIGINT', async () => {
  await pool.end();
  redisClient.quit();
  server.close();
});