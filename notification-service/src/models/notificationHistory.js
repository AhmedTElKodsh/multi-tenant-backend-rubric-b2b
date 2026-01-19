const pool = require('../db');

class NotificationHistory {
  static async create({ userId, type, channel, status, message, metadata }) {
    const res = await pool.query(`
      INSERT INTO notification_history (user_id, type, channel, status, message, metadata, sent_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *
    `, [userId, type, channel, status, message, JSON.stringify(metadata)]);
    return res.rows[0];
  }

  static async getByUserId(userId, limit = 50) {
    const res = await pool.query(`
      SELECT * FROM notification_history WHERE user_id = $1 ORDER BY sent_at DESC LIMIT $2
    `, [userId, limit]);
    return res.rows;
  }
}

module.exports = NotificationHistory;