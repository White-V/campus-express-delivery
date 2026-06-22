<template>
  <div class="page-container">
    <h2 class="page-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
      我的订单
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
          <el-button type="primary" size="default" @click="$router.push('/publish')" class="publish-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
            发布订单
          </el-button>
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
          <el-table-column label="价格" width="90">
            <template #default="{ row }"><span class="price-text">¥{{ Number(row.price).toFixed(2) }}</span></template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="STATUS_MAP[row.status]?.type" size="small">{{ STATUS_MAP[row.status]?.label }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="to_address" label="配送地址" min-width="150" />
          <el-table-column prop="rider_name" label="配送员" width="100">
            <template #default="{ row }">
              <span class="rider-name" v-if="row.rider_name">{{ row.rider_name }}</span>
              <span class="no-rider" v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140" fixed="right">
            <template #default="{ row }">
              <div class="action-btns">
                <el-button size="small" @click.stop="$router.push(`/order/${row.id}`)">详情</el-button>
                <el-button size="small" type="danger" plain v-if="row.status === 'pending'" @click.stop="cancel(row.id)">取消</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="empty-state" v-else>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
        <p class="empty-title">暂无订单</p>
        <p class="empty-desc">点击右上角按钮发布你的第一个订单</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getMyOrders, cancelOrder } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';

const router = useRouter();
const orders = ref([]);
const filter = reactive({ status: 'all', keyword: '' });

const tabs = [
  { label: '全部', value: 'all' },
  { label: '待接单', value: 'pending' },
  { label: '进行中', value: 'accepted' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
];

const filteredOrders = computed(() => {
  let list = orders.value || [];
  if (filter.status !== 'all') list = list.filter(o => o.status === filter.status);
  if (filter.keyword) list = list.filter(o => o.order_no.toLowerCase().includes(filter.keyword.toLowerCase()));
  return list;
});

const loadData = async () => {
  try { orders.value = (await getMyOrders({ status: filter.status === 'all' ? undefined : filter.status, keyword: filter.keyword })).data || []; } catch {}
};
const cancel = async (id) => {
  try {
    await ElMessageBox.confirm('确定取消此订单吗？', '提示', { type: 'warning' });
    await cancelOrder(id);
    ElMessage.success('已取消');
    loadData();
  } catch {}
};
const goDetail = (row) => router.push(`/order/${row.id}`);
onMounted(loadData);
</script>

<style scoped>
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.status-tabs { display: flex; gap: 6px; }
.tab-btn {
  padding: 7px 16px; border-radius: 20px; border: 1px solid var(--border);
  background: transparent; cursor: pointer; font-size: 13px; font-weight: 500;
  color: var(--text-secondary); transition: all 0.15s;
}
.tab-btn:hover { border-color: var(--brand-light); color: var(--brand-start); }
.tab-btn.active { background: var(--brand-start); color: #fff; border-color: var(--brand-start); }
.toolbar-right { display: flex; align-items: center; gap: 10px; }
.search-box {
  display: flex; align-items: center; gap: 8px;
  background: var(--bg-base); border: 1px solid var(--border); border-radius: 20px;
  padding: 7px 14px; width: 220px; transition: border-color 0.2s;
}
.search-box:focus-within { border-color: var(--brand-start); }
.search-box input { border: none; background: transparent; outline: none; font-size: 13px; flex: 1; color: var(--text-primary); }
.search-box input::placeholder { color: var(--text-muted); }
.clear-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); font-size: 16px; padding: 0; line-height: 1; }
.publish-btn { border-radius: 20px !important; display: flex; align-items: center; gap: 5px; font-weight: 500; }
.mono-tag { font-family: monospace; font-size: 12px; color: var(--text-secondary); background: var(--bg-elevated); padding: 3px 8px; border-radius: 6px; }
.size-badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.size-badge.small { background: #dbeafe; color: #2563eb; } .size-badge.medium { background: #f3e8ff; color: #9333ea; } .size-badge.large { background: #fef3c7; color: #d97706; } .size-badge.extra_large { background: #ccfbf1; color: #115e59; }
.price-text { font-weight: 700; color: var(--coral, #f97316); font-size: 14px; }
.rider-name { font-weight: 500; color: var(--text-secondary); }
.no-rider { color: var(--text-muted); }
.action-btns { display: flex; gap: 6px; }
.empty-state { text-align: center; padding: 60px 0; }
.empty-title { font-size: 16px; font-weight: 600; color: var(--text-secondary); margin: 16px 0 6px; }
.empty-desc { font-size: 13px; color: var(--text-muted); margin: 0; }
</style>
