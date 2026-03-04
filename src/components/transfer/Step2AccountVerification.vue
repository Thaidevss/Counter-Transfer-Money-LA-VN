<template>
  <div class="step2-container">
    <a-form layout="vertical" :model="formState" @finish="handleVerify">
      <a-row :gutter="[16, 16]">
        <a-col :span="24">
          <!-- Header Section -->
          <div class="header-section">
            <div class="step-indicator">
              <span class="step-number">2</span>
              <span class="step-text">{{ $t('step2.title') }}</span>
            </div>
            <h2 class="page-title">
              {{ $t(`step2.pageTitle.${mode}`) }}
            </h2>
            <p class="page-subtitle">
              {{ $t(`step2.pageSubtitle.${mode}`) }}
            </p>
          </div>

          <!-- Edit Mode Alert -->
          <a-alert
            v-if="mode === 'edit'"
            :message="$t('step2.alerts.edit.message')"
            :description="$t('step2.alerts.edit.description')"
            type="warning"
            show-icon
            closable
            class="edit-alert"
          />

          <!-- Info Alert -->
          <a-alert
            :message="$t('step2.alerts.info.message')"
            :description="$t('step2.alerts.info.description')"
            type="info"
            show-icon
            class="info-alert"
          />

          <!-- Error Alert -->
          <a-alert
            v-if="errorMessage"
            :message="errorMessage"
            type="error"
            closable
            show-icon
            class="error-alert"
            @close="errorMessage = null"
          >
            <template #description>
              <div class="error-description">
                <!-- <div>Please check:</div>
                <ul>
                  <li>Account number format and length</li>
                  <li>Bank code compatibility</li>
                  <li>Network connectivity</li>
                </ul> -->
                <a-button size="small" type="link" @click="resetVerification" class="retry-link" >
                  <span class="underline-text">
                    Try with different account
                  </span>
                </a-button>
              </div>
            </template>
          </a-alert>

          <!-- Bank Info Card -->
          <a-card v-if="currentBank" class="bank-info-card" :bordered="false">
            <div class="selected-bank-info">
              <div class="bank-icon">
                <bank-outlined />
              </div>
              <div class="bank-details">
                <div class="bank-name">{{ currentBank.name }}</div>
                <div class="bank-fullname">{{ currentBank.fullName }}</div>
              </div>
              <div class="bank-code-badge">
                {{ currentBank.code }}
              </div>
            </div>
          </a-card>

          <!-- Current Account Info -->
          <div v-if="mode === 'edit' && initialData?.ACCOUNT_NO" class="current-account-info">
            <div class="current-label">{{ $t('step2.currentAccount.label') }}</div>
            <a-card class="current-account-card" :bordered="false">
              <div class="account-details">
                <div class="detail-row">
                  <span class="detail-label">{{ $t('step2.currentAccount.accountNumber') }}</span>
                  <span class="detail-value">{{ initialData.ACCOUNT_NO }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">{{ $t('step2.currentAccount.accountName') }}</span>
                  <span class="detail-value">{{ initialData.ACCOUNT_NAME }}</span>
                </div>
              </div>
            </a-card>
          </div>
          
          <!-- Account Input -->
          <a-form-item
            :label="$t('step2.form.accountNumber.label')"
            name="accountNo"
            :rules="[
              { required: true, message: $t('step2.validation.required') },
              { min: 5, message: $t('step2.validation.min', { min: 5 }) },
              { max: 20, message: $t('step2.validation.max', { max: 20 }) },
              { 
                pattern: /^[A-Za-z0-9]+$/, 
                message: $t('step2.validation.pattern') 
              }
            ]"
            class="account-input-item"
          >
            <a-input
              v-model:value="formState.accountNo"
              :placeholder="$t('step2.form.accountNumber.placeholder')"
              size="large"
              :maxlength="20"
              @press-enter="handleVerify"
              :disabled="transferStore.verifying"
              class="account-input"
            >
              <template #prefix>
                <idcard-outlined class="input-icon" />
              </template>
              <template #suffix>
                <div class="char-count">
                  {{ $t('step2.labels.charCount', { current: formState.accountNo.length }) }}
                </div>
              </template>
            </a-input>
            <div class="input-hint">
              <info-circle-outlined class="hint-icon" />
              {{ $t('step2.form.accountNumber.hint') }}
            </div>
          </a-form-item>

          <!-- Verify Button -->
          <div v-if="!accountInfo" class="verify-section">
            <a-button 
              type="primary" 
              size="large" 
              block 
              @click="handleVerify"
              :loading="transferStore.verifying"
              :disabled="!formState.accountNo || formState.accountNo.length < 5"
              class="verify-btn"
            >
              <template #icon>
                <search-outlined v-if="!transferStore.verifying" />
              </template>
              {{ 
                transferStore.verifying 
                  ? $t('step2.buttons.verify.verifying')
                  : $t(`step2.buttons.verify.${mode}`)
              }}
            </a-button>
            <div class="verify-note">
              <safety-certificate-filled class="note-icon" />
              <span>{{ $t('step2.verification.secure') }}</span>
            </div>
          </div>
        </a-col>
      </a-row>

      <!-- Account Info Display -->
      <transition name="slide-fade">
        <div v-if="accountInfo" class="account-info-section">
          <a-card class="verification-success-card" :bordered="false">
            <div class="success-header">
              <check-circle-filled class="success-icon" />
              <div class="success-text">
                <h3>
                  {{ $t(`step2.verification.success.${mode}`) }}
                </h3>
                <p>
                  {{ $t(`step2.verification.success.description.${mode}`) }}
                </p>
              </div>
            </div>

            <div class="account-details-grid">
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.accountNumber') }}</span>
                <span class="detail-value highlight">{{ accountInfo.accountNo }}</span>
                <div v-if="mode === 'edit' && initialData?.ACCOUNT_NO !== accountInfo.accountNo" 
                     class="change-indicator">
                  {{ $t('step2.labels.updated') }}
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.accountName') }}</span>
                <span class="detail-value name-tag">{{ accountInfo.accountName }}</span>
                <div v-if="mode === 'edit' && initialData?.ACCOUNT_NAME !== accountInfo.accountName" 
                     class="change-indicator">
                  {{ $t('step2.labels.updated') }}
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.currency') }}</span>
                <span class="detail-value currency">{{ accountInfo.currency }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.bank') }}</span>
                <span class="detail-value">{{ accountInfo.bankName }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.bankCode') }}</span>
                <span class="detail-value code">{{ accountInfo.bankCode }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step2.verification.details.status') }}</span>
                <a-tag color="green" class="status-tag">
                  <check-circle-outlined />
                  {{ $t('step2.verification.status.verified') }}
                </a-tag>
              </div>
            </div>

            <div class="verification-actions">
              <a-button 
                type="link" 
                @click="resetVerification"
                class="edit-account-btn"
              >
                <edit-outlined />
                {{ mode === 'edit' 
                  ? $t('step2.buttons.editAgain')
                  : $t('step2.buttons.differentAccount')
                }}
              </a-button>
            </div>
          </a-card>
        </div>
      </transition>

      <!-- Action Buttons -->
      <a-row :gutter="[16, 16]" class="action-buttons">
        <a-col :span="12">
          <a-button 
            size="large" 
            block 
            @click="$emit('back')"
            class="back-btn"
            :disabled="transferStore.verifying"
          >
            <arrow-left-outlined />
            {{ $t('step2.buttons.back', { type: mode === 'edit' ? 'Bank Edit' : 'Bank Selection' }) }}
          </a-button>
        </a-col>
        <a-col :span="12">
          <a-button 
            type="primary" 
            size="large" 
            block 
            @click="handleNext"
            :disabled="!accountInfo"
            :loading="transferStore.verifying"
            class="next-btn"
          >
            {{ mode === 'edit' 
              ? $t('step2.buttons.continue.edit')
              : $t('step2.buttons.continue.create')
            }}
            <arrow-right-outlined />
          </a-button>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { 
  ArrowLeftOutlined, 
  ArrowRightOutlined, 
  SearchOutlined,
  BankOutlined,
  IdcardOutlined,
  EditOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  SafetyCertificateFilled,
  InfoCircleOutlined
} from '@ant-design/icons-vue'
import { useTransferStore } from '../../stores/transfer'
import { useBankStore } from '../../stores/bank'
import { message } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({})
  },
  mode: {
    type: String,
    default: 'create'
  }
})

const emit = defineEmits(['next', 'back'])

const transferStore = useTransferStore()
const bankStore = useBankStore()
const accountInfo = ref(null)
const errorMessage = ref(null)

const formState = ref({
  accountNo: ''
})

const currentBank = computed(() => {
  const bankCode = transferStore.step1.BANK_CODE
  return bankStore.banks.find(bank => bank.code === bankCode)
})

watch(() => props.initialData, (newData) => {
  if (newData?.ACCOUNT_NO && !formState.value.accountNo) {
    formState.value.accountNo = newData.ACCOUNT_NO
  }
}, { immediate: true, deep: true })

onMounted(() => {
  if (props.mode === 'edit' && props.initialData?.ACCOUNT_NO) {
    formState.value.accountNo = props.initialData.ACCOUNT_NO
  }
})

// async function handleVerify() {
//   if (!formState.value.accountNo) {
//     message.warning(t('step2.validation.required'))
//     return
//   }

//   if (!transferStore.step1.BANK_CODE) {
//     message.error('Bank code is missing. Please go back and select a bank.')
//     return
//   }

//   try {
//     errorMessage.value = null
//     const response = await transferStore.verifyAccount({
//       accountNo: formState.value.accountNo,
//       bankCode: transferStore.step1.BANK_CODE
//     })
    
//     accountInfo.value = response
    
//     message.success(t('step2.verification.success.create'))
//   } catch (error) {
//     errorMessage.value = error.message || 'Account verification failed'
//     accountInfo.value = null
    
//     if (error.message.includes('not found') || error.message.includes('invalid')) {
//       message.error('Invalid account number or account not found')
//     } else {
//       message.error('Account verification failed: ' + error.message)
//     }
//   }
// }

async function handleVerify() {
  // ✅ Log ข้อมูลจาก store ก่อนตรวจสอบ
  console.log('🔍 ====== START VERIFY ACCOUNT ======')
  console.log('📦 Step0 Data (Sender Info):', {
    cif: transferStore.step0?.cif,
    selectedAccount: transferStore.step0?.selectedAccount,
    fullStep0: transferStore.step0
  })
  
  console.log('📦 Step1 Data (Bank & Country):', {
    BANK_CODE: transferStore.step1?.BANK_CODE,
    SEND_COUNTRY: transferStore.step1?.SEND_COUNTRY,
    RECEIVE_COUNTRY: transferStore.step1?.RECEIVE_COUNTRY,
    fullStep1: transferStore.step1
  })
  
  console.log('📦 Step2 Data (Current Form - Before Verify):', {
    accountNo: formState.value.accountNo,
    fullStep2: transferStore.step2
  })

  if (!formState.value.accountNo) {
    console.warn('❌ Validation failed: Account number is empty')
    message.warning(t('step2.validation.required'))
    return
  }

  if (!transferStore.step1.BANK_CODE) {
    console.warn('❌ Validation failed: Bank code is missing', {
      step1: transferStore.step1
    })
    message.error('Bank code is missing. Please go back and select a bank.')
    return
  }

  try {
    errorMessage.value = null
    
    console.log('🚀 Sending verify request with payload:', {
      accountNo: formState.value.accountNo,
      bankCode: transferStore.step1.BANK_CODE,
      // Optional: ถ้าต้องการส่ง sender info ด้วย
      senderCif: transferStore.step0?.cif,
      senderAccount: transferStore.step0?.selectedAccount?.accountNumber
    })
    
    // const response = await transferStore.verifyAccount({
    //   accountNo: formState.value.accountNo,
    //   bankCode: transferStore.step1.BANK_CODE
    // })
    const response = await transferStore.verifyAccount({
      accountNo: formState.value.accountNo,
      bankCode: transferStore.step1.BANK_CODE,
      
      // เพิ่มส่วนนี้
      cif: transferStore.step0?.cif,
      senderAccountNo: transferStore.step0?.selectedAccount?.accountNumber,
      senderAccountName: transferStore.step0?.selectedAccount?.accountName
    })
    
    
    console.log('✅ Verify response received:', response)
    
    accountInfo.value = response
    
    console.log('📦 Step2 Data (After Verify):', {
      ...transferStore.step2,
      newAccountInfo: response
    })
    
    message.success(t('step2.verification.success.create'))
    
  } catch (error) {
    console.error('❌ Verify account failed:', {
      error: error,
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    })
    
    errorMessage.value = error.message || 'Account verification failed'
    accountInfo.value = null
    
    if (error.message.includes('not found') || error.message.includes('invalid')) {
      message.error('Invalid account number or account not found')
    } else {
      message.error('Account verification failed: ' + error.message)
    }
  } finally {
    console.log('🔍 ====== END VERIFY ACCOUNT ======')
  }
}

function resetVerification() {
  accountInfo.value = null
  formState.value.accountNo = props.mode === 'edit' ? props.initialData?.ACCOUNT_NO || '' : ''
  errorMessage.value = null
}

function handleNext() {
  if (!accountInfo.value) {
    message.warning('Please verify account first')
    return
  }
  
  emit('next', {
    accountNo: accountInfo.value.accountNo,
    accountName: accountInfo.value.accountName,
    currency: accountInfo.value.currency,
    bankCode: accountInfo.value.bankCode,
    bankName: accountInfo.value.bankName
  })
}
</script>

<style scoped>
.step2-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px 0;
}

/* Header Section */
.header-section {
  margin-bottom: 24px;
  text-align: center;
}

.step-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 20px;
  margin-bottom: 16px;
  box-shadow: 0 3px 10px rgba(10, 20, 110, 0.3);
}

.step-number {
  width: 24px;
  height: 24px;
  background: white;
  color: #0A146E;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
}

.step-text {
  color: white;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.3px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 6px 0;
  letter-spacing: -0.3px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
  font-weight: 400;
  line-height: 1.5;
}

/* Edit Alert */
.edit-alert {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #faad14;
  background: #fffbe6;
}

/* Alert Styling */
.info-alert {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid rgba(10, 20, 110, 0.1);
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
}

.info-alert :deep(.ant-alert-icon) {
  color: #0A146E;
}

.info-alert :deep(.ant-alert-message) {
  color: #0A146E;
  font-weight: 600;
  font-size: 14px;
}

.info-alert :deep(.ant-alert-description) {
  color: #4b5563;
  font-size: 13px;
}

.error-alert {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #feb2b2;
  background: linear-gradient(135deg, #fef2f2 0%, #fed7d7 100%);
  box-shadow: 0 2px 8px rgba(254, 178, 178, 0.15);
}

.error-alert :deep(.ant-alert-icon) {
  color: #dc2626;
}

.error-alert :deep(.ant-alert-message) {
  color: #dc2626;
  font-weight: 600;
  font-size: 14px;
}

.error-alert :deep(.ant-alert-description) {
  color: #7f1d1d;
  font-size: 13px;
}

.error-description {
  font-size: 13px;
}

.error-description ul {
  margin: 8px 0;
  padding-left: 20px;
}

.error-description li {
  margin: 4px 0;
  color: #7f1d1d;
}

.retry-link {
  padding: 0 !important;
  font-weight: 600;
  color: #dc2626 !important;
}

.underline-text {
  text-decoration: underline;
}

:deep(.retry-link) {
  text-decoration: underline !important;
}

/* Bank Info Card */
.bank-info-card {
  margin-bottom: 24px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 1px solid rgba(10, 20, 110, 0.08);
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.06);
}

.selected-bank-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.bank-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  flex-shrink: 0;
}

.bank-details {
  flex: 1;
  min-width: 0;
}

.bank-name {
  font-weight: 700;
  font-size: 15px;
  color: #0A146E;
  margin-bottom: 2px;
}

.bank-fullname {
  font-size: 13px;
  color: #6b7280;
  font-weight: 400;
}

.bank-code-badge {
  background: white;
  color: #0A146E;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  font-family: 'Monaco', 'Courier New', monospace;
  border: 1px solid rgba(10, 20, 110, 0.1);
}

/* Current Account Info */
.current-account-info {
  margin-bottom: 20px;
}

.current-label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
}

.current-account-card {
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.account-details {
  padding: 8px 0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  font-size: 13px;
  font-weight: 600;
  color: #495057;
}

.detail-value {
  font-size: 13px;
  font-weight: 600;
  color: #0A146E;
}

/* Account Input */
.account-input-item :deep(.ant-form-item-label > label) {
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
  height: auto;
}

.account-input :deep(.ant-input) {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  padding: 8px 16px;
  font-size: 15px;
  font-weight: 500;
  transition: all 0.3s ease;
  text-transform: uppercase;
}

.account-input :deep(.ant-input):hover {
  border-color: #0A146E;
}

.account-input :deep(.ant-input-focused) {
  border-color: #0A146E !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

.input-icon {
  color: #0A146E;
  margin-right: 8px;
}

.char-count {
  font-size: 12px;
  color: #9ca3af;
  font-weight: 500;
}

.input-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.hint-icon {
  color: #0A146E;
  font-size: 12px;
}

/* Verify Section */
.verify-section {
  margin-top: 8px;
}

.verify-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.3);
  transition: all 0.3s ease;
  margin-bottom: 12px;
}

.verify-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(10, 20, 110, 0.4);
}

.verify-btn:disabled {
  background: #d9d9d9;
  box-shadow: none;
  transform: none;
}

.verify-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.note-icon {
  color: #00bd29;
  font-size: 14px;
}

/* Account Info Section */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.verification-success-card {
  margin-top: 24px;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-radius: 16px;
  border: 1px solid #00bd29;
  box-shadow: 0 4px 16px rgba(0, 189, 41, 0.1);
}

.success-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px dashed rgba(0, 189, 41, 0.2);
}

.success-icon {
  font-size: 48px;
  color: #00bd29;
}

.success-text h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 700;
  color: #065f46;
}

.success-text p {
  margin: 0;
  font-size: 14px;
  color: #047857;
  font-weight: 500;
}

.account-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
}

.detail-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.detail-value.highlight {
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 15px;
  color: #0A146E;
  background: white;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(10, 20, 110, 0.1);
  text-transform: uppercase;
}

.detail-value.name-tag {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-weight: 700;
}

.detail-value.currency {
  color: #00bd29;
  font-weight: 700;
}

.detail-value.code {
  font-family: 'Monaco', 'Courier New', monospace;
  background: white;
  color: #0A146E;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(10, 20, 110, 0.1);
}

.change-indicator {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ff4d4f;
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.status-tag {
  font-weight: 600;
  border: none;
  padding: 4px 10px;
  border-radius: 8px;
}

.verification-actions {
  text-align: center;
  padding-top: 16px;
  border-top: 2px dashed rgba(0, 189, 41, 0.2);
}

.edit-account-btn {
  font-weight: 600;
  color: #0A146E !important;
}

.edit-account-btn:hover {
  color: #1a2ba5 !important;
}

/* Action Buttons */
.action-buttons {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px solid #f0f0f0;
}

.back-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: 2px solid #e8e8e8;
  color: #666;
  transition: all 0.3s ease;
}

.back-btn:hover {
  border-color: #0A146E;
  color: #0A146E;
  background: #f8f9fd;
}

.next-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, #00bd29 0%, #00e836 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(0, 189, 41, 0.3);
  transition: all 0.3s ease;
}

.next-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 189, 41, 0.4);
}

.next-btn:disabled {
  background: #d9d9d9;
  box-shadow: none;
  transform: none;
}

/* Responsive */
@media (max-width: 768px) {
  .step2-container {
    padding: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .account-details-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .success-header {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .success-icon {
    font-size: 40px;
  }

  .success-text h3 {
    font-size: 18px;
  }

  .back-btn, .next-btn {
    height: 44px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .selected-bank-info {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .bank-details {
    text-align: center;
  }
}
</style>