<template>
  <el-container class="layout">
    <el-header class="header">
      <div class="header-inner">
        <div class="brand" @click="$router.push('/home')">
          <span class="logo">📦</span>
          <span class="title">校园快递代取平台</span>
        </div>
        <el-menu mode="horizontal" :default-active="activeMenu" class="menu" @select="onSelect">
          <el-menu-item index="home">首页</el-menu-item>
          <el-menu-item index="publish" v-if="isUser">发布订单</el-menu-item>
          <el-menu-item index="orders">我的订单</el-menu-item>
          <el-menu-item index="delivery" v-if="isRider">配送任务</el-menu-item>
          <el-menu-item index="profile">个人中心</el-menu-item>
        </el-menu>
        <div class="user-area">
          <span class="username">{{ user?.username }}</span>
          <el-tag :type="roleTagType" size="small">{{ roleLabel }}</el-tag>
          <el-button type="danger" size="small" plain @click="handleLogout">退出</el-button>
        </div>
      </div>
    </el-header>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useUserStore } from '../stores/user';
import { logout } from '../api';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const user = computed(() => userStore.user);
const isUser = computed(() => userStore.role === 'user' || userStore.role === 'admin');
const isRider = computed(() => userStore.role === 'rider' || userStore.role === 'admin');
const activeMenu = computed(() => route.name?.toLowerCase() || 'home');
const roleLabel = computed(() => {
  const map = { user: '普通用户', rider: '配送员', admin: '管理员' };
  return map[userStore.role] || '用户';
});
const roleTagType = computed(() => {
  const map = { user: 'info', rider: 'success', admin: 'warning' };
  return map[userStore.role] || 'info';
});

const onSelect = (index) => router.push(`/${index}`);

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' });
    try { await logout(); } catch {}
    userStore.logout();
    ElMessage.success('已退出登录');
    router.push('/login');
  } catch {}
};
</script>

<style scoped>
.layout {
  min-height: 100vh;
}
.header {
  background: #fff;
  padding: 0;
  border-bottom: 1px solid #ebeef5;
  height: 64px;
}
.header-inner {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}
.brand {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-right: 40px;
}
.logo {
  font-size: 26px;
  margin-right: 10px;
}
.title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
}
.menu {
  border-bottom: none;
  flex: 1;
}
.user-area {
  display: flex;
  align-items: center;
  gap: 10px;
}
.username {
  font-size: 14px;
  color: #303133;
}
</style>
