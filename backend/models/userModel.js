const pool = require('../config/db');

const UserModel = {
  async create({ username, password, phone, role = 'user' }) {
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, phone, role) VALUES (?, ?, ?, ?)',
      [username, password, phone, role]
    );
    return result.insertId;
  },

  async findByUsername(username) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0];
  },

  async findById(id) {
    const [rows] = await pool.execute('SELECT id, username, phone, role, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  },

  async update(id, { phone, password }) {
    if (password) {
      await pool.execute('UPDATE users SET phone = ?, password = ? WHERE id = ?', [phone, password, id]);
    } else {
      await pool.execute('UPDATE users SET phone = ? WHERE id = ?', [phone, id]);
    }
    return true;
  }
};

module.exports = UserModel;
