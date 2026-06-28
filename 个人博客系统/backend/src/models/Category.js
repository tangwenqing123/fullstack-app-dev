const pool = require('../config/db');

const Category = {
  // 获取所有分类
  async findAll() {
    const [rows] = await pool.execute('SELECT * FROM categories ORDER BY created_at DESC');
    return rows;
  },

  // 通过ID获取分类
  async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0];
  },

  // 创建分类
  async create(categoryData) {
    const { name, description } = categoryData;
    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    return result.insertId;
  },

  // 更新分类
  async update(id, categoryData) {
    const { name, description } = categoryData;
    const [result] = await pool.execute(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );
    return result.affectedRows;
  },

  // 删除分类
  async delete(id) {
    const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows;
  }
};

module.exports = Category;
