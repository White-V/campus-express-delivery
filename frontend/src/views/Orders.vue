<template>
  <div class="page-container">
    <h2 class="page-title">📋 我的订单</h2>
    <div class="card-wrap">
      <div class="filter-bar">
        <el-radio-group v-model="filter.status" @change="loadData">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="pending">待接单</el-radio-button>
          <el-radio-button value="accepted">进行中</el-radio-button>
          <el-radio-button value="completed">已完成</el-radio-button>
          <el-radio-button value="cancelled">已取消</el-radio-button>
        </el-radio-group>
        <el-input v-model="filter.keyword" placeholder="搜索订单编号" style="width: 220px; margin-left: 16px;" clearable @clear="loadData" />
        <el-button type="primary" plain @click="loadData">查询</el-button>
        <el-button type="primary" @click="$router.push('/publish')" style="margin-left: auto;">发布新订单</el-button>
      </div>
      <el-table :data="filteredOrders" empty-text="暂无订单" style="margin-top: 20px; width: 100%;" @row-click="goDetail">
        <el-table-column prop="order_no" label="订单编号" width="220" />
        <el-table-column prop="station_name" label="快递站" width="160" />
        <el-table-column label="物品类型" width="100">
          <template #default="{ row }">{{ SIZE_MAP[row.size_type]?.label }}</template>
        </el-table-column>
        <el-table-column label="价格" width="100">
          <template #default="{ row }">¥{{ Number(row.price).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="STATUS_MAP[row.status]?.type">{{ STATUS_MAP[row.status]?.label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="to_address" label="配送地址" min-width="180" />
        <el-table-column prop="rider_name" label="配送员" width="100" />
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button size="small" @click.stop="$router.push(`/order/${row.id}`)">详情</el-button>
            <el-button size="small" type="danger" v-if="row.status === 'pending'" @click.stop="cancel(row.id)">取消</el-button>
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
import { getMyOrders, cancelOrder } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';

const router = useRouter();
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
    const res = await getMyOrders({ status: filter.status === 'all' ? undefined : filter.status, keyword: filter.keyword });
    orders.value = res.data || [];
  } catch {}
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
.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
</style>
