<template>
  <div class="login-container">
    <!-- Security Background Elements -->
    <div class="login-background">
      <div class="security-grid"></div>
      <div class="encryption-layers">
        <div class="encryption-layer layer-1"></div>
        <div class="encryption-layer layer-2"></div>
        <div class="encryption-layer layer-3"></div>
      </div>
      <div class="protection-shield"></div>
      <div class="secure-connections">
        <div class="secure-node node-1">
          <div class="node-pulse"></div>
          <shield-outlined class="node-icon" />
        </div>
        <div class="secure-node node-2">
          <div class="node-pulse"></div>
          <lock-outlined class="node-icon" />
        </div>
        <div class="secure-node node-3">
          <div class="node-pulse"></div>
          <safety-certificate-outlined class="node-icon" />
        </div>
        <div class="secure-node node-4">
          <div class="node-pulse"></div>
          <key-outlined class="node-icon" />
        </div>
      </div>
      <div class="login-overlay"></div>
    </div>
    
    <div class="login-content">
      <!-- Login Card -->
      <a-card class="login-card" :bordered="false">
        <!-- Header Section -->
        <div class="login-header">
          <div class="logo-section">
            <div class="logo-icon">
              <bank-outlined />
            </div>
            <h1 class="logo-text">Money Transfer To Vietnam</h1>
          </div>
          <p class="welcome-text">Welcome back to your transfer dashboard</p>
        </div>

        <!-- Error Message -->
        <a-alert 
          v-if="authStore.error" 
          :message="authStore.error" 
          type="error" 
          show-icon
          closable
          class="error-alert"
          @close="authStore.clearError()"
        />

        <a-form
          :model="formState"
          name="loginForm"
          autocomplete="off"
          @finish="onFinish"
          @finishFailed="onFinishFailed"
          class="login-form"
        >
          <!-- Username Field -->
          <a-form-item
            name="username"
            :rules="[{ required: true, message: 'Please input your username!' }]"
          >
            <a-input 
              v-model:value="formState.username" 
              size="large"
              placeholder="Enter your username"
              class="form-input"
              :disabled="authStore.isLoading"
            >
              <template #prefix>
                <user-outlined class="input-icon" />
              </template>
            </a-input>
          </a-form-item>

          <!-- Password Field -->
          <a-form-item
            name="password"
            :rules="[{ required: true, message: 'Please input your password!' }]"
          >
            <a-input-password
              v-model:value="formState.password"
              size="large"
              placeholder="Enter your password"
              class="form-input"
              :disabled="authStore.isLoading"
            >
              <template #prefix>
                <lock-outlined class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>

          <!-- Remember Me & Forgot Password -->
          <div class="form-options">
            <a-checkbox v-model:checked="formState.remember" :disabled="authStore.isLoading">
              Remember me
            </a-checkbox>
            <a-button type="link" class="forgot-link" :disabled="authStore.isLoading">
              Forgot password?
            </a-button>
          </div>

          <!-- Submit Button -->
          <a-form-item>
            <a-button 
              type="primary" 
              html-type="submit" 
              size="large"
              :loading="authStore.isLoading"
              class="login-btn"
              block
            >
              <template #icon>
                <login-outlined />
              </template>
              {{ authStore.isLoading ? 'Signing In...' : 'Sign In' }}
            </a-button>
          </a-form-item>
        </a-form>
      </a-card>

      <!-- Security Badges -->
      <div class="security-badges">
        <div class="badge-item">
          <safety-certificate-outlined class="badge-icon" />
          <span>Bank-level Security</span>
        </div>
        <div class="badge-item">
          <safety-certificate-outlined class="badge-icon" />
          <span>256-bit Encryption</span>
        </div>
        <div class="badge-item">
          <safety-certificate-outlined class="badge-icon" />
          <span>GDPR Compliant</span>
        </div>
      </div>
    </div>

    <!-- Loading Modal -->
    <!-- <a-modal
      v-model:open="loadingModal"
      :footer="null"
      :closable="false"
      centered
      class="loading-modal"
    >
      <div class="loading-content">
        <a-spin size="large" />
        <p class="loading-text">Signing you in...</p>
      </div>
    </a-modal> -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../stores/auth'
import {
  UserOutlined,
  LockOutlined,
  LoginOutlined,
  BankOutlined,
  SafetyCertificateOutlined,
//   ShieldOutlined,
  KeyOutlined,
} from '@ant-design/icons-vue'

const router = useRouter()
const authStore = useAuthStore()
const loadingModal = ref(false)

const formState = reactive({
  username: '',
  password: '',
  remember: false
})

onMounted(() => {
  // Initialize auth state from localStorage
  authStore.initializeAuth()
  
  // ถ้า login อยู่แล้วให้ redirect ไปหน้าแรก
  if (authStore.isAuthenticated) {
    console.log('Already authenticated, redirecting to home')
    // ใช้ replace เพื่อไม่ให้มี history ของ login page
    router.replace('/')
  }
})

const onFinish = async (values) => {
  console.log('Login attempt:', values)
  
  // 🔥 แสดง loading modal
  loadingModal.value = true
  
  try {
    const result = await authStore.login(values.username, values.password)
    
    if (result.success) {
      message.success('Login successful!')
      
      // 🔥 ปิด loading modal
      loadingModal.value = false
      
      // 🔥 รอสักครู่ให้ message แสดงก่อน redirect
      setTimeout(() => {
        // วิธีที่ทำให้แน่ใจว่า App re-render ทั้งหมด:
        // 1. ใช้ window.location.assign เพื่อเปลี่ยน URL และ reload
        window.location.assign('/')
        
        // หรือ 2. ใช้ router.replace + force reload
        // router.replace('/').then(() => {
        //   window.location.reload()
        // })
      }, 500)
      
    } else {
      loadingModal.value = false
      message.error(result.message || 'Login failed!')
    }
  } catch (error) {
    loadingModal.value = false
    message.error('An error occurred during login')
    console.error('Login error:', error)
  }
}

const onFinishFailed = (errorInfo) => {
  console.log('Failed:', errorInfo)
  message.warning('Please fill in all required fields correctly.')
}
</script>

<style scoped>
/* เพิ่ม CSS สำหรับ error alert */
.error-alert {
  margin-bottom: 16px;
  border-radius: 8px;
}

/* CSS อื่นๆ เหมือนเดิม */
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0A146E 0%, #1a237e 100%);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: auto;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

/* Security Background Styles เหมือนเดิม */
.security-grid {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  background-position: center center;
  animation: gridMove 20s linear infinite;
}

.encryption-layers {
  position: absolute;
  inset: 0;
}

.encryption-layer {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  animation: encryptPulse 8s ease-in-out infinite;
}

.layer-1 {
  top: 20%;
  left: 20%;
  width: 200px;
  height: 200px;
  animation-delay: 0s;
}

.layer-2 {
  top: 60%;
  right: 20%;
  width: 300px;
  height: 300px;
  animation-delay: -2s;
}

.layer-3 {
  top: 40%;
  left: 60%;
  width: 150px;
  height: 150px;
  animation-delay: -4s;
}

.protection-shield {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(76, 175, 80, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  animation: shieldPulse 4s ease-in-out infinite;
}

.secure-connections {
  position: absolute;
  inset: 0;
}

.secure-node {
  position: absolute;
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(76, 175, 80, 0.5);
  animation: nodeFloat 6s ease-in-out infinite;
}

.node-1 { top: 15%; left: 10%; animation-delay: 0s; }
.node-2 { top: 25%; right: 15%; animation-delay: -1.5s; }
.node-3 { bottom: 20%; left: 20%; animation-delay: -3s; }
.node-4 { bottom: 30%; right: 10%; animation-delay: -4.5s; }

.node-pulse {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid rgba(76, 175, 80, 0.3);
  border-radius: 50%;
  animation: nodePulse 2s ease-out infinite;
}

.node-icon {
  font-size: 20px;
  color: rgba(76, 175, 80, 0.8);
  z-index: 2;
}

.login-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10, 20, 110, 0.1);
}

/* Animations */
@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(50px, 50px); }
}

@keyframes encryptPulse {
  0%, 100% { 
    opacity: 0.1;
    transform: scale(1);
  }
  50% { 
    opacity: 0.3;
    transform: scale(1.1);
  }
}

@keyframes shieldPulse {
  0%, 100% { 
    opacity: 0.1;
    transform: translate(-50%, -50%) scale(1);
  }
  50% { 
    opacity: 0.3;
    transform: translate(-50%, -50%) scale(1.05);
  }
}

@keyframes nodeFloat {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  33% { transform: translateY(-10px) rotate(120deg); }
  66% { transform: translateY(5px) rotate(240deg); }
}

@keyframes nodePulse {
  0% { 
    transform: scale(1);
    opacity: 1;
  }
  100% { 
    transform: scale(2);
    opacity: 0;
  }
}

/* Login Content Styles เหมือนเดิม */
.login-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 550px;
  margin: 0 auto;
}

.login-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(10, 20, 110, 0.3);
  backdrop-filter: blur(20px);
  overflow: hidden;
  border: solid 1px white;
}

.login-card :deep(.ant-card-body) {
  padding: 24px 36px 36px;
}

.login-header {
  text-align: center;
  padding: 10px 0px;
  border-bottom: 1px solid #f0f0f0;
  margin: -24px -36px 24px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
}

.logo-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.logo-text {
  font-size: 24px;
  font-weight: 700;
  color: white;
  margin: 0;
  letter-spacing: -0.5px;
}

.welcome-text {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.95);
  margin: 0;
  font-weight: 400;
}

.login-form {
  margin-top: 8px;
}

.form-input {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  height: 46px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:hover {
  border-color: #0A146E;
}

.form-input:focus,
.form-input:focus-within {
  border-color: #0A146E;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.08);
}

.input-icon {
  color: #9ca3af;
  font-size: 16px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.forgot-link {
  color: #0A146E;
  font-weight: 500;
  padding: 0;
  height: auto;
}

.forgot-link:hover {
  color: #1a2ba5;
}

.login-btn {
  height: 46px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  font-weight: 600;
  font-size: 15px;
  transition: all 0.3s ease;
  margin-top: 8px;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(10, 20, 110, 0.4);
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
}

.security-badges {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.badge-item {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 300;
}

.badge-icon {
  font-size: 16px;
}

.loading-content {
  text-align: center;
  padding: 30px 20px;
}

.loading-text {
  margin-top: 20px;
  font-size: 16px;
  color: #6b7280;
}

/* Responsive styles เหมือนเดิม */
@media (max-width: 768px) {
  .login-content {
    max-width: 450px;
  }
  
  .login-card :deep(.ant-card-body) {
    padding-left: 32px;
    padding-right: 32px;
  }
  
  .login-header {
    margin: -24px -32px 24px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 20px 16px;
  }
  
  .login-content {
    max-width: 100%;
  }
  
  .login-card :deep(.ant-card-body) {
    padding: 20px 24px 32px;
  }
  
  .login-header {
    margin: -20px -24px 20px;
  }
}

@keyframes fadeInUp {
  from { 
    opacity: 0; 
    transform: translateY(30px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}

.login-card { 
  animation: fadeInUp 0.6s ease-out; 
}

.security-badges { 
  animation: fadeInUp 1s ease-out; 
}
</style>