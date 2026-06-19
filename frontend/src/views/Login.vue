<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <h1>校园快递代取平台</h1>
        <p class="subtitle">便捷 · 高效 · 安全</p>
      </div>
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent="handleLogin">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" size="large" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" show-password />
        </el-form-item>
        <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleLogin">登录</el-button>
      </el-form>
      <div class="footer-links">
        <span>还没有账号？</span>
        <router-link to="/register">立即注册</router-link>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { login } from '../api';
import { useUserStore } from '../stores/user';

const router = useRouter();
const userStore = useUserStore();
const formRef = ref();
const loading = ref(false);

const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }]
};

const handleLogin = async () => {
  try {
    await formRef.value.validate();
  } catch { return; }
  loading.value = true;
  try {
    const res = await login({ username: form.username, password: form.password });
    userStore.setLogin(res.data.token, res.data.user);
    ElMessage.success('登录成功');
    router.push('/home');
  } catch {
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}
.login-box {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}
.login-header {
  text-align: center;
  margin-bottom: 30px;
}
.login-header h1 {
  margin: 0 0 8px 0;
  font-size: 26px;
  color: #303133;
}
.subtitle {
  color: #909399;
  margin: 0;
  font-size: 14px;
}
.submit-btn {
  width: 100%;
  margin-top: 10px;
}
.footer-links {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #606266;
}
.footer-links a {
  color: #409eff;
  text-decoration: none;
  margin-left: 6px;
}
.tip {
  margin-top: 20px;
  font-size: 12px;
}
</style>
