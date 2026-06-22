<template>
  <div class="page-container">
    <h2 class="page-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
      配送任务
    </h2>
    <div class="card-wrap">
      <div class="toolbar">
        <div class="status-tabs">
          <button v-for="tab in tabs" :key="tab.value" class="tab-btn" :class="{ active: filter.status === tab.value }" @click="filter.status = tab.value; loadData()">
            {{ tab.label }}
          </button>
        </div>
        <div class="toolbar-right">
          <div class="search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input v-model="filter.keyword" placeholder="搜索订单编号" @keyup.enter="loadData" />
            <button v-if="filter.keyword" class="clear-btn" @click="filter.keyword=''; loadData()">×</button>
          </div>
        </div>
      </div>

      <div class="table-wrap" v-if="filteredOrders.length > 0">
        <el-table :data="filteredOrders" @row-click="goDetail">
          <el-table-column prop="order_no" label="订单编号" width="180">
            <template #default="{ row }">
              <span class="mono-tag">{{ row.order_no }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="station_name" label="快递站" width="150" />
          <el-table-column label="物品" width="100">
            <template #default="{ row }">
              <div class="size-badge" :class="row.size_type">{{ SIZE_MAP[row.size_type]?.label }}</div>
            </template>
          </el-table-column>
          <el-table-column label="佣金" width="90">
            <template #default="{ row }"><span class="price-text">¥{{ Number(row.price).toFixed(2) }}</span></template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="STATUS_MAP[row.status]?.type" size="small">{{ STATUS_MAP[row.status]?.label }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="to_address" label="配送地址" min-width="160" />
          <el-table-column prop="user_name" label="发单人" width="100" />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <div class="action-btns">
                <el-button size="small" @click.stop="$router.push(`/order/${row.id}`)">详情</el-button>
                <el-button size="small" type="success" v-if="row.status === 'pending'" @click.stop="accept(row.id)">抢单</el-button>
                <el-button size="small" type="primary" v-if="row.status === 'accepted' && row.rider_id === currentUserId" @click.stop="start(row.id)">开始配送</el-button>
                <el-button size="small" type="success" v-if="(row.status === 'accepted' || row.status === 'delivering') && row.rider_id === currentUserId" @click.stop="complete(row.id)">完成配送</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="empty-state" v-else>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5"><rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
        <p class="empty-title">暂无配送任务</p>
        <p class="empty-desc">去"可抢单"列表接单吧</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getMyDelivery, acceptOrder, startDelivery, completeOrder } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';
import { useUserStore } from '../stores/user';

const router = useRouter();
const userStore = useUserStore();
const currentUserId = computed(() => userStore.user?.id);
const orders = ref([]);
const filter = reactive({ status: 'all', keyword: '' });

const tabs = [
  { label: '全部', value: 'all' },
  { label: '可抢单', value: 'pending' },
  { label: '已接单', value: 'accepted' },
  { label: '配送中', value: 'delivering' },
  { label: '已完成', value: 'completed' }
];

const filteredOrders = computed(() => {
  let list = orders.value || [];
  if (filter.status !== 'all') list = list.filter(o => o.status === filter.status);
  if (filter.keyword) list = list.filter(o => o.order_no.toLowerCase().includes(filter.keyword.toLowerCase()));
  return list;
});

const loadData = async () => {
  try { orders.value = (await getMyDelivery({ status: filter.status === 'all' ? undefined : filter.status, keyword: filter.keyword })).data || []; } catch {}
};
const accept = async (id) => {
  try { await ElMessageBox.confirm('确定接下此订单吗？', '提示', { type: 'success' }); await acceptOrder(id); ElMessage.success('接单成功'); loadData(); } catch {}
};
const start = async (id) => {
  try { await startDelivery(id); ElMessage.success('已开始配送'); loadData(); } catch {}
};
const complete = async (id) => {
  try { await ElMessageBox.confirm('确定已完成配送吗？', '提示', { type: 'success' }); await completeOrder(id); ElMessage.success('订单已完成'); loadData(); } catch {}
};
const goDetail = (row) => router.push(`/order/${row.id}`);
onMounted(loadData);
</script>

<style scoped>
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.status-tabs { display: flex; gap: 6px; }
.tab-btn { padding: 7px 16px; border-radius: 20px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--text-secondary); transition: all 0.15s; }
.tab-btn:hover { border-color: var(--brand-light); color: var(--brand-start); }
.tab-btn.active { background: var(--brand-start); color: #fff; border-color: var(--brand-start); }
.toolbar-right { display: flex; align-items: center; gap: 10px; }
.search-box { display: flex; align-items: center; gap: 8px; background: var(--bg-base); border: 1px solid var(--border); border-radius: 20px; padding: 7px 14px; width: 220px; transition: border-color 0.2s; }
.search-box:focus-within { border-color: var(--brand-start); }
.search-box input { border: none; background: transparent; outline: none; font-size: 13px; flex: 1; color: var(--text-primary); }
.search-box input::placeholder { color: var(--text-muted); }
.clear-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); font-size: 16px; padding: 0; line-height: 1; }
.mono-tag { font-family: monospace; font-size: 12px; color: var(--text-secondary); background: var(--bg-elevated); padding: 3px 8px; border-radius: 6px; }
.size-badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.size-badge.small { background: #dbeafe; color: #2563eb; } .size-badge.medium { background: #f3e8ff; color: #9333ea; } .size-badge.large { background: #fef3c7; color: #d97706; } .size-badge.extra_large { background: #ccfbf1; color: #115e59; }
.price-text { font-weight: 700; color: var(--success); font-size: 14px; }
.action-btns { display: flex; gap: 6px; flex-wrap: wrap; }
.empty-state { text-align: center; padding: 60px 0; }
.empty-title { font-size: 16px; font-weight: 600; color: var(--text-secondary); margin: 16px 0 6px; }
.empty-desc { font-size: 13px; color: var(--text-muted); margin: 0; }
</style>
