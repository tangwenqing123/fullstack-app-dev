const pool = require('../config/db');

const Post = {
  // 获取文章列表（支持分页、分类、搜索）
  async findAll(options = {}) {
    const { page = 1, pageSize = 10, categoryId, keyword } = options;
    const offset = (page - 1) * pageSize;

    let query = `
      SELECT p.id, p.title, p.content, p.cover, p.tags, p.views, p.created_at, p.updated_at,
             u.id as author_id, u.username as author_name, u.avatar as author_avatar,
             c.id as category_id, c.name as category_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (categoryId) {
      query += ' AND p.category_id = ?';
      params.push(categoryId);
    }

    if (keyword) {
      query += ' AND (p.title LIKE ? OR p.content LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    // 获取总数
    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // 分页查询
    query += ` ORDER BY p.created_at DESC LIMIT ${parseInt(pageSize)} OFFSET ${offset}`;

    const [rows] = await pool.query(query, params);

    // 解析 tags JSON
    const posts = rows.map(post => ({
      ...post,
      tags: post.tags ? (typeof post.tags === 'string' ? JSON.parse(post.tags) : post.tags) : []
    }));

    return { posts, total };
  },

  // 获取文章详情
  async findById(id) {
    const [rows] = await pool.execute(`
      SELECT p.*,
             u.id as author_id, u.username as author_name, u.avatar as author_avatar, u.bio as author_bio,
             c.id as category_id, c.name as category_name
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id]);

    if (rows[0]) {
      // 增加浏览量
      await pool.execute('UPDATE posts SET views = views + 1 WHERE id = ?', [id]);
      rows[0].tags = rows[0].tags ? (typeof rows[0].tags === 'string' ? JSON.parse(rows[0].tags) : rows[0].tags) : [];
    }

    return rows[0];
  },

  // 创建文章
  async create(postData) {
    const { title, content, cover, category_id, tags, author_id } = postData;
    const tagsJson = tags ? JSON.stringify(tags) : null;

    const [result] = await pool.execute(
      'INSERT INTO posts (title, content, cover, category_id, tags, author_id) VALUES (?, ?, ?, ?, ?, ?)',
      [title, content, cover || null, category_id || null, tagsJson, author_id]
    );
    return result.insertId;
  },

  // 更新文章
  async update(id, postData) {
    const { title, content, cover, category_id, tags } = postData;
    const tagsJson = tags ? JSON.stringify(tags) : null;

    const [result] = await pool.execute(
      'UPDATE posts SET title = ?, content = ?, cover = ?, category_id = ?, tags = ? WHERE id = ?',
      [title, content, cover || null, category_id || null, tagsJson, id]
    );
    return result.affectedRows;
  },

  // 删除文章
  async delete(id) {
    const [result] = await pool.execute('DELETE FROM posts WHERE id = ?', [id]);
    return result.affectedRows;
  },

  // 获取用户的文章
  async findByAuthorId(authorId, options = {}) {
    const { page = 1, pageSize = 10 } = options;
    const offset = (page - 1) * pageSize;

    const [rows] = await pool.query(`
      SELECT p.*, c.name as category_name
      FROM posts p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.author_id = ?
      ORDER BY p.created_at DESC
      LIMIT ${parseInt(pageSize)} OFFSET ${offset}
    `, [authorId]);

    return rows;
  }
};

module.exports = Post;
