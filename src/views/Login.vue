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

      <!-- Floating Currency Icons -->
      <div class="floating-currencies">
        <div class="currency-coin coin-1">
          <span class="coin-symbol">₭</span>
          <span class="coin-label">KIP</span>
        </div>
        <div class="currency-coin coin-2">
          <span class="coin-symbol">₫</span>
          <span class="coin-label">VND</span>
        </div>
        <div class="currency-coin coin-3">
          <span class="coin-symbol">$</span>
          <span class="coin-label">USD</span>
        </div>
        <div class="currency-coin coin-4">
          <span class="coin-symbol">฿</span>
          <span class="coin-label">THB</span>
        </div>
        <div class="currency-coin coin-5">
          <span class="coin-symbol">¥</span>
          <span class="coin-label">CNY</span>
        </div>
        <div class="currency-coin coin-6">
          <span class="coin-symbol">€</span>
          <span class="coin-label">EUR</span>
        </div>
        <div class="currency-coin coin-7">
          <span class="coin-symbol">£</span>
          <span class="coin-label">GBP</span>
        </div>
        <div class="currency-coin coin-8">
          <span class="coin-symbol">₭</span>
          <span class="coin-label">KIP</span>
        </div>
        <div class="currency-coin coin-9">
          <span class="coin-symbol">₫</span>
          <span class="coin-label">VND</span>
        </div>
        <div class="currency-coin coin-10">
          <span class="coin-symbol">$</span>
          <span class="coin-label">USD</span>
        </div>
        <!-- Small sparkle dots -->
        <div class="sparkle sparkle-1"></div>
        <div class="sparkle sparkle-2"></div>
        <div class="sparkle sparkle-3"></div>
        <div class="sparkle sparkle-4"></div>
        <div class="sparkle sparkle-5"></div>
        <div class="sparkle sparkle-6"></div>
      </div>

      <!-- Transfer arrows -->
      <div class="transfer-arrows">
        <div class="transfer-arrow arrow-1">→</div>
        <div class="transfer-arrow arrow-2">⇄</div>
        <div class="transfer-arrow arrow-3">→</div>
      </div>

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
          <!-- <div class="form-options">
            <a-checkbox v-model:checked="formState.remember" :disabled="authStore.isLoading">
              Remember me
            </a-checkbox>
            <a-button type="link" class="forgot-link" :disabled="authStore.isLoading">
              Forgot password?
            </a-button>
          </div> -->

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
  authStore.initializeAuth()
  if (authStore.isAuthenticated) {
    router.replace('/')
  }
})

const onFinish = async (values) => {
  loadingModal.value = true
  try {
    const result = await authStore.login(values.username, values.password)
    if (result.success) {
      message.success('Login successful!')
      loadingModal.value = false
      setTimeout(() => {
        window.location.assign('/')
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
  message.warning('Please fill in all required fields correctly.')
}
</script>

<style scoped>
.error-alert {
  margin-bottom: 16px;
  border-radius: 8px;
}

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

/* ============================================
   BACKGROUND LAYERS
   ============================================ */
.login-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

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

/* ============================================
   FLOATING CURRENCY COINS
   ============================================ */
.floating-currencies {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.currency-coin {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(4px);
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
  animation: coinFloat linear infinite;
  will-change: transform;
}

.coin-symbol {
  font-weight: 700;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1;
  text-shadow: 0 0 10px rgba(255, 220, 100, 0.5);
}

.coin-label {
  font-size: 8px;
  font-weight: 600;
  color: rgba(255, 220, 100, 0.8);
  letter-spacing: 0.5px;
  margin-top: 1px;
}

/* Individual coin positions, sizes & timings */
.coin-1 {
  width: 64px; height: 64px;
  top: 8%; left: 5%;
  animation-duration: 12s;
  animation-delay: 0s;
  background: rgba(255, 200, 50, 0.12);
  border-color: rgba(255, 200, 50, 0.35);
}
.coin-1 .coin-symbol { font-size: 22px; color: rgba(255, 220, 80, 0.95); }

.coin-2 {
  width: 52px; height: 52px;
  top: 15%; right: 8%;
  animation-duration: 15s;
  animation-delay: -3s;
  background: rgba(100, 200, 255, 0.1);
  border-color: rgba(100, 200, 255, 0.3);
}
.coin-2 .coin-symbol { font-size: 18px; color: rgba(150, 220, 255, 0.95); }

.coin-3 {
  width: 72px; height: 72px;
  top: 70%; left: 3%;
  animation-duration: 18s;
  animation-delay: -6s;
  background: rgba(100, 255, 150, 0.1);
  border-color: rgba(100, 255, 150, 0.3);
}
.coin-3 .coin-symbol { font-size: 26px; color: rgba(120, 255, 170, 0.95); }

.coin-4 {
  width: 48px; height: 48px;
  bottom: 12%; right: 6%;
  animation-duration: 10s;
  animation-delay: -2s;
  background: rgba(255, 150, 100, 0.1);
  border-color: rgba(255, 150, 100, 0.3);
}
.coin-4 .coin-symbol { font-size: 17px; color: rgba(255, 180, 120, 0.95); }

.coin-5 {
  width: 56px; height: 56px;
  top: 45%; left: 2%;
  animation-duration: 14s;
  animation-delay: -8s;
  background: rgba(255, 100, 200, 0.08);
  border-color: rgba(255, 100, 200, 0.25);
}
.coin-5 .coin-symbol { font-size: 20px; color: rgba(255, 140, 220, 0.9); }

.coin-6 {
  width: 44px; height: 44px;
  top: 30%; right: 4%;
  animation-duration: 11s;
  animation-delay: -5s;
  background: rgba(200, 180, 255, 0.1);
  border-color: rgba(200, 180, 255, 0.3);
}
.coin-6 .coin-symbol { font-size: 16px; color: rgba(210, 195, 255, 0.95); }

.coin-7 {
  width: 60px; height: 60px;
  bottom: 30%; right: 3%;
  animation-duration: 16s;
  animation-delay: -10s;
  background: rgba(255, 230, 100, 0.1);
  border-color: rgba(255, 230, 100, 0.28);
}
.coin-7 .coin-symbol { font-size: 22px; color: rgba(255, 235, 120, 0.92); }

.coin-8 {
  width: 36px; height: 36px;
  top: 55%; right: 12%;
  animation-duration: 9s;
  animation-delay: -4s;
  background: rgba(255, 200, 50, 0.08);
  border-color: rgba(255, 200, 50, 0.2);
}
.coin-8 .coin-symbol { font-size: 13px; color: rgba(255, 220, 80, 0.8); }
.coin-8 .coin-label { display: none; }

.coin-9 {
  width: 40px; height: 40px;
  bottom: 45%; left: 6%;
  animation-duration: 13s;
  animation-delay: -7s;
  background: rgba(100, 200, 255, 0.08);
  border-color: rgba(100, 200, 255, 0.2);
}
.coin-9 .coin-symbol { font-size: 14px; color: rgba(150, 220, 255, 0.8); }
.coin-9 .coin-label { display: none; }

.coin-10 {
  width: 32px; height: 32px;
  top: 82%; left: 15%;
  animation-duration: 8s;
  animation-delay: -1s;
  background: rgba(100, 255, 150, 0.08);
  border-color: rgba(100, 255, 150, 0.2);
}
.coin-10 .coin-symbol { font-size: 12px; color: rgba(120, 255, 170, 0.8); }
.coin-10 .coin-label { display: none; }

/* Sparkle dots */
.sparkle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 220, 100, 0.6);
  animation: sparkleTwinkle ease-in-out infinite;
}

.sparkle-1 { width: 4px; height: 4px; top: 22%; left: 18%; animation-duration: 3s; animation-delay: 0s; }
.sparkle-2 { width: 6px; height: 6px; top: 65%; right: 18%; animation-duration: 4s; animation-delay: -1s; background: rgba(150, 220, 255, 0.6); }
.sparkle-3 { width: 3px; height: 3px; top: 38%; left: 28%; animation-duration: 2.5s; animation-delay: -0.5s; background: rgba(200, 180, 255, 0.7); }
.sparkle-4 { width: 5px; height: 5px; bottom: 25%; right: 22%; animation-duration: 3.5s; animation-delay: -2s; }
.sparkle-5 { width: 4px; height: 4px; top: 75%; left: 35%; animation-duration: 4.5s; animation-delay: -1.5s; background: rgba(100, 255, 150, 0.6); }
.sparkle-6 { width: 3px; height: 3px; top: 12%; right: 30%; animation-duration: 2s; animation-delay: -0.8s; background: rgba(255, 150, 100, 0.6); }

/* Transfer arrows */
.transfer-arrows {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.transfer-arrow {
  position: absolute;
  font-size: 20px;
  color: rgba(255, 255, 255, 0.15);
  font-weight: 300;
  animation: arrowDrift ease-in-out infinite;
}

.arrow-1 { top: 25%; left: 12%; animation-duration: 7s; animation-delay: 0s; }
.arrow-2 { top: 60%; right: 16%; animation-duration: 9s; animation-delay: -3s; font-size: 24px; color: rgba(255, 255, 255, 0.12); }
.arrow-3 { bottom: 20%; left: 8%; animation-duration: 6s; animation-delay: -1.5s; font-size: 16px; }

/* ============================================
   SECURE NODES
   ============================================ */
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

/* ============================================
   ANIMATIONS
   ============================================ */
@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(50px, 50px); }
}

@keyframes encryptPulse {
  0%, 100% { opacity: 0.1; transform: scale(1); }
  50% { opacity: 0.3; transform: scale(1.1); }
}

@keyframes shieldPulse {
  0%, 100% { opacity: 0.1; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 0.3; transform: translate(-50%, -50%) scale(1.05); }
}

@keyframes nodeFloat {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  33% { transform: translateY(-10px) rotate(120deg); }
  66% { transform: translateY(5px) rotate(240deg); }
}

@keyframes nodePulse {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(2); opacity: 0; }
}

@keyframes coinFloat {
  0% {
    transform: translateY(0px) translateX(0px) rotate(0deg);
    opacity: 0.7;
  }
  15% {
    transform: translateY(-18px) translateX(8px) rotate(15deg);
    opacity: 0.9;
  }
  30% {
    transform: translateY(-30px) translateX(-5px) rotate(-8deg);
    opacity: 1;
  }
  45% {
    transform: translateY(-20px) translateX(12px) rotate(20deg);
    opacity: 0.85;
  }
  60% {
    transform: translateY(-35px) translateX(-8px) rotate(-12deg);
    opacity: 0.95;
  }
  75% {
    transform: translateY(-15px) translateX(5px) rotate(10deg);
    opacity: 0.8;
  }
  90% {
    transform: translateY(-25px) translateX(-3px) rotate(-5deg);
    opacity: 0.9;
  }
  100% {
    transform: translateY(0px) translateX(0px) rotate(0deg);
    opacity: 0.7;
  }
}

@keyframes sparkleTwinkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 1; transform: scale(1.5); }
}

@keyframes arrowDrift {
  0%, 100% { transform: translateX(0) translateY(0); opacity: 0.15; }
  50% { transform: translateX(10px) translateY(-5px); opacity: 0.3; }
}

/* ============================================
   LOGIN CONTENT
   ============================================ */
.login-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 550px;
  margin: 0 auto;
  padding: 20px 16px;
}

.login-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(10, 20, 110, 0.3);
  backdrop-filter: blur(20px);
  overflow: hidden;
  border: solid 1px white;
  animation: fadeInUp 0.6s ease-out;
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
  padding-bottom: 12px;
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
  margin-top: 28px;
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
  animation: fadeInUp 1s ease-out;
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

/* ============================================
   ANIMATIONS ENTRY
   ============================================ */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ============================================
   RESPONSIVE
   ============================================ */

/* Hide some coins on smaller screens to avoid clutter */
@media (max-width: 1024px) {
  .coin-5, .coin-9 { display: none; }
  .arrow-2 { display: none; }
  
  .coin-1 { width: 52px; height: 52px; }
  .coin-1 .coin-symbol { font-size: 18px; }
  .coin-3 { width: 60px; height: 60px; }
  .coin-3 .coin-symbol { font-size: 22px; }
  .coin-7 { width: 48px; height: 48px; }
  .coin-7 .coin-symbol { font-size: 18px; }
}

@media (max-width: 768px) {
  .login-content {
    max-width: 480px;
    padding: 16px 12px;
  }

  .login-card :deep(.ant-card-body) {
    padding-left: 28px;
    padding-right: 28px;
  }

  .login-header {
    margin: -24px -28px 24px;
  }

  .logo-text {
    font-size: 20px;
  }

  /* Reduce floating elements on tablet */
  .coin-5, .coin-6, .coin-8, .coin-9, .coin-10 { display: none; }
  .sparkle-3, .sparkle-4, .sparkle-5, .sparkle-6 { display: none; }
  .arrow-2, .arrow-3 { display: none; }
  .node-2, .node-4 { display: none; }

  .coin-1 { top: 5%; left: 2%; width: 48px; height: 48px; }
  .coin-1 .coin-symbol { font-size: 16px; }
  .coin-2 { top: 8%; right: 3%; width: 44px; height: 44px; }
  .coin-2 .coin-symbol { font-size: 15px; }
  .coin-3 { top: 75%; left: 2%; width: 52px; height: 52px; }
  .coin-3 .coin-symbol { font-size: 18px; }
  .coin-4 { bottom: 8%; right: 3%; width: 42px; height: 42px; }
  .coin-4 .coin-symbol { font-size: 15px; }
  .coin-7 { display: none; }
}

@media (max-width: 480px) {
  .login-container {
    padding: 0;
  }

  .login-content {
    max-width: 100%;
    padding: 16px 12px;
  }

  .login-card :deep(.ant-card-body) {
    padding: 20px 20px 28px;
  }

  .login-header {
    margin: -20px -20px 20px;
  }

  .logo-text {
    font-size: 17px;
    letter-spacing: -0.3px;
  }

  .logo-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }

  /* Minimal floating elements on mobile */
  .coin-5, .coin-6, .coin-7, .coin-8, .coin-9, .coin-10 { display: none; }
  .sparkle-2, .sparkle-3, .sparkle-4, .sparkle-5, .sparkle-6 { display: none; }
  .arrow-1, .arrow-2, .arrow-3 { display: none; }
  .node-2, .node-3, .node-4 { display: none; }

  .coin-1 { 
    top: 4%; left: 2%; 
    width: 42px; height: 42px;
  }
  .coin-1 .coin-symbol { font-size: 14px; }
  .coin-1 .coin-label { font-size: 7px; }

  .coin-2 { 
    top: 6%; right: 2%; 
    width: 38px; height: 38px;
  }
  .coin-2 .coin-symbol { font-size: 13px; }
  .coin-2 .coin-label { font-size: 7px; }

  .coin-3 { 
    bottom: 12%; left: 2%; 
    width: 44px; height: 44px;
  }
  .coin-3 .coin-symbol { font-size: 15px; }
  .coin-3 .coin-label { font-size: 7px; }

  .coin-4 {
    bottom: 10%; right: 2%;
    width: 38px; height: 38px;
  }
  .coin-4 .coin-symbol { font-size: 13px; }
  .coin-4 .coin-label { font-size: 7px; }

  .security-badges {
    gap: 12px;
    margin-top: 20px;
  }

  .badge-item {
    font-size: 11px;
  }
}

@media (max-width: 360px) {
  .login-card :deep(.ant-card-body) {
    padding: 16px 16px 24px;
  }

  .logo-text {
    font-size: 15px;
  }

  .coin-3, .coin-4 { display: none; }
}
</style>