const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');

const UserController = {
  async getProfile(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ code: 404, message: '用户不存在' });
      }
      res.json({ code: 200, message: 'ok', data: user });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  },

  async updateProfile(req, res) {
    try {
      const { phone, password, oldPassword } = req.body;
      const user = await UserModel.findByUsername(req.user.username);
      let newPwd = null;
      if (password) {
        if (!oldPassword) {
          return res.status(400).json({ code: 400, message: '修改密码需输入原密码' });
        }
        const valid = await bcrypt.compare(oldPassword, user.password);
        if (!valid) {
          return res.status(400).json({ code: 400, message: '原密码错误' });
        }
        if (password.length < 6) {
          return res.status(400).json({ code: 400, message: '新密码长度不能小于6位' });
        }
        newPwd = await bcrypt.hash(password, 10);
      }
      await UserModel.update(req.user.id, { phone: phone || user.phone, password: newPwd });
      res.json({ code: 200, message: '修改成功' });
    } catch (err) {
      res.status(500).json({ code: 500, message: '服务器错误: ' + err.message });
    }
  }
};

module.exports = UserController;
