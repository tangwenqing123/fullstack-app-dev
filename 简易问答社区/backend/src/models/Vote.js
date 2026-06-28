const { getPool } = require('../config/db');

class Vote {
  static async create(userId, targetType, targetId) {
    const db = getPool();
    const [result] = await db.execute(
      'INSERT INTO votes (user_id, target_type, target_id) VALUES (?, ?, ?)',
      [userId, targetType, targetId]
    );
    return result.insertId;
  }

  static async delete(userId, targetType, targetId) {
    const db = getPool();
    const [result] = await db.execute(
      'DELETE FROM votes WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, targetType, targetId]
    );
    return result.affectedRows;
  }

  static async exists(userId, targetType, targetId) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT id FROM votes WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, targetType, targetId]
    );
    return rows.length > 0;
  }

  static async deleteByTarget(targetType, targetId) {
    const db = getPool();
    await db.execute('DELETE FROM votes WHERE target_type = ? AND target_id = ?', [targetType, targetId]);
  }
}

module.exports = Vote;
