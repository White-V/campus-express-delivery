<template>
  <div class="home-page">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="banner-inner">
        <div class="banner-text">
          <div class="greeting">
            <span class="wave">👋</span>
            你好，<strong>{{ user?.username }}</strong>
          </div>
          <p class="welcome-desc">{{ welcomeTip.replace(/[🚴📦]/g, '') }}</p>
        </div>
        <div class="banner-cta" v-if="isUser">
          <el-button type="primary" size="large" class="cta-btn" @click="$router.push('/publish')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
            立即发布订单
          </el-button>
        </div>
      </div>
      <!-- 装饰元素 -->
      <div class="banner-decor decor-1"></div>
      <div class="banner-decor decor-2"></div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div
        class="stat-card"
        v-for="(stat, i) in stats"
        :key="i"
        :style="{ '--accent': stat.color, animationDelay: `${i * 80}ms` }"
      >
        <div class="stat-icon-wrap">
          <span class="stat-icon">{{ stat.icon }}</span>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
        <div class="stat-bar" :style="{ background: stat.color }"></div>
      </div>
    </div>

    <!-- 最近订单 -->
    <div class="section">
      <div class="section-header">
        <h3 class="section-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
          最近订单
        </h3>
        <el-button text @click="$router.push('/orders')" class="see-all-btn">查看全部</el-button>
      </div>

      <div class="card-wrap order-table-wrap" v-if="recentOrders.length > 0">
        <el-table :data="recentOrders" @row-click="goDetail" :row-class-name="tableRowClassName">
          <el-table-column prop="order_no" label="订单编号" width="200">
            <template #default="{ row }">
              <div class="order-no">
                <span class="no-text">{{ row.order_no }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="station_name" label="快递站" width="140">
            <template #default="{ row }">
              <div class="cell-with-icon">
                {{ row.station_name }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="物品" width="110">
            <template #default="{ row }">
              <div class="size-badge" :class="row.size_type">{{ SIZE_MAP[row.size_type]?.label }}</div>
            </template>
          </el-table-column>
          <el-table-column label="价格" width="90">
            <template #default="{ row }">
              <span class="price">¥{{ Number(row.price).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="STATUS_MAP[row.status]?.type" size="small" class="status-tag">{{ STATUS_MAP[row.status]?.label }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="to_address" label="配送地址" min-width="160">
            <template #default="{ row }">
              <div class="cell-with-icon">
                {{ row.to_address }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="" width="60">
            <template #default="{ row }">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="card-wrap empty-orders" v-else>
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          </div>
          <p class="empty-title">暂无订单</p>
          <p class="empty-desc">发布第一个订单，让配送员帮你搞定取件</p>
          <el-button type="primary" v-if="isUser" @click="$router.push('/publish')">发布订单</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { getMyOrders, getMyDelivery } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';

const router = useRouter();
const userStore = useUserStore();
const user = computed(() => userStore.user);
const isUser = computed(() => userStore.role === 'user' || userStore.role === 'admin');
const isRider = computed(() => userStore.role === 'rider' || userStore.role === 'admin');
const welcomeTip = computed(() => isRider.value ? '快去抢单赚取佣金吧 🚴' : '需要取快递？发布一个订单让配送员帮你搞定 📦');

const orders = ref([]);
const delivery = ref([]);

const stats = computed(() => {
  const list = isRider.value ? delivery.value : orders.value;
  return [
    { label: '总订单数', value: list.length, color: '#14b8a6', icon: '📋' },
    { label: '待接单', value: list.filter(o => o.status === 'pending').length, color: '#f59e0b', icon: '⏳' },
    { label: '进行中', value: list.filter(o => ['accepted','delivering'].includes(o.status)).length, color: '#2dd4bf', icon: '🚚' },
    { label: '已完成', value: list.filter(o => o.status === 'completed').length, color: '#10b981', icon: '✅' }
  ];
});

const recentOrders = computed(() => (isRider.value ? delivery.value : orders.value).slice(0, 5));

const loadData = async () => {
  try {
    const [ordersRes, deliveryRes] = await Promise.all([getMyOrders(), getMyDelivery()]).catch(async () => {
      const res = await getOrders();
      return [res, res];
    });
    orders.value = ordersRes.data || [];
    delivery.value = deliveryRes.data || [];
  } catch {}
};

const goDetail = (row) => router.push(`/order/${row.id}`);
const tableRowClassName = () => 'clickable-row';

onMounted(loadData);
</script>

<style scoped>
.home-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 32px;
  animation: fadeSlideUp 0.4s var(--ease-out) both;
}

/* 欢迎横幅 */
.welcome-banner {
  background: linear-gradient(135deg, #0d9488 0%, #14b8a6 40%, #2dd4bf 100%);
  border-radius: 20px;
  padding: 32px 36px;
  color: #fff;
  position: relative;
  overflow: hidden;
  margin-bottom: 24px;
}
.banner-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 1;
}
.banner-text {}
.greeting {
  font-size: 22px;
  font-weight: 400;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.greeting strong { font-weight: 700; }
.wave { animation: wave 2s ease-in-out infinite; display: inline-block; }
@keyframes wave { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(20deg); } 75% { transform: rotate(-10deg); } }
.welcome-desc {
  font-size: 15px;
  opacity: 0.85;
  margin: 0;
}
.cta-btn {
  background: #fff !important;
  color: #0d9488 !important;
  border: none !important;
  font-weight: 600;
  border-radius: 12px !important;
  padding: 14px 28px !important;
  font-size: 15px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}
.cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.2) !important; }
.banner-decor {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,0.06);
}
.decor-1 { width: 200px; height: 200px; top: -80px; right: 100px; }
.decor-2 { width: 140px; height: 140px; bottom: -60px; right: 40px; }

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}
@media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }

.stat-card {
  background: var(--bg-surface);
  border-radius: 16px;
  padding: 20px 20px 16px;
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;
  animation: fadeSlideUp 0.4s var(--ease-out) both;
  transition: all 0.2s var(--ease-out);
}
.stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
.stat-icon-wrap {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.stat-icon { font-size: 20px; }
.stat-body { flex: 1; }
.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
  letter-spacing: -0.02em;
}
.stat-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
  font-weight: 500;
}
.stat-bar {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 3px;
  opacity: 0.7;
}

/* 区块 */
.section { margin-bottom: 24px; }
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.section-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.see-all-btn {
  font-size: 13px;
  color: var(--brand-start) !important;
  font-weight: 500;
}
.order-table-wrap { overflow: hidden; }
.order-table-wrap :deep(.el-table) { border: none; }
.order-table-wrap :deep(.clickable-row) { cursor: pointer; }

.order-no .no-text {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-elevated);
  padding: 3px 8px;
  border-radius: 6px;
}
.cell-with-icon { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.cell-icon { font-size: 14px; }
.size-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}
.size-badge.small { background: #dbeafe; color: #2563eb; }
.size-badge.medium { background: #f3e8ff; color: #9333ea; }
.size-badge.large { background: #fef3c7; color: #d97706; }
.size-badge.extra_large { background: #ccfbf1; color: #115e59; }
.price { font-weight: 700; color: var(--coral, #f97316); font-size: 14px; }
.status-tag { border-radius: 20px !important; }

/* 空状态 */
.empty-orders { padding: 48px !important; }
.empty-state { text-align: center; }
.empty-icon { margin-bottom: 16px; }
.empty-title { font-size: 16px; font-weight: 600; color: var(--text-secondary); margin: 0 0 6px; }
.empty-desc { font-size: 13px; color: var(--text-muted); margin: 0 0 20px; }

@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
