export const STATUS_MAP = {
  pending: { label: '待接单', type: 'warning', color: '#e6a23c' },
  accepted: { label: '已接单', type: 'primary', color: '#409eff' },
  delivering: { label: '配送中', type: 'primary', color: '#409eff' },
  completed: { label: '已完成', type: 'success', color: '#67c23a' },
  cancelled: { label: '已取消', type: 'info', color: '#909399' }
};

export const SIZE_MAP = {
  small: { label: '小件', desc: '巴掌大小物品', price: 2 },
  medium: { label: '中件', desc: '鞋盒大小物品', price: 3 },
  large: { label: '大件', desc: '较大或 5kg 以内', price: 6 },
  extra_large: { label: '超大件', desc: '行李箱大小或 10kg 以内', price: 12 }
};

export const ROLE_MAP = {
  user: '普通用户',
  rider: '配送员',
  admin: '管理员'
};
