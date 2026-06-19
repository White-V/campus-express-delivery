<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <h1>注册新账号</h1>
        <p class="subtitle">欢迎加入校园快递代取平台</p>
      </div>
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" size="large" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号（可选）" size="large" />
        </el-form-item>
        <el-form-item label="身份" prop="role">
          <el-radio-group v-model="form.role" size="large">
            <el-radio value="user">普通用户（发单人）</el-radio>
            <el-radio value="rider">配送员</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码（至少6位）" size="large" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" size="large" show-password />
        </el-form-item>
        <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleRegister">注册</el-button>
      </el-form>
      <div class="footer-links">
        <span>已有账号？</span>
        <router-link to="/login">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { register } from '../api';

const router = useRouter();
const formRef = ref();
const loading = ref(false);

const form = reactive({ username: '', phone: '', role: 'user', password: '', confirmPassword: '' });
const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) return callback(new Error('两次输入的密码不一致'));
  callback();
};
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }, { min: 3, message: '用户名至少3位', trigger: 'blur' }],
  role: [{ required: true, message: '请选择身份', trigger: 'change' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }],
  confirmPassword: [{ required: true, validator: validateConfirm, trigger: 'blur' }]
};

const handleRegister = async () => {
  try { await formRef.value.validate(); } catch { return; }
  loading.value = true;
  try {
    await register({ username: form.username, phone: form.phone, password: form.password, role: form.role });
    ElMessage.success('注册成功，请登录');
    router.push('/login');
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
  max-width: 480px;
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
  font-size: 24px;
  color: #303133;
}
.subtitle {
  color: #909399;
  margin: 0;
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
</style>
