<template>
  <div class="login-page">
    <!-- 背景装饰 -->
    <div class="bg-grid"></div>
    <div class="bg-blob blob-1"></div>
    <div class="bg-blob blob-2"></div>

    <div class="login-container">
      <!-- 左侧品牌区 -->
      <div class="brand-side">
        <div class="brand-content">
          <div class="brand-logo">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="56" height="56" rx="16" fill="white" fill-opacity="0.2"/>
              <path d="M28 12L16 20V36L28 44L40 36V20L28 12Z" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M28 12V28M28 28L16 20M28 28L40 20" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
              <circle cx="28" cy="36" r="4" fill="white"/>
            </svg>
          </div>
          <h1 class="brand-title">校园快递代取平台</h1>
          <p class="brand-slogan">让校园快递触手可及</p>
          <div class="brand-features">
            <div class="feature-item" v-for="f in features" :key="f.text">
              <span class="feature-icon">{{ f.icon }}</span>
              <span>{{ f.text }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="form-side">
        <div class="form-card">
          <div class="form-header">
            <h2>欢迎回来</h2>
            <p>请登录您的账号</p>
          </div>

          <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="handleLogin" size="large">
            <div class="field-group">
              <label class="field-label">用户名</label>
              <el-form-item prop="username" style="margin-bottom:0;">
                <el-input
                  v-model="form.username"
                  placeholder="请输入用户名"
                  :prefix-icon="UserIcon"
                />
              </el-form-item>
            </div>

            <div class="field-group">
              <label class="field-label">密码</label>
              <el-form-item prop="password" style="margin-bottom:0;">
                <el-input
                  v-model="form.password"
                  type="password"
                  placeholder="请输入密码"
                  show-password
                  :prefix-icon="LockIcon"
                />
              </el-form-item>
            </div>

            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              :loading="loading"
              @click="handleLogin"
            >
              <span v-if="!loading">登 录</span>
            </el-button>
          </el-form>

          <div class="form-footer">
            <span>还没有账号？</span>
            <router-link to="/register" class="link">立即注册</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, h } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { login } from '../api';
import { useUserStore } from '../stores/user';

const router = useRouter();
const userStore = useUserStore();
const formRef = ref();
const loading = ref(false);

const UserIcon = h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
  h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
  h('circle', { cx: 12, cy: 7, r: 4 })
]);
const LockIcon = h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
  h('rect', { x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }),
  h('path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' })
]);

const features = [
  { icon: '⚡', text: '极速接单，专业配送' },
  { icon: '🔒', text: '安全可靠，全程追踪' },
  { icon: '💰', text: '价格透明，费用清晰' }
];

const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ]
};

const handleLogin = async () => {
  try { await formRef.value.validate(); } catch { return; }
  loading.value = true;
  try {
    const res = await login({ username: form.username, password: form.password });
    userStore.setLogin(res.data.token, res.data.user);
    ElMessage.success({ message: '登录成功', duration: 1500 });
    router.push('/home');
  } catch { /* error handled by interceptor */ }
  loading.value = false;
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  position: relative;
  overflow: hidden;
}

/* 网格背景 */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(20, 184, 166, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(20, 184, 166, 0.08) 1px, transparent 1px);
  background-size: 48px 48px;
}

/* 渐变光斑 */
.bg-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}
.blob-1 {
  width: 500px; height: 500px;
  background: radial-gradient(circle, #0d9488, transparent 70%);
  top: -100px; left: -150px;
  animation: float 8s ease-in-out infinite;
}
.blob-2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #2dd4bf, transparent 70%);
  bottom: -80px; right: -100px;
  animation: float 10s ease-in-out infinite reverse;
}

/* 主容器 */
.login-container {
  position: relative;
  z-index: 1;
  display: flex;
  width: 920px;
  max-width: 95vw;
  min-height: 560px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.08);
  animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* 左侧品牌 */
.brand-side {
  flex: 0 0 380px;
  background: linear-gradient(145deg, #0d9488 0%, #14b8a6 50%, #2dd4bf 100%);
  padding: 48px 40px;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
}
.brand-side::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 50%);
}
.brand-content {
  position: relative;
  color: #fff;
}
.brand-logo {
  width: 72px; height: 72px;
  background: rgba(255,255,255,0.15);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  backdrop-filter: blur(8px);
  animation: float 6s ease-in-out infinite;
}
.brand-title {
  font-family: 'Outfit', sans-serif;
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 12px 0;
  letter-spacing: -0.02em;
}
.brand-slogan {
  font-size: 16px;
  opacity: 0.8;
  margin: 0 0 36px 0;
}
.brand-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  opacity: 0.9;
}
.feature-icon {
  font-size: 18px;
  width: 32px; height: 32px;
  background: rgba(255,255,255,0.15);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 右侧表单 */
.form-side {
  flex: 1;
  background: #fff;
  padding: 48px 48px;
  display: flex;
  align-items: center;
}
.form-card { width: 100%; max-width: 340px; margin: 0 auto; }

.form-header {
  margin-bottom: 36px;
}
.form-header h2 {
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px 0;
  letter-spacing: -0.02em;
}
.form-header p {
  color: #94a3b8;
  margin: 0;
  font-size: 15px;
}

.field-group {
  margin-bottom: 20px;
}
.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
  letter-spacing: 0.02em;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.08em;
  border-radius: 12px !important;
  margin-top: 8px;
  background: linear-gradient(135deg, #0d9488, #14b8a6) !important;
  border: none !important;
  color: #fff !important;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
  box-shadow: 0 4px 16px rgba(20, 184, 166, 0.3) !important;
}
.submit-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 8px 24px rgba(20, 184, 166, 0.4) !important;
}
.submit-btn:active {
  transform: translateY(0) !important;
}

.form-footer {
  text-align: center;
  margin-top: 28px;
  font-size: 14px;
  color: #94a3b8;
}
.link {
  color: #0d9488;
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
  transition: color 0.2s;
}
.link:hover { color: #0f766e; }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
</style>
