<template>
  <div class="login-page">
    <div class="bg-grid"></div>
    <div class="bg-blob blob-1"></div>
    <div class="bg-blob blob-2"></div>

    <div class="login-container">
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

      <div class="form-side">
        <div class="form-card">
          <div class="form-header">
            <h2>创建账号</h2>
            <p>加入校园快递代取平台</p>
          </div>

          <el-form :model="form" :rules="rules" ref="formRef" size="large">
            <div class="field-group">
              <label class="field-label">用户名</label>
              <el-form-item prop="username" style="margin-bottom:0;">
                <el-input v-model="form.username" placeholder="请输入用户名（至少3位）" />
              </el-form-item>
            </div>

            <div class="field-group">
              <label class="field-label">手机号 <span class="optional">(选填)</span></label>
              <el-form-item prop="phone" style="margin-bottom:0;">
                <el-input v-model="form.phone" placeholder="请输入手机号" />
              </el-form-item>
            </div>

            <div class="field-group">
              <label class="field-label">身份</label>
              <div class="role-cards">
                <div
                  class="role-card"
                  :class="{ active: form.role === 'user' }"
                  @click="form.role = 'user'"
                >
                  <span class="role-icon">📦</span>
                  <span class="role-name">普通用户</span>
                  <span class="role-desc">发布取件需求</span>
                </div>
                <div
                  class="role-card"
                  :class="{ active: form.role === 'rider' }"
                  @click="form.role = 'rider'"
                >
                  <span class="role-icon">🚴</span>
                  <span class="role-name">配送员</span>
                  <span class="role-desc">接单赚取佣金</span>
                </div>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">密码</label>
              <el-form-item prop="password" style="margin-bottom:0;">
                <el-input v-model="form.password" type="password" placeholder="请输入密码（至少6位）" show-password />
              </el-form-item>
            </div>

            <div class="field-group">
              <label class="field-label">确认密码</label>
              <el-form-item prop="confirmPassword" style="margin-bottom:0;">
                <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
              </el-form-item>
            </div>

            <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleRegister">
              <span v-if="!loading">注 册</span>
            </el-button>
          </el-form>

          <div class="form-footer">
            <span>已有账号？</span>
            <router-link to="/login" class="link">返回登录</router-link>
          </div>
        </div>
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

const features = [
  { icon: '⚡', text: '极速接单，专业配送' },
  { icon: '🔒', text: '安全可靠，全程追踪' },
  { icon: '💰', text: '价格透明，费用清晰' }
];

const form = reactive({ username: '', phone: '', role: 'user', password: '', confirmPassword: '' });
const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) return callback(new Error('两次输入的密码不一致'));
  callback();
};
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名至少3位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [{ required: true, validator: validateConfirm, trigger: 'blur' }]
};

const handleRegister = async () => {
  try { await formRef.value.validate(); } catch { return; }
  loading.value = true;
  try {
    await register({ username: form.username, phone: form.phone, password: form.password, role: form.role });
    ElMessage.success({ message: '注册成功，请登录', duration: 1500 });
    router.push('/login');
  } catch {}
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
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(20, 184, 166, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(20, 184, 166, 0.08) 1px, transparent 1px);
  background-size: 48px 48px;
}
.bg-blob { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4; }
.blob-1 { width: 500px; height: 500px; background: radial-gradient(circle, #0d9488, transparent 70%); top: -100px; left: -150px; animation: float 8s ease-in-out infinite; }
.blob-2 { width: 400px; height: 400px; background: radial-gradient(circle, #2dd4bf, transparent 70%); bottom: -80px; right: -100px; animation: float 10s ease-in-out infinite reverse; }

.login-container {
  position: relative;
  z-index: 1;
  display: flex;
  width: 960px;
  max-width: 95vw;
  min-height: 600px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.08);
  animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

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
  position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 50%);
}
.brand-content { position: relative; color: #fff; }
.brand-logo {
  width: 72px; height: 72px; background: rgba(255,255,255,0.15); border-radius: 20px;
  display: flex; align-items: center; justify-content: center; margin-bottom: 24px;
  backdrop-filter: blur(8px); animation: float 6s ease-in-out infinite;
}
.brand-title { font-size: 28px; font-weight: 700; margin: 0 0 12px 0; letter-spacing: -0.02em; }
.brand-slogan { font-size: 16px; opacity: 0.8; margin: 0 0 36px 0; }
.brand-features { display: flex; flex-direction: column; gap: 16px; }
.feature-item { display: flex; align-items: center; gap: 12px; font-size: 14px; opacity: 0.9; }
.feature-icon { font-size: 18px; width: 32px; height: 32px; background: rgba(255,255,255,0.15); border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

.form-side { flex: 1; background: #fff; padding: 48px 48px; display: flex; align-items: center; overflow-y: auto; }
.form-card { width: 100%; max-width: 360px; margin: 0 auto; }
.form-header { margin-bottom: 28px; }
.form-header h2 { font-size: 26px; font-weight: 700; color: #0f172a; margin: 0 0 8px 0; letter-spacing: -0.02em; }
.form-header p { color: #94a3b8; margin: 0; font-size: 15px; }

.field-group { margin-bottom: 16px; }
.field-label { display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 8px; letter-spacing: 0.02em; }
.optional { color: #94a3b8; font-weight: 400; font-size: 12px; }

.role-cards { display: flex; gap: 12px; }
.role-card {
  flex: 1; padding: 14px 16px; border: 2px solid #e2e8f0; border-radius: 12px;
  cursor: pointer; transition: all 0.2s; text-align: center; background: #f8fafc;
}
.role-card:hover { border-color: #5eead4; background: #f0fdfa; }
.role-card.active { border-color: #0d9488; background: #f0fdfa; box-shadow: 0 0 0 3px rgba(20,184,166,0.1); }
.role-icon { font-size: 24px; display: block; margin-bottom: 6px; }
.role-name { font-size: 14px; font-weight: 600; color: #0f172a; display: block; }
.role-desc { font-size: 11px; color: #94a3b8; display: block; margin-top: 2px; }

.submit-btn {
  width: 100%; height: 48px; font-size: 16px; font-weight: 600; letter-spacing: 0.08em;
  border-radius: 12px !important; margin-top: 4px;
  background: linear-gradient(135deg, #0d9488, #14b8a6) !important;
  border: none !important;
  color: #fff !important;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
  box-shadow: 0 4px 16px rgba(20, 184, 166, 0.3) !important;
}
.submit-btn:hover { transform: translateY(-2px) !important; box-shadow: 0 8px 24px rgba(20, 184, 166, 0.4) !important; }
.submit-btn:active { transform: translateY(0) !important; }

.form-footer { text-align: center; margin-top: 20px; font-size: 14px; color: #94a3b8; }
.link { color: #0d9488; font-weight: 600; text-decoration: none; margin-left: 4px; transition: color 0.2s; }
.link:hover { color: #0f766e; }

@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
</style>
