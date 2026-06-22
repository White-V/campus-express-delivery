<template>
  <div class="page-container">
    <h2 class="page-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      个人中心
    </h2>

    <div class="profile-grid">
      <!-- 用户卡片 -->
      <div class="card-wrap profile-card">
        <div class="avatar-ring">
          <div class="avatar">{{ user?.username?.charAt(0)?.toUpperCase() || 'U' }}</div>
        </div>
        <div class="user-name">{{ user?.username }}</div>
        <el-tag :type="roleTagType" size="large" class="role-tag">{{ roleLabel }}</el-tag>
        <div class="profile-meta">
          <div class="meta-item">
            <span class="meta-label">手机号</span>
            <span class="meta-val">{{ user?.phone || '未绑定' }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">注册时间</span>
            <span class="meta-val">{{ user?.created_at ? new Date(user.created_at).toLocaleDateString('zh-CN') : '-' }}</span>
          </div>
        </div>
        <div class="role-badge" :class="userStore.role">
          <span>{{ roleLabel }}</span>
        </div>
      </div>

      <!-- 设置表单 -->
      <div class="card-wrap settings-card">
        <div class="settings-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          修改个人信息
        </div>
        <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
          <div class="field-group">
            <label class="field-label">用户名</label>
            <div class="field-value disabled">{{ user?.username }}</div>
          </div>

          <div class="field-group">
            <label class="field-label">手机号</label>
            <el-form-item prop="phone" style="margin-bottom:0;">
              <el-input v-model="form.phone" placeholder="请输入手机号" />
            </el-form-item>
          </div>

          <el-divider />

          <div class="field-group">
            <label class="field-label">原密码</label>
            <el-form-item style="margin-bottom:0;">
              <el-input v-model="form.oldPassword" type="password" placeholder="仅在修改密码时填写" show-password />
            </el-form-item>
          </div>

          <div class="field-group">
            <label class="field-label">新密码</label>
            <el-form-item prop="password" style="margin-bottom:0;">
              <el-input v-model="form.password" type="password" placeholder="留空则不修改密码" show-password />
            </el-form-item>
          </div>

          <div class="form-actions">
            <el-button @click="loadProfile">重置</el-button>
            <el-button type="primary" :loading="loading" @click="submit">保存修改</el-button>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getProfile, updateProfile } from '../api';
import { useUserStore } from '../stores/user';

const userStore = useUserStore();
const user = computed(() => userStore.user);
const roleLabel = computed(() => {
  const map = { user: '普通用户', rider: '配送员', admin: '管理员' };
  return map[userStore.role] || '用户';
});
const roleTagType = computed(() => {
  const map = { user: 'info', rider: 'success', admin: 'warning' };
  return map[userStore.role] || 'info';
});

const form = reactive({ phone: '', oldPassword: '', password: '' });
const rules = { password: [{ min: 6, message: '新密码至少6位', trigger: 'blur' }] };
const formRef = ref();
const loading = ref(false);

const loadProfile = async () => {
  try {
    const res = await getProfile();
    userStore.updateUser(res.data);
    form.phone = res.data.phone || '';
    form.oldPassword = '';
    form.password = '';
  } catch {}
};

const submit = async () => {
  try { await formRef.value.validate(); } catch { return; }
  loading.value = true;
  try {
    await updateProfile({ phone: form.phone, oldPassword: form.oldPassword || undefined, password: form.password || undefined });
    ElMessage.success('修改成功');
    loadProfile();
  } catch {}
  loading.value = false;
};

onMounted(loadProfile);
</script>

<style scoped>
.profile-grid { display: flex; gap: 20px; align-items: flex-start; }
.profile-card { width: 280px; flex-shrink: 0; text-align: center; padding: 40px 28px; }
.avatar-ring {
  width: 88px; height: 88px; border-radius: 50%;
  background: linear-gradient(135deg, var(--brand-start), var(--brand-end));
  padding: 3px; margin: 0 auto 16px;
  box-shadow: 0 8px 24px rgba(20, 184, 166, 0.3);
}
.avatar {
  width: 100%; height: 100%; border-radius: 50%;
  background: #fff; color: var(--brand-start);
  font-size: 36px; font-weight: 700; font-family: 'Outfit', sans-serif;
  display: flex; align-items: center; justify-content: center;
}
.user-name { font-size: 22px; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; }
.role-tag { border-radius: 20px !important; margin-bottom: 20px; }
.profile-meta { display: flex; flex-direction: column; gap: 10px; text-align: left; }
.meta-item { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--text-secondary); }
.meta-label { font-size: 13px; color: var(--text-muted); }
.meta-val { color: var(--text-primary); font-weight: 500; }
.role-badge {
  margin-top: 20px; padding: 6px 20px; border-radius: 20px;
  font-size: 12px; font-weight: 600; display: inline-block;
}
.role-badge.user { background: var(--info-bg); color: var(--info); }
.role-badge.rider { background: var(--success-bg); color: var(--success); }
.role-badge.admin { background: var(--warning-bg); color: var(--warning); }

.settings-card { flex: 1; min-width: 0; }
.settings-header {
  font-size: 16px; font-weight: 700; color: var(--text-primary);
  margin-bottom: 24px; display: flex; align-items: center; gap: 8px;
}
.field-group { margin-bottom: 16px; }
.field-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; display: block; }
.field-value { font-size: 15px; color: var(--text-muted); padding: 10px 12px; background: var(--bg-elevated); border-radius: 8px; }
.field-value.disabled { cursor: not-allowed; }
.form-actions { display: flex; gap: 10px; margin-top: 8px; justify-content: flex-end; }
</style>
