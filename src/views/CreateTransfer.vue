<template>
  <div class="create-transfer-container">
    <!-- Progress Bar at Top -->
    <div class="progress-bar-wrapper">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
    </div>

    <a-card class="transfer-card" :bordered="false">
      <template #title>
        <div class="card-header">
          <div class="header-icon-container">
            <bank-outlined class="header-icon" />
          </div>
          <div class="header-text">
            <h2>{{ $t('transfer.create.cardTitle') }}</h2>
            <p class="subtitle">{{ $t('transfer.create.cardSubtitle') }}</p>
          </div>
        </div>
      </template>

      <!-- Enhanced Steps Design -->
      <div class="custom-steps-container">
        <div class="custom-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            :class="['custom-step', 
                     currentStep === index ? 'active' : '',
                     currentStep > index ? 'completed' : '']"
          >
            <div class="step-connector" v-if="index < steps.length - 1">
              <div class="connector-line" :class="{ 'filled': currentStep > index }"></div>
            </div>
            <div class="step-circle">
              <div class="circle-inner">
                <component 
                  :is="step.icon" 
                  v-if="currentStep <= index"
                  class="step-icon"
                />
                <check-circle-filled 
                  v-else
                  class="step-icon completed-icon"
                />
              </div>
            </div>
            <div class="step-info">
              <div class="step-title">{{ $t(step.titleKey) }}</div>
              <div class="step-description">{{ $t(step.descriptionKey) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="step-content">
        <!-- Step 0: Select Sender Account -->
        <div v-show="currentStep === 0" class="step-panel">
          <div class="panel-header">
            <h2>{{ $t('transfer.create.panels.step0.title') }}</h2>
            <p>{{ $t('transfer.create.panels.step0.subtitle') }}</p>
          </div>
          <Step0SenderAccount 
            @next="handleAccountSelected" 
            @cancel="handleCancel"
          />
        </div>
        <!-- Step 1: Bank Selection -->
        <div v-show="currentStep === 1" class="step-panel">
          <div class="panel-header">
            <h2>{{ $t('transfer.create.panels.step1.title') }}</h2>
            <p>{{ $t('transfer.create.panels.step1.subtitle') }}</p>
          </div>
          <Step1BankSelection 
            @next="handleBankSelected" 
            @back="currentStep = 0"
            :initialData="transferStore.step0"
          />
        </div>

        <!-- Step 2: Account Verification -->
        <div v-show="currentStep === 2" class="step-panel">
          <div class="panel-header">
            <h2>{{ $t('transfer.create.panels.step2.title') }}</h2>
            <p>{{ $t('transfer.create.panels.step2.subtitle') }}</p>
          </div>
          <Step2AccountVerification 
            @next="handleAccountVerified" 
            @back="currentStep = 1"
          />
        </div>

        <!-- Step 3: Transfer Details -->
        <div v-show="currentStep === 3" class="step-panel">
          <div class="panel-header">
            <h2>{{ $t('transfer.create.panels.step3.title') }}</h2>
            <p>{{ $t('transfer.create.panels.step3.subtitle') }}</p>
          </div>
          <Step3TransferForm 
            @submit="handleSubmit" 
            @back="currentStep = 2"
            :senderAccountData="transferStore.step0.selectedAccount"
          />
        </div>

        <!-- Step 4: Summary -->
        <div v-show="currentStep === 4" class="step-panel">
          <div class="panel-header">
            <h2>{{ $t('transfer.create.panels.step4.title') }}</h2>
            <p>{{ $t('transfer.create.panels.step4.subtitle') }}</p>
          </div>
          <TransferSummary 
            @confirm="handleConfirm" 
            @back="currentStep = 3"
            :senderAccountData="transferStore.step0.selectedAccount"
            :customerInfo="transferStore.step0.customerInfo"
          />
        </div>
      </div>
    </a-card>

    <!-- Security Notice -->
    <div class="security-notice">
      <div class="notice-icon">
        <safety-outlined />
      </div>
      <div class="notice-content">
        <strong>{{ $t('transfer.create.security.notice.title') }}</strong>
        <span>{{ $t('transfer.create.security.notice.message') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { 
  BankOutlined, 
  SafetyOutlined,
  CheckCircleFilled,
  BankFilled,
  SafetyCertificateFilled,
  DollarCircleFilled,
  FileDoneOutlined,
  UserOutlined
} from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import Step0SenderAccount from '../components/transfer/Step0SenderAccount.vue'
import Step1BankSelection from '../components/transfer/Step1BankSelection.vue'
import Step2AccountVerification from '../components/transfer/Step2AccountVerification.vue'
import Step3TransferForm from '../components/transfer/Step3TransferForm.vue'
import TransferSummary from '../components/transfer/TransferSummary.vue'

const { t, locale } = useI18n()
const router = useRouter()
const transferStore = useTransferStore()

const currentLocale = ref(locale.value)

const changeLanguage = (lang) => {
  locale.value = lang
  localStorage.setItem('preferred-language', lang)
}

const savedLang = localStorage.getItem('preferred-language')
if (savedLang) {
  locale.value = savedLang
  currentLocale.value = savedLang
}

const currentStep = computed({
  get: () => transferStore.currentStep,
  set: (val) => transferStore.setCurrentStep(val)
})

const progressPercentage = computed(() => {
  return ((currentStep.value + 1) / steps.length) * 100
})

const steps = computed(() => [
   { 
    titleKey: 'transfer.create.steps.senderAccount.title',
    descriptionKey: 'transfer.create.steps.senderAccount.description',
    icon: UserOutlined
  },
  { 
    titleKey: 'transfer.create.steps.bankSelection.title',
    descriptionKey: 'transfer.create.steps.bankSelection.description',
    icon: BankFilled
  },
  { 
    titleKey: 'transfer.create.steps.accountVerification.title',
    descriptionKey: 'transfer.create.steps.accountVerification.description',
    icon: SafetyCertificateFilled
  },
  { 
    titleKey: 'transfer.create.steps.transferDetails.title',
    descriptionKey: 'transfer.create.steps.transferDetails.description',
    icon: DollarCircleFilled
  },
  { 
    titleKey: 'transfer.create.steps.review.title',
    descriptionKey: 'transfer.create.steps.review.description',
    icon: FileDoneOutlined
  }
])

function handleAccountSelected(accountData) {
  transferStore.saveStep0({
    cif: accountData.cif,
    selectedAccount: accountData.selectedAccount,
    customerInfo: accountData.customerInfo
  })
  currentStep.value = 1
}

function handleBankSelected(bankData) {
  transferStore.saveStep1({
    SEND_COUNTRY: "LA",       
    RECEIVE_COUNTRY: "VN", 
    BANK_CODE: bankData.code
  })
  currentStep.value = 2
}

function handleAccountVerified(accountData) {
  transferStore.saveStep2({
    ACCOUNT_NO: accountData.accountNo,
    ACCOUNT_NAME: accountData.accountName,
    ACCOUNT_CURRENCY: accountData.currency,
    BENEFICIARY_ADDRESS: accountData.address || '',
    BENEFICIARY_IDENTITY_TYPE: accountData.idType || '',
    BENEFICIARY_IDENTITY_NO: accountData.idNo || '',
    BENEFICIARY_CONTACT_NUMBER: accountData.phone || ''
  })

  transferStore.saveStep3({
    PAYOUT_CURRENCY: accountData.currency
  })

  currentStep.value = 3
}

function handleSubmit(formData) {
  console.log("📝 Form submitted from Step3");
  
  // 1. รวมข้อมูลจาก step0 เข้าไปใน formData ก่อนบันทึกลง store
  const formDataWithStep0 = {
    ...formData,
    // เพิ่มข้อมูลจาก step0
    ...(transferStore.step0.cif && { SENDER_CIF: transferStore.step0.cif }),
    ...(transferStore.step0.selectedAccount && { 
      SENDER_ACCOUNT: transferStore.step0.selectedAccount 
    }),
    ...(transferStore.step0.customerInfo && { 
      CUSTOMER_INFO: transferStore.step0.customerInfo 
    }),
    
    // หรือแยกเป็นฟิลด์เฉพาะ
    SENDER_ACCOUNT_NO: transferStore.step0.selectedAccount?.ACC_FCC || '',
    SENDER_ACCOUNT_NAME: transferStore.step0.customerInfo?.FULLNAME || '',
    SENDER_ACCOUNT_CURRENCY: transferStore.step0.selectedAccount?.CCY || '',
    SENDER_ACCOUNT_BALANCE: transferStore.step0.selectedAccount?.ACY_AVL_BAL || 0,
    SENDER_CIF: transferStore.step0.cif || '',
  };
  
  console.log("📦 Form data with step0:", formDataWithStep0);
  
  // 2. บันทึกลง store
  transferStore.saveStep3(formDataWithStep0);
  
  // 3. แสดงข้อมูลทั้งหมดใน console
  console.log("===== STEP 0 =====", JSON.stringify(transferStore.step0, null, 2));
  console.log("===== STEP 1 =====", JSON.stringify(transferStore.step1, null, 2));
  console.log("===== STEP 2 =====", JSON.stringify(transferStore.step2, null, 2));
  console.log("===== STEP 3 =====", JSON.stringify(transferStore.step3, null, 2));
  
  currentStep.value = 4;
}

async function handleConfirm() {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    const username = `${user.EMPNAME || 'TELLER'}${user.BRN_CODE ? ' (' + user.BRN_CODE + ')' : ''}`
    const rawBranchCode = user.BRN_CODE || ''
    const branchCode = rawBranchCode.replace(/\D/g, '')

    const finalPayload = {
      ...transferStore.step0.selectedAccount,
      ...transferStore.step1,
      ...transferStore.step2,
      ...transferStore.step3,
      REQ_ORIGIN: "COUNTER",
      CREATE_BY: username,
      REQ_STATUS: "",
      BRANCH_CODE: branchCode,
      branch_code: branchCode, 
    }

    console.log("===== FINAL PAYLOAD TO API =====")
    console.log(JSON.stringify(finalPayload, null, 2))

    await transferStore.createTransfer(finalPayload)
    message.success(t('transfer.create.messages.success.created'))
    router.push('/transfer/pending')
  } catch (error) {
    message.error(t('transfer.create.messages.error.createFailed', { message: error.message }))
  }
}

function handleCancel() {
  const confirmed = confirm(t('transfer.create.messages.confirmation.cancel'))
  if (confirmed) {
    transferStore.resetDraft()
    router.push('/')
  }
}
</script>

<style scoped>
.create-transfer-container {
  padding: 0;
  max-width: 1600px;
  margin: 0 auto;
  max-height: 100vh;
  overflow-y: auto;
  position: relative;
}

/* Progress Bar */
.progress-bar-wrapper {
  position: sticky;
  top: 0;
  z-index: 100;
  background: white;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.progress-bar {
  height: 3px;
  background: #e5e7eb;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0A146E 0%, #1a2ba5 50%, #00bd29 100%);
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Card Styling */
.transfer-card {
  margin: 16px 16px;
  box-shadow: 0 6px 20px rgba(10, 20, 110, 0.12);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  background: white;
  border: 1px solid rgba(10, 20, 110, 0.06);
}

.transfer-card:hover {
  box-shadow: 0 8px 32px rgba(10, 20, 110, 0.16);
  transform: translateY(-1px);
}

/* Header */
.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f2f7;
  margin-bottom: 12px;
}

.header-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(10, 20, 110, 0.25);
  position: relative;
}

.header-icon-container::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 12px;
  padding: 1px;
  background: linear-gradient(135deg, rgba(255,255,255,0.3), transparent);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

.header-icon {
  font-size: 24px;
  color: white;
}

.header-text h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  letter-spacing: -0.3px;
}

.header-text .subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
  letter-spacing: 0.1px;
}

/* Enhanced Steps */
.custom-steps-container {
  margin: 24px 0 20px;
  padding: 0 20px;
}

.custom-steps {
  display: flex;
  justify-content: space-between;
  position: relative;
  max-width: 1000px;
  margin: 0 auto;
  align-items: flex-start;
}

.custom-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
  max-width: 180px;
}

.step-connector {
  position: absolute;
  top: 24px;
  left: 50%;
  width: 100%;
  height: 3px;
  z-index: 1;
}

.connector-line {
  width: 100%;
  height: 100%;
  background: #e5e7eb;
  transition: all 0.5s ease;
}

.connector-line.filled {
  background: linear-gradient(90deg, #0A146E 0%, #00bd29 100%);
}

.step-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  position: relative;
  z-index: 2;
  background: white;
  border: 2px solid #e5e7eb;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.circle-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
  transition: all 0.4s ease;
}

.custom-step.active .step-circle {
  border-color: #0A146E;
  transform: scale(1.1);
  box-shadow: 0 8px 20px rgba(10, 20, 110, 0.3);
}

.custom-step.active .circle-inner {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
}

.custom-step.completed .step-circle {
  border-color: #00bd29;
  box-shadow: 0 6px 16px rgba(0, 189, 41, 0.25);
}

.custom-step.completed .circle-inner {
  background: linear-gradient(135deg, #00bd29 0%, #00e836 100%);
}

.step-icon {
  font-size: 20px;
  color: #9ca3af;
  transition: all 0.3s ease;
}

.custom-step.active .step-icon {
  color: white;
  transform: scale(1.05);
}

.completed-icon {
  color: white !important;
  animation: checkPop 0.5s ease;
}

@keyframes checkPop {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.step-info {
  text-align: center;
  padding: 0 6px;
}

.step-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 4px;
  color: #6b7280;
  transition: all 0.3s ease;
  letter-spacing: 0.2px;
}

.custom-step.active .step-title {
  color: #0A146E;
  font-size: 14px;
  transform: translateY(-1px);
}

.custom-step.completed .step-title {
  color: #00bd29;
}

.step-description {
  font-size: 11px;
  color: #9ca3af;
  transition: all 0.3s ease;
  line-height: 1.3;
}

.custom-step.active .step-description {
  color: #4b5563;
  font-size: 12px;
  font-weight: 500;
}

.custom-step.completed .step-description {
  color: #10b981;
}

/* Step Content */
.step-content {
  margin-top: 24px;
  min-height: 300px;
  padding: 0 20px 20px;
}

.step-panel {
  animation: slideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.panel-header {
  margin-bottom: 20px;
  text-align: center;
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 1px solid rgba(10, 20, 110, 0.08);
}

.panel-header h2 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
  color: #0A146E;
  letter-spacing: -0.2px;
}

.panel-header p {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Security Notice */
.security-notice {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 1400px;
  margin: 0 16px 16px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-radius: 12px;
  border: 1px solid #00bd29;
  box-shadow: 0 3px 12px rgba(0, 189, 41, 0.1);
}

.notice-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  font-size: 18px;
  color: #00bd29;
  box-shadow: 0 1px 6px rgba(0, 189, 41, 0.15);
}

.notice-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.notice-content strong {
  font-size: 14px;
  font-weight: 700;
  color: #065f46;
}

.notice-content span {
  font-size: 12px;
  color: #047857;
}

/* Language Switcher */
.language-switcher {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
  background: white;
  border-radius: 8px;
  padding: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .transfer-card {
    margin: 12px 12px;
  }
  
  .custom-steps-container {
    padding: 0 12px;
  }
  
  .step-content {
    padding: 0 12px 16px;
  }
}

@media (max-width: 768px) {
  .create-transfer-container {
    background: white;
  }
  
  .transfer-card {
    margin: 8px 8px;
    border-radius: 12px;
  }
  
  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .header-icon-container {
    width: 40px;
    height: 40px;
  }
  
  .header-icon {
    font-size: 20px;
  }
  
  .header-text h2 {
    font-size: 18px;
  }
  
  .header-text .subtitle {
    font-size: 12px;
  }
  
  .custom-steps-container {
    margin: 20px 0;
    padding: 0 8px;
  }
  
  .custom-steps {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .custom-step {
    flex-direction: row;
    max-width: 100%;
    align-items: center;
    text-align: left;
  }
  
  .step-connector {
    display: none;
  }
  
  .step-circle {
    margin-bottom: 0;
    margin-right: 12px;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
  }
  
  .step-icon {
    font-size: 18px;
  }
  
  .step-info {
    text-align: left;
    padding: 0;
  }
  
  .step-title {
    font-size: 12px;
  }
  
  .step-description {
    font-size: 10px;
  }
  
  .custom-step.active .step-title {
    font-size: 13px;
  }
  
  .step-content {
    margin-top: 16px;
    padding: 0 8px 12px;
  }
  
  .panel-header {
    padding: 14px 12px;
  }
  
  .panel-header h2 {
    font-size: 16px;
  }
  
  .panel-header p {
    font-size: 12px;
  }
  
  .security-notice {
    margin: 0 8px 12px;
    padding: 12px 16px;
    flex-direction: column;
    text-align: center;
  }
  
  .notice-icon {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }
  
  .language-switcher {
    bottom: 16px;
    right: 16px;
  }
}

@media (max-width: 480px) {
  .transfer-card {
    margin: 6px 6px;
    border-radius: 10px;
  }
  
  .header-text h2 {
    font-size: 16px;
  }
  
  .step-circle {
    width: 36px;
    height: 36px;
  }
  
  .step-icon {
    font-size: 16px;
  }
  
  .language-switcher {
    bottom: 12px;
    right: 12px;
  }
}
</style>

