const { getPool } = require('../config/db');

class User {
  static async create(username, email, password) {
    const db = getPool();
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password, points) VALUES (?, ?, ?, ?)',
      [username, email, password, 0]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findByUsername(username) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    return rows[0];
  }

  static async findById(id) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT id, username, email, avatar, points, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async updatePoints(userId, delta) {
    const db = getPool();
    const [result] = await db.execute(
      'UPDATE users SET points = points + ? WHERE id = ?',
      [delta, userId]
    );
    return result.affectedRows;
  }

  static async getPoints(userId) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT points FROM users WHERE id = ?',
      [userId]
    );
    return rows[0]?.points || 0;
  }
}

module.exports = User;
