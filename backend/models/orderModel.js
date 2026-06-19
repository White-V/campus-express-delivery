const pool = require('../config/db');

const PRICE_MAP = {
  small: 2.00,
  medium: 3.00,
  large: 6.00,
  extra_large: 12.00
};

function calcPrice(sizeType, floor) {
  let price = PRICE_MAP[sizeType] || 2.00;
  if (sizeType === 'extra_large' && floor && floor >= 4) {
    price += 2.00;
  }
  return price;
}

function generateOrderNo() {
  const ts = Date.now().toString();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return 'EXP' + ts + rand;
}

const OrderModel = {
  calcPrice,
  generateOrderNo,
  PRICE_MAP,

  async create(data) {
    const orderNo = data.order_no || generateOrderNo();
    const price = calcPrice(data.size_type, data.floor);
    const [result] = await pool.execute(
      `INSERT INTO orders (order_no, user_id, express_station_id, express_code, pickup_code, size_type, price, floor, from_address, to_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [orderNo, data.user_id, data.express_station_id, data.express_code, data.pickup_code, data.size_type, price, data.floor || null, data.from_address, data.to_address]
    );
    return { id: result.insertId, order_no: orderNo, price };
  },

  async findById(id) {
    const [rows] = await pool.execute(`
      SELECT o.*, s.name as station_name, s.location as station_location,
        u1.username as user_name, u2.username as rider_name
      FROM orders o
      LEFT JOIN express_stations s ON o.express_station_id = s.id
      LEFT JOIN users u1 ON o.user_id = u1.id
      LEFT JOIN users u2 ON o.rider_id = u2.id
      WHERE o.id = ?
    `, [id]);
    return rows[0];
  },

  async findByOrderNo(orderNo) {
    const [rows] = await pool.execute('SELECT * FROM orders WHERE order_no = ?', [orderNo]);
    return rows[0];
  },

  async list({ userId, riderId, status, role, keyword, offset = 0, limit = 50 }) {
    let sql = `
      SELECT o.*, s.name as station_name, u1.username as user_name, u2.username as rider_name
      FROM orders o
      LEFT JOIN express_stations s ON o.express_station_id = s.id
      LEFT JOIN users u1 ON o.user_id = u1.id
      LEFT JOIN users u2 ON o.rider_id = u2.id
      WHERE 1=1
    `;
    const params = [];
    if (role === 'user' && userId) {
      sql += ' AND o.user_id = ?';
      params.push(userId);
    }
    if (role === 'rider' && riderId) {
      sql += ' AND (o.rider_id = ? OR o.status = ?)';
      params.push(riderId, 'pending');
    }
    if (status && status !== 'all') {
      sql += ' AND o.status = ?';
      params.push(status);
    }
    if (keyword) {
      sql += ' AND (o.order_no LIKE ? OR o.express_code LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }
    sql += ` ORDER BY o.id DESC LIMIT ${limit} OFFSET ${offset}`;
    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  async updateStatus(id, status) {
    const [result] = await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return result.affectedRows > 0;
  },

  async accept(id, riderId) {
    const [result] = await pool.execute(
      "UPDATE orders SET status = 'accepted', rider_id = ? WHERE id = ? AND status = 'pending'",
      [riderId, id]
    );
    return result.affectedRows > 0;
  },

  async startDelivering(id, riderId) {
    const [result] = await pool.execute(
      "UPDATE orders SET status = 'delivering' WHERE id = ? AND rider_id = ? AND status = 'accepted'",
      [id, riderId]
    );
    return result.affectedRows > 0;
  },

  async complete(id, riderId) {
    const [result] = await pool.execute(
      "UPDATE orders SET status = 'completed' WHERE id = ? AND rider_id = ? AND status IN ('accepted', 'delivering')",
      [id, riderId]
    );
    return result.affectedRows > 0;
  },

  async cancel(id, userId) {
    const [result] = await pool.execute(
      "UPDATE orders SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'pending'",
      [id, userId]
    );
    return result.affectedRows > 0;
  }
};

module.exports = OrderModel;
