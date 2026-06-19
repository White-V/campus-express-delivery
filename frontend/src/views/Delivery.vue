<template>
  <div class="page-container">
    <h2 class="page-title">🚚 配送任务</h2>
    <div class="card-wrap">
      <div class="filter-bar">
        <el-radio-group v-model="filter.status" @change="loadData">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="pending">可抢单</el-radio-button>
          <el-radio-button value="accepted">已接单</el-radio-button>
          <el-radio-button value="delivering">配送中</el-radio-button>
          <el-radio-button value="completed">已完成</el-radio-button>
        </el-radio-group>
        <el-input v-model="filter.keyword" placeholder="搜索订单编号" style="width: 220px; margin-left: 16px;" clearable @clear="loadData" />
        <el-button type="primary" plain @click="loadData">查询</el-button>
      </div>
      <el-table :data="filteredOrders" empty-text="暂无订单" style="margin-top: 20px; width: 100%;" @row-click="goDetail">
        <el-table-column prop="order_no" label="订单编号" width="220" />
        <el-table-column prop="station_name" label="快递站" width="160" />
        <el-table-column label="物品类型" width="100">
          <template #default="{ row }">{{ SIZE_MAP[row.size_type]?.label }}</template>
        </el-table-column>
        <el-table-column label="佣金" width="100">
          <template #default="{ row }">¥{{ Number(row.price).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="STATUS_MAP[row.status]?.type">{{ STATUS_MAP[row.status]?.label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="to_address" label="配送地址" min-width="180" />
        <el-table-column prop="user_name" label="发单人" width="110" />
        <el-table-column label="操作" width="240">
          <template #default="{ row }">
            <el-button size="small" @click.stop="$router.push(`/order/${row.id}`)">详情</el-button>
            <el-button size="small" type="success" v-if="row.status === 'pending'" @click.stop="accept(row.id)">抢单</el-button>
            <el-button size="small" type="primary" v-if="row.status === 'accepted' && row.rider_id === currentUserId" @click.stop="start(row.id)">开始配送</el-button>
            <el-button size="small" type="success" v-if="(row.status === 'accepted' || row.status === 'delivering') && row.rider_id === currentUserId" @click.stop="complete(row.id)">完成配送</el-button>
          </template>
        </el-table-column>
      </el-table>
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

const filteredOrders = computed(() => {
  let list = orders.value || [];
  if (filter.status !== 'all') list = list.filter(o => o.status === filter.status);
  if (filter.keyword) list = list.filter(o => o.order_no.includes(filter.keyword));
  return list;
});

const loadData = async () => {
  try {
    const res = await getMyDelivery({ status: filter.status === 'all' ? undefined : filter.status, keyword: filter.keyword });
    orders.value = res.data || [];
  } catch {}
};

const accept = async (id) => {
  try {
    await ElMessageBox.confirm('确定接下此订单吗？', '提示', { type: 'success' });
    await acceptOrder(id);
    ElMessage.success('接单成功');
    loadData();
  } catch {}
};

const start = async (id) => {
  try {
    await startDelivery(id);
    ElMessage.success('已开始配送');
    loadData();
  } catch {}
};

const complete = async (id) => {
  try {
    await ElMessageBox.confirm('确定已完成配送吗？', '提示', { type: 'success' });
    await completeOrder(id);
    ElMessage.success('订单已完成');
    loadData();
  } catch {}
};

const goDetail = (row) => router.push(`/order/${row.id}`);

onMounted(loadData);
</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
</style>
