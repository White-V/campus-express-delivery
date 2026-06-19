const pool = require('../config/db');

const StationModel = {
  async getAllStations() {
    const [rows] = await pool.query('SELECT * FROM express_stations ORDER BY id');
    return rows;
  },

  async getStationById(id) {
    const [rows] = await pool.execute('SELECT * FROM express_stations WHERE id = ?', [id]);
    return rows[0];
  },

  async getAllBuildings() {
    const [rows] = await pool.query('SELECT * FROM buildings ORDER BY type, area, name');
    return rows;
  },

  async getBuildingById(id) {
    const [rows] = await pool.execute('SELECT * FROM buildings WHERE id = ?', [id]);
    return rows[0];
  }
};

module.exports = StationModel;
