const { getPool } = require('../config/db');

class Question {
  static async create(title, content, tags, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'INSERT INTO questions (title, content, tags, author_id) VALUES (?, ?, ?, ?)',
      [title, content, JSON.stringify(tags), authorId]
    );
    return result.insertId;
  }

  static async findAll(page = 1, pageSize = 10, sort = 'newest', tag = null, search = null) {
    const db = getPool();
    const pageNum = parseInt(page);
    const size = parseInt(pageSize);
    const offset = (pageNum - 1) * size;
    let query = `
      SELECT q.*, u.username, u.avatar 
      FROM questions q 
      JOIN users u ON q.author_id = u.id 
    `;
    const params = [];

    if (tag) {
      query += ' WHERE JSON_CONTAINS(q.tags, JSON_QUOTE(?))';
      params.push(tag);
    }

    if (search) {
      const searchParam = `%${search}%`;
      if (tag) {
        query += ' AND (q.title LIKE ? OR q.content LIKE ?)';
      } else {
        query += ' WHERE (q.title LIKE ? OR q.content LIKE ?)';
      }
      params.push(searchParam, searchParam);
    }

    if (sort === 'hot') {
      query += ' ORDER BY q.votes DESC';
    } else if (sort === 'unsolved') {
      query += tag || search ? ' AND q.is_solved = 0 ORDER BY q.created_at DESC' : ' WHERE q.is_solved = 0 ORDER BY q.created_at DESC';
    } else {
      query += ' ORDER BY q.created_at DESC';
    }

    query += ' LIMIT ' + Number(size) + ' OFFSET ' + Number(offset);

    const [rows] = await db.query(query, params);
    return rows;
  }

  static async findById(id) {
    const db = getPool();
    const [rows] = await db.execute(
      'SELECT q.*, u.username, u.avatar FROM questions q JOIN users u ON q.author_id = u.id WHERE q.id = ?',
      [id]
    );
    return rows[0];
  }

  static async update(id, title, content, tags, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'UPDATE questions SET title = ?, content = ?, tags = ? WHERE id = ? AND author_id = ?',
      [title, content, JSON.stringify(tags), id, authorId]
    );
    return result.affectedRows;
  }

  static async delete(id, authorId) {
    const db = getPool();
    const [result] = await db.execute(
      'DELETE FROM questions WHERE id = ? AND author_id = ?',
      [id, authorId]
    );
    return result.affectedRows;
  }

  static async incrementViews(id) {
    const db = getPool();
    await db.execute('UPDATE questions SET views = views + 1 WHERE id = ?', [id]);
  }

  static async updateVotes(id, delta) {
    const db = getPool();
    await db.execute('UPDATE questions SET votes = votes + ? WHERE id = ?', [delta, id]);
  }

  static async updateAnswersCount(id, delta) {
    const db = getPool();
    await db.execute('UPDATE questions SET answers_count = answers_count + ? WHERE id = ?', [delta, id]);
  }

  static async markAsSolved(id) {
    const db = getPool();
    await db.execute('UPDATE questions SET is_solved = 1 WHERE id = ?', [id]);
  }

  static async count(sort = 'newest', tag = null, search = null) {
    const db = getPool();
    let query = 'SELECT COUNT(*) as count FROM questions q';
    const params = [];

    if (tag) {
      query += ' WHERE JSON_CONTAINS(q.tags, JSON_QUOTE(?))';
      params.push(tag);
    }

    if (search) {
      const searchParam = `%${search}%`;
      if (tag) {
        query += ' AND (q.title LIKE ? OR q.content LIKE ?)';
      } else {
        query += ' WHERE (q.title LIKE ? OR q.content LIKE ?)';
      }
      params.push(searchParam, searchParam);
    }

    if (sort === 'unsolved') {
      query += tag || search ? ' AND q.is_solved = 0' : ' WHERE q.is_solved = 0';
    }

    const [rows] = await db.execute(query, params);
    return rows[0]?.count || 0;
  }
}

module.exports = Question;
