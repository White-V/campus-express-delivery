const mysql = require('mysql2/promise');
const config = require('./config');

async function initDatabase() {
  console.log('开始初始化数据库...');

  const rootConn = await mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password,
    port: config.port,
    multipleStatements: true
  });

  try {
    await rootConn.execute(`CREATE DATABASE IF NOT EXISTS ${config.database} DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`数据库 ${config.database} 创建成功`);
    await rootConn.end();

    const pool = require('./db');

    const tables = [
      `CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        role ENUM('user', 'rider', 'admin') NOT NULL DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      `CREATE TABLE IF NOT EXISTS express_stations (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        location VARCHAR(255),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      `CREATE TABLE IF NOT EXISTS buildings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        type ENUM('dorm', 'library', 'apartment', 'classroom') NOT NULL,
        area VARCHAR(20),
        floors INT,
        rooms_per_floor INT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      `CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_no VARCHAR(32) NOT NULL UNIQUE,
        user_id INT NOT NULL,
        rider_id INT,
        express_station_id INT NOT NULL,
        express_code VARCHAR(50),
        pickup_code VARCHAR(20),
        size_type ENUM('small', 'medium', 'large', 'extra_large') NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        floor INT,
        status ENUM('pending', 'accepted', 'delivering', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
        from_address VARCHAR(100),
        to_address VARCHAR(200),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (rider_id) REFERENCES users(id),
        FOREIGN KEY (express_station_id) REFERENCES express_stations(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      `CREATE TABLE IF NOT EXISTS order_history (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id INT NOT NULL,
        operator_id INT,
        old_status VARCHAR(20),
        new_status VARCHAR(20),
        remark VARCHAR(255),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
    ];

    for (const sql of tables) {
      await pool.query(sql);
    }
    console.log('数据表创建完成');

    const [stations] = await pool.query('SELECT COUNT(*) as cnt FROM express_stations');
    if (stations[0].cnt === 0) {
      await pool.query(`
        INSERT INTO express_stations (name, location) VALUES
        ('三餐一楼快递站', '三餐一楼快递站'),
        ('三餐二楼快递站', '三餐二楼快递站'),
        ('校门口快递点', '校大门右侧收发室');
      `);
      console.log('快递站数据初始化完成');
    }

    const [buildings] = await pool.query('SELECT COUNT(*) as cnt FROM buildings');
    if (buildings[0].cnt === 0) {
      const buildingData = [];
      for (let i = 1; i <= 12; i++) buildingData.push(['A' + i, 'dorm', 'A区', 6, 12]);
      for (let i = 1; i <= 9; i++) buildingData.push(['B' + i, 'dorm', 'B区', 6, 20]);
      for (let i = 1; i <= 16; i++) buildingData.push(['C' + i, 'dorm', 'C区', 5, 10]);
      for (let i = 1; i <= 2; i++) buildingData.push(['D' + i, 'dorm', 'D区', 4, 16]);
      buildingData.push(['图书馆', 'library', null, 1, 1]);
      buildingData.push(['青年公寓', 'apartment', null, 6, 20]);
      buildingData.push(['理工楼', 'classroom', null, 6, 30]);

      await pool.query(`INSERT INTO buildings (name, type, area, floors, rooms_per_floor) VALUES ${buildingData.map(() => '(?, ?, ?, ?, ?)').join(',')}`, buildingData.flat());
      console.log('建筑数据初始化完成');
    }

    const [users] = await pool.query('SELECT COUNT(*) as cnt FROM users');
    if (users[0].cnt === 0) {
      const bcrypt = require('bcryptjs');
      const hash1 = await bcrypt.hash('123456', 10);
      const hash2 = await bcrypt.hash('123456', 10);
      await pool.query(`
        INSERT INTO users (username, password, phone, role) VALUES
        ('testuser', ?, '13800000001', 'user'),
        ('testrider', ?, '13800000002', 'rider');
      `, [hash1, hash2]);
      console.log('测试用户创建完成（用户名: testuser / testrider, 密码: 123456）');
    }

    console.log('数据库初始化完成 ✅');
    process.exit(0);
  } catch (err) {
    console.error('初始化失败:', err.message);
    process.exit(1);
  }
}

initDatabase();
