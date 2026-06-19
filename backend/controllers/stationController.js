const StationModel = require('../models/stationModel');

const StationController = {
  async getStations(req, res) {
    try {
      const stations = await StationModel.getAllStations();
      res.json({ code: 200, message: 'ok', data: stations });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async getBuildings(req, res) {
    try {
      const buildings = await StationModel.getAllBuildings();
      const grouped = {
        dorm: buildings.filter(b => b.type === 'dorm').reduce((acc, b) => {
          const area = b.area || '其他';
          if (!acc[area]) acc[area] = [];
          acc[area].push(b);
          return acc;
        }, {}),
        library: buildings.filter(b => b.type === 'library'),
        apartment: buildings.filter(b => b.type === 'apartment'),
        classroom: buildings.filter(b => b.type === 'classroom')
      };
      res.json({ code: 200, message: 'ok', data: grouped, list: buildings });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async getBuildingDetail(req, res) {
    try {
      const { buildingId } = req.params;
      const building = await StationModel.getBuildingById(buildingId);
      if (!building) {
        return res.status(404).json({ code: 404, message: '建筑不存在' });
      }
      const addresses = [];
      for (let floor = 1; floor <= building.floors; floor++) {
        for (let room = 1; room <= building.rooms_per_floor; room++) {
          const roomNo = `${floor}${room.toString().padStart(2, '0')}`;
          addresses.push({ floor, room_no: roomNo, label: `${building.name}-${roomNo}` });
        }
      }
      res.json({ code: 200, message: 'ok', data: { building, addresses } });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  }
};

module.exports = StationController;
