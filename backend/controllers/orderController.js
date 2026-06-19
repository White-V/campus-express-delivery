const OrderModel = require('../models/orderModel');
const StationModel = require('../models/stationModel');

const OrderController = {
  async calcPrice(req, res) {
    try {
      const { size_type, floor } = req.body;
      if (!size_type) {
        return res.status(400).json({ code: 400, message: '缺少物品类型' });
      }
      const price = OrderModel.calcPrice(size_type, floor);
      res.json({ code: 200, message: 'ok', data: { price, base_price: OrderModel.PRICE_MAP[size_type] } });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async createOrder(req, res) {
    try {
      const { express_station_id, express_code, pickup_code, size_type, floor, from_address, to_address } = req.body;
      if (!express_station_id || !size_type || !to_address) {
        return res.status(400).json({ code: 400, message: '缺少必填字段' });
      }
      const station = await StationModel.getStationById(express_station_id);
      if (!station) {
        return res.status(400).json({ code: 400, message: '快递站不存在' });
      }
      const result = await OrderModel.create({
        user_id: req.user.id,
        express_station_id,
        express_code: express_code || '',
        pickup_code: pickup_code || '',
        size_type,
        floor,
        from_address: from_address || station.location || station.name,
        to_address
      });
      res.json({ code: 200, message: '订单创建成功（模拟支付成功）', data: result });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async getOrderDetail(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      if (!order) {
        return res.status(404).json({ code: 404, message: '订单不存在' });
      }
      res.json({ code: 200, message: 'ok', data: order });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async listOrders(req, res) {
    try {
      const { status = 'all', keyword } = req.query;
      const orders = await OrderModel.list({
        userId: req.user.id,
        riderId: req.user.id,
        status,
        role: req.user.role,
        keyword
      });
      res.json({ code: 200, message: 'ok', data: orders });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async myOrders(req, res) {
    try {
      const { status = 'all', keyword } = req.query;
      const orders = await OrderModel.list({
        userId: req.user.id,
        status,
        role: 'user',
        keyword
      });
      res.json({ code: 200, message: 'ok', data: orders });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async myDelivery(req, res) {
    try {
      const { status = 'all', keyword } = req.query;
      const orders = await OrderModel.list({
        riderId: req.user.id,
        status,
        role: 'rider',
        keyword
      });
      res.json({ code: 200, message: 'ok', data: orders });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async cancelOrder(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      if (!order) {
        return res.status(404).json({ code: 404, message: '订单不存在' });
      }
      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ code: 403, message: '无权取消该订单' });
      }
      if (order.status !== 'pending') {
        return res.status(400).json({ code: 400, message: '仅待接单状态可取消' });
      }
      const ok = await OrderModel.cancel(id, order.user_id);
      if (!ok) return res.status(400).json({ code: 400, message: '取消失败' });
      res.json({ code: 200, message: '订单已取消' });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async acceptOrder(req, res) {
    try {
      if (req.user.role !== 'rider' && req.user.role !== 'admin') {
        return res.status(403).json({ code: 403, message: '只有配送员可以接单' });
      }
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      if (!order) {
        return res.status(404).json({ code: 404, message: '订单不存在' });
      }
      if (order.status !== 'pending') {
        return res.status(400).json({ code: 400, message: '订单已被接单或已处理' });
      }
      const ok = await OrderModel.accept(id, req.user.id);
      if (!ok) return res.status(400).json({ code: 400, message: '接单失败' });
      res.json({ code: 200, message: '接单成功' });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async startDelivering(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      if (!order) {
        return res.status(404).json({ code: 404, message: '订单不存在' });
      }
      if (order.rider_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ code: 403, message: '无权操作此订单' });
      }
      const ok = await OrderModel.startDelivering(id, order.rider_id);
      if (!ok) return res.status(400).json({ code: 400, message: '操作失败' });
      res.json({ code: 200, message: '已开始配送' });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async completeOrder(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      if (!order) {
        return res.status(404).json({ code: 404, message: '订单不存在' });
      }
      if (order.rider_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ code: 403, message: '无权操作此订单' });
      }
      const ok = await OrderModel.complete(id, order.rider_id);
      if (!ok) return res.status(400).json({ code: 400, message: '操作失败' });
      res.json({ code: 200, message: '订单已完成' });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  }
};

module.exports = OrderController;
