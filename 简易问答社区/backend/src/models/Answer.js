const { getPool } = require('../config/db');

class Answer {
  static async create(content, questionId, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'INSERT INTO answers (content, question_id, author_id) VALUES (?, ?, ?)',
      [content, questionId, authorId]
    );
    return result.insertId;
  }

  static async findByQuestionId(questionId, sortBy = 'time') {
    const db = getPool();
    const orderBy = sortBy === 'votes' ? 'a.votes DESC' : 'a.created_at DESC';
    const [rows] = await db.execute(
      `SELECT a.*, u.username, u.avatar FROM answers a JOIN users u ON a.author_id = u.id WHERE a.question_id = ? ORDER BY ${orderBy}`,
      [questionId]
    );
    return rows;
  }

  static async findById(id) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT a.*, u.username, u.avatar FROM answers a JOIN users u ON a.author_id = u.id WHERE a.id = ?',
      [id]
    );
    return rows[0];
  }

  static async update(id, content, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'UPDATE answers SET content = ? WHERE id = ? AND author_id = ?',
      [content, id, authorId]
    );
    return result.affectedRows;
  }

  static async delete(id, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'DELETE FROM answers WHERE id = ? AND author_id = ?',
      [id, authorId]
    );
    return result.affectedRows;
  }

  static async updateVotes(id, delta) {
    const db = getPool();
    await db.execute('UPDATE answers SET votes = votes + ? WHERE id = ?', [delta, id]);
  }

  static async accept(id, questionId) {
    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        'UPDATE answers SET is_accepted = 0 WHERE question_id = ? AND is_accepted = 1',
        [questionId]
      );
      await connection.execute('UPDATE answers SET is_accepted = 1 WHERE id = ?', [id]);
      await connection.execute('UPDATE questions SET is_solved = 1 WHERE id = ?', [questionId]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async getAuthorId(answerId) {
    const db = getPool();
    const [rows] = await db.execute('SELECT author_id FROM answers WHERE id = ?', [answerId]);
    return rows[0]?.author_id;
  }

  static async deleteByQuestionId(questionId) {
    const db = getPool();
    await db.execute('DELETE FROM answers WHERE question_id = ?', [questionId]);
  }
}

module.exports = Answer;
