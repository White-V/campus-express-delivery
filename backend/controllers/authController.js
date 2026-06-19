const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const config = require('../config/config');

const AuthController = {
  async register(req, res) {
    try {
      const { username, password, phone, role } = req.body;
      if (!username || !password) {
        return res.status(400).json({ code: 400, message: '用户名和密码不能为空' });
      }
      if (password.length < 6) {
        return res.status(400).json({ code: 400, message: '密码长度不能小于6位' });
      }
      const exists = await UserModel.findByUsername(username);
      if (exists) {
        return res.status(400).json({ code: 400, message: '用户名已存在' });
      }
      const hashedPwd = await bcrypt.hash(password, 10);
      const userRole = (role === 'rider' || role === 'admin') ? role : 'user';
      const id = await UserModel.create({ username, password: hashedPwd, phone, role: userRole });
      res.json({ code: 200, message: '注册成功', data: { id, username } });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async login(req, res) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ code: 400, message: '用户名和密码不能为空' });
      }
      const user = await UserModel.findByUsername(username);
      if (!user) {
        return res.status(400).json({ code: 400, message: '用户不存在' });
      }
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(400).json({ code: 400, message: '密码错误' });
      }
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      );
      res.json({
        code: 200,
        message: '登录成功',
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            phone: user.phone,
            role: user.role
          }
        }
      });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async logout(req, res) {
    res.json({ code: 200, message: '已退出登录' });
  }
};

module.exports = AuthController;
