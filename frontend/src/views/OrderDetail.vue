<template>
  <div class="page-container">
    <h2 class="page-title">📄 订单详情</h2>
    <div class="card-wrap" v-if="order">
      <el-descriptions :column="2" border title="订单基础信息">
        <el-descriptions-item label="订单编号">{{ order.order_no }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="STATUS_MAP[order.status]?.type">{{ STATUS_MAP[order.status]?.label }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="物品类型">{{ SIZE_MAP[order.size_type]?.label }}</el-descriptions-item>
        <el-descriptions-item label="价格">¥{{ Number(order.price).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="发单人">{{ order.user_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="配送员">{{ order.rider_name || '未接单' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ new Date(order.created_at).toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ order.updated_at ? new Date(order.updated_at).toLocaleString() : '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-descriptions :column="1" border title="取件与配送信息" style="margin-top: 20px;">
        <el-descriptions-item label="快递站">{{ order.station_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="快递单号">{{ order.express_code || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="取件码">{{ order.pickup_code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="取件地址">{{ order.from_address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="配送至">{{ order.to_address }}</el-descriptions-item>
      </el-descriptions>

      <div class="actions" style="margin-top: 20px;">
        <el-button @click="$router.back()">返回</el-button>
        <el-button type="danger" v-if="order.status === 'pending' && isMyOrder" @click="cancel">取消订单</el-button>
        <el-button type="success" v-if="order.status === 'pending' && isRider" @click="accept">抢单</el-button>
        <el-button type="primary" v-if="order.status === 'accepted' && isMyRider" @click="start">开始配送</el-button>
        <el-button type="success" v-if="(order.status === 'accepted' || order.status === 'delivering') && isMyRider" @click="complete">完成配送</el-button>
      </div>
    </div>
    <div v-else class="card-wrap">
      <el-empty description="加载中..." />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getOrderDetail, cancelOrder, acceptOrder, startDelivery, completeOrder } from '../api';
import { STATUS_MAP, SIZE_MAP } from '../utils/constants';
import { useUserStore } from '../stores/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const order = ref(null);

const isMyOrder = computed(() => order.value?.user_id === userStore.user?.id);
const isMyRider = computed(() => order.value?.rider_id === userStore.user?.id);
const isRider = computed(() => userStore.role === 'rider' || userStore.role === 'admin');

const load = async () => {
  try {
    const res = await getOrderDetail(route.params.id);
    order.value = res.data;
  } catch {}
};

const cancel = async () => {
  try {
    await ElMessageBox.confirm('确定取消此订单？', '提示', { type: 'warning' });
    await cancelOrder(order.value.id);
    ElMessage.success('已取消');
    load();
  } catch {}
};

const accept = async () => {
  try {
    await ElMessageBox.confirm('确定接下此订单？', '提示', { type: 'success' });
    await acceptOrder(order.value.id);
    ElMessage.success('接单成功');
    load();
  } catch {}
};

const start = async () => {
  try {
    await startDelivery(order.value.id);
    ElMessage.success('已开始配送');
    load();
  } catch {}
};

const complete = async () => {
  try {
    await ElMessageBox.confirm('确定已完成配送？', '提示', { type: 'success' });
    await completeOrder(order.value.id);
    ElMessage.success('订单已完成');
    load();
  } catch {}
};

onMounted(load);
</script>

<style scoped>
.actions {
  display: flex;
  gap: 10px;
}
</style>
