const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  // 先不指定数据库连接
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    multipleStatements: true
  });

  // 创建数据库
  await connection.query('CREATE DATABASE IF NOT EXISTS blog_db');
  console.log('✅ 数据库 blog_db 已创建');

  // 使用数据库
  await connection.query('USE blog_db');

  // 创建用户表
  await connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      username VARCHAR(20) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      avatar VARCHAR(255) DEFAULT NULL,
      bio VARCHAR(500) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await connection.query('CREATE INDEX idx_username ON users(username)');
  await connection.query('CREATE INDEX idx_email ON users(email)');
  console.log('✅ 用户表 users 已创建');

  // 创建分类表
  await connection.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(50) NOT NULL UNIQUE,
      description VARCHAR(200) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ 分类表 categories 已创建');

  // 创建文章表
  await connection.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(200) NOT NULL,
      content MEDIUMTEXT NOT NULL,
      cover VARCHAR(500) DEFAULT NULL,
      category_id INT,
      tags JSON DEFAULT NULL,
      author_id INT NOT NULL,
      views INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await connection.query('CREATE INDEX idx_author_id ON posts(author_id)');
  await connection.query('CREATE INDEX idx_category_id ON posts(category_id)');
  await connection.query('CREATE INDEX idx_created_at ON posts(created_at)');
  console.log('✅ 文章表 posts 已创建');

  // 插入默认分类
  await connection.query(`
    INSERT INTO categories (name, description) VALUES
    ('技术', '编程、开发、架构相关'),
    ('生活', '日常生活、感悟'),
    ('随笔', '杂谈、随笔')
  `);
  console.log('✅ 默认分类已插入');

  await connection.end();
  console.log('✅ 数据库初始化完成！');
}

initDatabase().catch(console.error);
