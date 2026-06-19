<template>
  <div class="page-container">
    <div class="welcome-card card-wrap">
      <div class="welcome-text">
        <h2>👋 你好，{{ user?.username }}！</h2>
        <p class="desc">欢迎使用校园快递代取平台。{{ welcomeTip }}</p>
      </div>
      <div class="quick-actions">
        <el-button type="primary" size="large" v-if="isUser" @click="$router.push('/publish')">
          <el-icon><Edit /></el-icon>
          立即发布订单
        </el-button>
      </div>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="6" v-for="(stat, i) in stats" :key="i">
        <div class="stat-card card-wrap" :style="{ borderTop: `3px solid ${stat.color}` }">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">{{ stat.value }}</div>
        </div>
      </el-col>
    </el-row>

    <div class="card-wrap" style="margin-top: 20px;">
      <div class="page-title" style="margin-bottom: 15px;">📋 最近订单</div>
      <el-table :data="recentOrders" empty-text="暂无订单" style="width: 100%;" @row-click="goDetail">
        <el-table-column prop="order_no" label="订单编号" width="220" />
        <el-table-column prop="station_name" label="快递站" width="160" />
        <el-table-column label="物品类型" width="120">
          <template #default="{ row }">{{ SIZE_MAP[row.size_type]?.label || row.size_type }}</template>
        </el-table-column>
        <el-table-column label="价格" width="100">
          <template #default="{ row }">¥{{ Number(row.price).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="STATUS_MAP[row.status]?.type">{{ STATUS_MAP[row.status]?.label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="to_address" label="配送地址" />
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">{{ new Date(row.created_at).toLocaleString() }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { getMyOrders, getMyDelivery, getOrders } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';

const router = useRouter();
const userStore = useUserStore();
const user = computed(() => userStore.user);
const isUser = computed(() => userStore.role === 'user' || userStore.role === 'admin');
const isRider = computed(() => userStore.role === 'rider' || userStore.role === 'admin');
const welcomeTip = computed(() => isRider.value ? '快去抢单赚取佣金吧！' : '需要取快递？发布一个订单让配送员帮你搞定！');

const orders = ref([]);
const delivery = ref([]);

const stats = computed(() => {
  const list = isRider.value ? delivery.value : orders.value;
  return [
    { label: '总订单数', value: list.length, color: '#409eff' },
    { label: '待接单', value: list.filter(o => o.status === 'pending').length, color: '#e6a23c' },
    { label: '进行中', value: list.filter(o => o.status === 'accepted' || o.status === 'delivering').length, color: '#67c23a' },
    { label: '已完成', value: list.filter(o => o.status === 'completed').length, color: '#909399' }
  ];
});

const recentOrders = computed(() => {
  const list = isRider.value ? delivery.value : orders.value;
  return list.slice(0, 5);
});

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

onMounted(loadData);
</script>

<style scoped>
.welcome-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}
.welcome-card h2 {
  margin: 0 0 8px 0;
  color: #fff;
}
.welcome-card .desc {
  margin: 0;
  opacity: 0.9;
}
.welcome-card .el-button {
  background: #fff;
  color: #667eea;
  border-color: #fff;
}
.welcome-card .el-button:hover {
  background: #f5f7fa;
}
.stats-row {
  margin-top: 20px;
}
.stat-card {
  text-align: center;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}
.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}
</style>
