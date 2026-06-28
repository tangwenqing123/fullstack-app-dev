const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  // 通过用户名查找用户
  async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    return rows[0];
  },

  // 通过邮箱查找用户
  async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  },

  // 通过ID查找用户
  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, avatar, bio, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  // 创建用户
  async create(userData) {
    const { username, email, password } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );
    return result.insertId;
  },

  // 更新用户信息
  async update(id, userData) {
    const { avatar, bio } = userData;
    const [result] = await pool.execute(
      'UPDATE users SET avatar = ?, bio = ? WHERE id = ?',
      [avatar || null, bio || null, id]
    );
    return result.affectedRows;
  },

  // 更新密码
  async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const [result] = await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
    return result.affectedRows;
  },

  // 验证密码
  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
};

module.exports = User;
