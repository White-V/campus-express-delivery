const jwt = require('jsonwebtoken');
const config = require('../config/config');

function auth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录或 Token 无效' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: 'Token 已过期或无效' });
  }
}

function requireRider(req, res, next) {
  if (req.user && req.user.role === 'rider') return next();
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ code: 403, message: '权限不足，需配送员角色' });
}

module.exports = { auth, requireRider };
