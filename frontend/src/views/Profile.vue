<template>
  <div class="page-container">
    <h2 class="page-title">👤 个人中心</h2>
    <el-row :gutter="20">
      <el-col :sm="10">
        <div class="card-wrap profile-card">
          <div class="avatar">👤</div>
          <div class="username">{{ user?.username }}</div>
          <el-tag :type="roleTagType" size="large">{{ roleLabel }}</el-tag>
          <div class="info-row mt20">
            <span class="label">手机号：</span>
            <span>{{ user?.phone || '未绑定' }}</span>
          </div>
          <div class="info-row">
            <span class="label">注册时间：</span>
            <span>{{ user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-' }}</span>
          </div>
        </div>
      </el-col>
      <el-col :sm="14">
        <div class="card-wrap">
          <h3 style="margin-top:0;">修改信息</h3>
          <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="form.oldPassword" type="password" placeholder="仅在修改密码时填写" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="password">
              <el-input v-model="form.password" type="password" placeholder="留空则不修改" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="loading" @click="submit">保存</el-button>
              <el-button @click="loadProfile">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-col>
    </el-row>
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
const rules = {
  password: [{ min: 6, message: '新密码至少6位', trigger: 'blur' }]
};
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
    ElMessage.success('保存成功');
    loadProfile();
  } catch {}
  loading.value = false;
};

onMounted(loadProfile);
</script>

<style scoped>
.profile-card {
  text-align: center;
  padding: 40px 24px;
}
.avatar {
  font-size: 60px;
  margin-bottom: 10px;
}
.username {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #303133;
}
.info-row {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}
.info-row .label {
  color: #909399;
}
.mt20 { margin-top: 20px; }
</style>
