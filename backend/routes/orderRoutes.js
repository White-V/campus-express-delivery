const express = require('express');
const OrderController = require('../controllers/orderController');
const { auth, requireRider } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, OrderController.listOrders);
router.post('/', auth, OrderController.createOrder);
router.post('/calc-price', auth, OrderController.calcPrice);
router.get('/my', auth, OrderController.myOrders);
router.get('/delivery', auth, OrderController.myDelivery);
router.get('/:id', auth, OrderController.getOrderDetail);
router.put('/:id/cancel', auth, OrderController.cancelOrder);
router.put('/:id/accept', auth, OrderController.acceptOrder);
router.put('/:id/start', auth, OrderController.startDelivering);
router.put('/:id/complete', auth, OrderController.completeOrder);

module.exports = router;
