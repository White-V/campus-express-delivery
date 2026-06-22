<template>
  <el-container class="layout">
    <el-header class="header">
      <div class="header-inner">
        <!-- 品牌 -->
        <div class="brand" @click="$router.push('/home')">
          <div class="brand-icon">
            <svg width="28" height="28" viewBox="0 0 56 56" fill="none">
              <path d="M28 8L10 20V40L28 52L46 40V20L28 8Z" stroke="#0d9488" stroke-width="3" stroke-linejoin="round"/>
              <path d="M28 8V28M28 28L10 20M28 28L46 20" stroke="#0d9488" stroke-width="3" stroke-linejoin="round"/>
              <circle cx="28" cy="40" r="5" fill="#0d9488"/>
            </svg>
          </div>
          <span class="title">校园快递代取平台</span>
        </div>

        <!-- 导航 -->
        <el-menu mode="horizontal" :default-active="activeMenu" class="nav-menu" @select="onSelect">
          <el-menu-item index="home">首页</el-menu-item>
          <el-menu-item index="publish" v-if="isUser">发布订单</el-menu-item>
          <el-menu-item index="orders">我的订单</el-menu-item>
          <el-menu-item index="delivery" v-if="isRider">配送任务</el-menu-item>
          <el-menu-item index="profile">个人中心</el-menu-item>
        </el-menu>

        <!-- 用户区 -->
        <div class="user-area">
          <div class="user-info">
            <div class="user-avatar">{{ user?.username?.charAt(0)?.toUpperCase() || 'U' }}</div>
            <div class="user-meta">
              <span class="username">{{ user?.username }}</span>
              <el-tag :type="roleTagType" size="small" class="role-tag">{{ roleLabel }}</el-tag>
            </div>
          </div>
          <el-button type="danger" size="small" plain class="logout-btn" @click="handleLogout">退出</el-button>
        </div>
      </div>
    </el-header>

    <el-main class="main-content">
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
.layout { min-height: 100vh; background: var(--bg-base); }

.header {
  background: var(--bg-surface) !important;
  padding: 0;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  height: 64px;
}
.header-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 24px;
  gap: 0;
}

/* 品牌 */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
  margin-right: 32px;
  text-decoration: none;
}
.brand-icon {
  width: 36px; height: 36px;
  background: var(--brand-bg);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}
.brand:hover .brand-icon { transform: scale(1.05) rotate(-3deg); }
.title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
  letter-spacing: -0.01em;
}

/* 导航菜单 */
.nav-menu {
  border-bottom: none !important;
  flex: 1;
  background: transparent !important;
}
.nav-menu .el-menu-item {
  height: 64px;
  line-height: 64px;
  padding: 0 16px;
  font-weight: 500;
  color: var(--text-secondary) !important;
  background: transparent !important;
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 8px;
  transition: all 0.2s var(--ease-out);
  margin-right: 4px;
}
.menu-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--border);
  transition: all 0.2s;
}
.nav-menu .el-menu-item:hover {
  color: var(--brand-start) !important;
  background: var(--brand-bg) !important;
}
.nav-menu .el-menu-item:hover .menu-dot {
  background: var(--brand-start);
  box-shadow: 0 0 6px rgba(20, 184, 166, 0.5);
}
.nav-menu .el-menu-item.is-active {
  color: var(--brand-start) !important;
  font-weight: 600;
}
.nav-menu .el-menu-item.is-active .menu-dot {
  background: var(--brand-start);
  width: 8px; height: 8px;
  box-shadow: 0 0 8px rgba(20, 184, 166, 0.5);
}
.nav-menu .el-menu-item.is-active::after {
  display: none;
}

/* 用户区 */
.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  margin-left: 16px;
  padding-left: 20px;
  border-left: 1px solid var(--border);
}
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}
.user-avatar {
  width: 34px; height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--brand-start), var(--brand-end));
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.user-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.username {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1;
}
.role-tag {
  border-radius: 20px !important;
  font-size: 11px !important;
  padding: 0 8px !important;
  height: 18px !important;
  line-height: 18px !important;
}
.logout-btn {
  border-radius: 8px !important;
  font-size: 13px;
}

.main-content {
  padding: 0;
}
</style>
