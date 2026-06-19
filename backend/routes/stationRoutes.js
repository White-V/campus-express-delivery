const express = require('express');
const StationController = require('../controllers/stationController');

const router = express.Router();

router.get('/stations', StationController.getStations);
router.get('/buildings', StationController.getBuildings);
router.get('/addresses/:buildingId', StationController.getBuildingDetail);

module.exports = router;
