let pool = null;

const mysql = require('mysql2/promise');
require('dotenv').config();

const initPool = async () => {
  if (pool) return pool;
  
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });

    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    await connection.end();

    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const dbConnection = await pool.getConnection();

    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        avatar VARCHAR(255) DEFAULT NULL,
        points INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(200) NOT NULL,
        content MEDIUMTEXT NOT NULL,
        tags JSON DEFAULT NULL,
        author_id INT NOT NULL,
        views INT DEFAULT 0,
        answers_count INT DEFAULT 0,
        votes INT DEFAULT 0,
        is_solved BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_created_at (created_at),
        INDEX idx_votes (votes),
        INDEX idx_is_solved (is_solved)
      )
    `);

    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS answers (
        id INT PRIMARY KEY AUTO_INCREMENT,
        content MEDIUMTEXT NOT NULL,
        question_id INT NOT NULL,
        author_id INT NOT NULL,
        votes INT DEFAULT 0,
        is_accepted BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_question_id (question_id),
        INDEX idx_created_at (created_at)
      )
    `);

    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS votes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        target_type ENUM('question', 'answer') NOT NULL,
        target_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_vote (user_id, target_type, target_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS point_logs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        delta INT NOT NULL,
        reason VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    const [users] = await dbConnection.execute('SELECT COUNT(*) as count FROM users');
    if (users[0].count === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('123456', 10);
      await dbConnection.execute(
        'INSERT INTO users (username, email, password, points) VALUES (?, ?, ?, ?)',
        ['admin', 'admin@example.com', hashedPassword, 100]
      );
      await dbConnection.execute(
        'INSERT INTO questions (title, content, tags, author_id, views, answers_count, votes, is_solved) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ['如何学习 React?', '我想学习 React，请问有什么好的学习资源推荐？', '["React", "前端", "学习"]', 1, 100, 1, 20, true]
      );
      await dbConnection.execute(
        'INSERT INTO answers (content, question_id, author_id, votes, is_accepted) VALUES (?, ?, ?, ?, ?)',
        ['推荐官方文档和 React 入门教程，然后多实践项目。', 1, 1, 15, true]
      );
    }

    dbConnection.release();
    console.log('Database initialized successfully');
    return pool;
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};

const getPool = () => {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initPool() first.');
  }
  return pool;
};

module.exports = { initPool, getPool };
