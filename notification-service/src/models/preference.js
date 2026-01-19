const pool = require('../db');

class Preference {
  static async getByUserId(userId) {
    const res = await pool.query('SELECT * FROM user_preferences WHERE user_id = $1', [userId]);
    return res.rows[0];
  }

  static async upsert(userId, categories) {
    const res = await pool.query(`
      INSERT INTO user_preferences (user_id, categories, updated_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (user_id) DO UPDATE SET categories = EXCLUDED.categories, updated_at = NOW()
      RETURNING *
    `, [userId, JSON.stringify(categories)]);
    return res.rows[0];
  }
}

module.exports = Preference;