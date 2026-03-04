<template>
  <div class="create-transfer-container">
    <!-- Top Progress Rail -->
    <div class="progress-rail-wrapper">
      <div class="progress-rail">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
    </div>

    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-icon">
          <bank-outlined />
        </div>
        <div>
          <div class="page-title">{{ $t('transfer.create.cardTitle') }}</div>
          <div class="page-subtitle">{{ $t('transfer.create.cardSubtitle') }}</div>
        </div>
      </div>
      <div class="header-right">
        <div class="step-counter">
          <span class="step-current">{{ currentStep + 1 }}</span>
          <span class="step-sep">/</span>
          <span class="step-total">{{ steps.length }}</span>
        </div>
        <div class="step-label-pill">{{ $t(steps[currentStep].titleKey) }}</div>
      </div>
    </div>

    <a-card class="transfer-card" :bordered="false">
      <!-- Stepper -->
      <div class="stepper-container">
        <div class="stepper-track">
          <div
            v-for="(step, index) in steps"
            :key="index"
            :class="['stepper-item',
                     currentStep === index ? 'active' : '',
                     currentStep > index ? 'completed' : '']"
          >
            <!-- Connector line -->
            <div class="stepper-connector" v-if="index < steps.length - 1">
              <div class="connector-fill" :class="{ done: currentStep > index }"></div>
            </div>

            <!-- Circle -->
            <div class="stepper-node">
              <div class="node-inner">
                <check-circle-filled v-if="currentStep > index" class="node-icon" />
                <component :is="step.icon" v-else class="node-icon" />
              </div>
              <div class="node-ring" v-if="currentStep === index"></div>
            </div>

            <!-- Label -->
            <div class="stepper-label">
              <div class="label-title">{{ $t(step.titleKey) }}</div>
              <div class="label-desc">{{ $t(step.descriptionKey) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step Content -->
      <div class="step-content">
        <!-- Panel Header -->
        <div class="panel-header">
          <div class="panel-step-badge">Step {{ currentStep + 1 }}</div>
          <h2 class="panel-title">{{ $t(`transfer.create.panels.step${currentStep}.title`) }}</h2>
          <p class="panel-subtitle">{{ $t(`transfer.create.panels.step${currentStep}.subtitle`) }}</p>
        </div>

        <!-- Step Panels -->
        <div v-show="currentStep === 0" class="step-panel">
          <Step0SenderAccount @next="handleAccountSelected" @cancel="handleCancel" />
        </div>
        <div v-show="currentStep === 1" class="step-panel">
          <Step1BankSelection @next="handleBankSelected" @back="currentStep = 0" :initialData="transferStore.step0" />
        </div>
        <div v-show="currentStep === 2" class="step-panel">
          <Step2AccountVerification @next="handleAccountVerified" @back="currentStep = 1" />
        </div>
        <div v-show="currentStep === 3" class="step-panel">
          <Step3TransferForm @submit="handleSubmit" @back="currentStep = 2" :senderAccountData="transferStore.step0.selectedAccount" />
        </div>
        <div v-show="currentStep === 4" class="step-panel">
          <TransferSummary
            @confirm="handleConfirm"
            @back="currentStep = 3"
            :senderAccountData="transferStore.step0.selectedAccount"
            :customerInfo="transferStore.step0.customerInfo"
          />
        </div>
      </div>
    </a-card>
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
const savedLang = localStorage.getItem('preferred-language')
if (savedLang) { locale.value = savedLang; currentLocale.value = savedLang }

const currentStep = computed({
  get: () => transferStore.currentStep,
  set: (val) => transferStore.setCurrentStep(val)
})

const progressPercentage = computed(() => ((currentStep.value + 1) / steps.value.length) * 100)

const steps = computed(() => [
  { titleKey: 'transfer.create.steps.senderAccount.title', descriptionKey: 'transfer.create.steps.senderAccount.description', icon: UserOutlined },
  { titleKey: 'transfer.create.steps.bankSelection.title', descriptionKey: 'transfer.create.steps.bankSelection.description', icon: BankFilled },
  { titleKey: 'transfer.create.steps.accountVerification.title', descriptionKey: 'transfer.create.steps.accountVerification.description', icon: SafetyCertificateFilled },
  { titleKey: 'transfer.create.steps.transferDetails.title', descriptionKey: 'transfer.create.steps.transferDetails.description', icon: DollarCircleFilled },
  { titleKey: 'transfer.create.steps.review.title', descriptionKey: 'transfer.create.steps.review.description', icon: FileDoneOutlined }
])

function handleAccountSelected(accountData) {
  transferStore.saveStep0({ cif: accountData.cif, selectedAccount: accountData.selectedAccount, customerInfo: accountData.customerInfo })
  currentStep.value = 1
}

function handleBankSelected(bankData) {
  transferStore.saveStep1({ SEND_COUNTRY: "LA", RECEIVE_COUNTRY: "VN", BANK_CODE: bankData.code })
  currentStep.value = 2
}

function handleAccountVerified(accountData) {
  transferStore.saveStep2({
    ACCOUNT_NO: accountData.accountNo, ACCOUNT_NAME: accountData.accountName,
    ACCOUNT_CURRENCY: accountData.currency, BENEFICIARY_ADDRESS: accountData.address || '',
    BENEFICIARY_IDENTITY_TYPE: accountData.idType || '', BENEFICIARY_IDENTITY_NO: accountData.idNo || '',
    BENEFICIARY_CONTACT_NUMBER: accountData.phone || ''
  })
  transferStore.saveStep3({ PAYOUT_CURRENCY: accountData.currency })
  currentStep.value = 3
}

function handleSubmit(formData) {
  const formDataWithStep0 = {
    ...formData,
    ...(transferStore.step0.cif && { SENDER_CIF: transferStore.step0.cif }),
    ...(transferStore.step0.selectedAccount && { SENDER_ACCOUNT: transferStore.step0.selectedAccount }),
    ...(transferStore.step0.customerInfo && { CUSTOMER_INFO: transferStore.step0.customerInfo }),
    SENDER_ACCOUNT_NO: transferStore.step0.selectedAccount?.ACC_FCC || '',
    SENDER_ACCOUNT_NAME: transferStore.step0.customerInfo?.FULLNAME || '',
    SENDER_ACCOUNT_CURRENCY: transferStore.step0.selectedAccount?.CCY || '',
    SENDER_ACCOUNT_BALANCE: transferStore.step0.selectedAccount?.ACY_AVL_BAL || 0,
    SENDER_CIF: transferStore.step0.cif || '',
  }
  transferStore.saveStep3(formDataWithStep0)
  currentStep.value = 4
}

async function handleConfirm() {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    const username = `${user.EMPNAME || 'TELLER'}${user.BRN_CODE ? ' (' + user.BRN_CODE + ')' : ''}`
    const branchCode = (user.BRN_CODE || '').replace(/\D/g, '')
    const finalPayload = {
      ...transferStore.step0.selectedAccount, ...transferStore.step1,
      ...transferStore.step2, ...transferStore.step3,
      REQ_ORIGIN: "COUNTER", CREATE_BY: username,
      REQ_STATUS: "", BRANCH_CODE: branchCode, branch_code: branchCode,
    }
    await transferStore.createTransfer(finalPayload)
    message.success(t('transfer.create.messages.success.created'))
    router.push('/transfer/pending')
  } catch (error) {
    message.error(t('transfer.create.messages.error.createFailed', { message: error.message }))
  }
}

function handleCancel() {
  if (confirm(t('transfer.create.messages.confirmation.cancel'))) {
    transferStore.resetDraft()
    router.push('/')
  }
}
</script>

<style scoped>
/* ============================================
   CSS VARIABLES
   ============================================ */
:root {
  --navy-900: #0c1426;
  --navy-800: #112240;
  --navy-700: #1a3358;
  --navy-600: #1e3a6e;
  --navy-500: #2a5298;
  --gold-400: #c9a84c;
  --gold-300: #d4b96a;
  --gold-200: #e8d49a;
  --green-500: #10b981;
  --green-400: #34d399;
  --slate-50: #f8fafc;
  --slate-100: #f1f5f9;
  --slate-200: #e2e8f0;
  --slate-300: #cbd5e1;
  --slate-400: #94a3b8;
  --slate-500: #64748b;
  --slate-700: #334155;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --text-muted: #94a3b8;
  --border: #e2e8f0;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
  --shadow-lg: 0 10px 40px rgba(0,0,0,0.12);
  --radius: 10px;
  --radius-sm: 6px;
}

/* ============================================
   CONTAINER
   ============================================ */
.create-transfer-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 0 16px 24px;
  background: #f8fafc;
  min-height: 100vh;
  font-family: 'DM Sans', 'Helvetica Neue', sans-serif;
}

/* ============================================
   PROGRESS RAIL
   ============================================ */
.progress-rail-wrapper {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #f8fafc;
  padding-bottom: 2px;
}

.progress-rail {
  height: 3px;
  background: var(--slate-200);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #112240 0%, #2a5298 60%, #c9a84c 100%);
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

/* ============================================
   PAGE HEADER
   ============================================ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-icon {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, #112240 0%, #1e3a6e 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c9a84c;
  font-size: 20px;
  box-shadow: 0 2px 8px rgba(17,34,64,0.3);
  flex-shrink: 0;
}

.page-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.3px;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
  margin-top: 2px;
  letter-spacing: 0.3px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.step-counter {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-weight: 800;
}

.step-current {
  font-size: 22px;
  color: #112240;
  line-height: 1;
}

.step-sep {
  font-size: 14px;
  color: var(--text-muted);
}

.step-total {
  font-size: 14px;
  color: var(--text-muted);
}

.step-label-pill {
  padding: 5px 12px;
  background: #eef1f8;
  color: #112240;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  border: 1px solid rgba(17,34,64,0.12);
}

/* ============================================
   TRANSFER CARD
   ============================================ */
.transfer-card {
  border-radius: 14px !important;
  border: 1px solid var(--border) !important;
  box-shadow: var(--shadow-md) !important;
  background: white !important;
  overflow: hidden;
}

.transfer-card :deep(.ant-card-body) {
  padding: 24px !important;
}

/* ============================================
   STEPPER
   ============================================ */
.stepper-container {
  margin-bottom: 28px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--slate-100);
}

.stepper-track {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  position: relative;
  max-width: 960px;
  margin: 0 auto;
}

.stepper-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
}

/* Connector */
.stepper-connector {
  position: absolute;
  top: 20px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: var(--slate-200);
  z-index: 1;
  overflow: hidden;
}

.connector-fill {
  width: 0;
  height: 100%;
  background: linear-gradient(90deg, #112240, #c9a84c);
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.connector-fill.done {
  width: 100%;
}

/* Node */
.stepper-node {
  position: relative;
  z-index: 2;
  width: 42px;
  height: 42px;
  margin-bottom: 10px;
}

.node-inner {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--slate-100);
  border: 2px solid var(--slate-200);
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 2;
}

.node-ring {
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  border: 2px solid rgba(17,34,64,0.2);
  animation: ringPulse 1.8s ease-in-out infinite;
  pointer-events: none;
}

@keyframes ringPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.12); }
}

.node-icon {
  font-size: 18px;
  color: var(--text-muted);
  transition: all 0.3s ease;
}

/* Active */
.stepper-item.active .node-inner {
  background: linear-gradient(135deg, #112240 0%, #1e3a6e 100%);
  border-color: #112240;
  box-shadow: 0 6px 20px rgba(17,34,64,0.35);
  transform: scale(1.08);
}

.stepper-item.active .node-icon {
  color: white;
}

/* Completed */
.stepper-item.completed .node-inner {
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  border-color: #059669;
  box-shadow: 0 4px 14px rgba(5,150,105,0.3);
}

.stepper-item.completed .node-icon {
  color: white;
  animation: checkBounce 0.4s cubic-bezier(0.4,0,0.2,1);
}

@keyframes checkBounce {
  0% { transform: scale(0.5); opacity: 0; }
  60% { transform: scale(1.2); }
  100% { transform: scale(1); opacity: 1; }
}

/* Labels */
.stepper-label {
  text-align: center;
  padding: 0 6px;
  min-height: 36px;
}

.label-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
  transition: all 0.3s ease;
  letter-spacing: 0.2px;
  line-height: 1.3;
}

.label-desc {
  font-size: 10px;
  color: var(--text-muted);
  margin-top: 2px;
  line-height: 1.3;
  transition: all 0.3s ease;
}

.stepper-item.active .label-title {
  color: #112240;
  font-size: 13px;
}

.stepper-item.active .label-desc {
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 500;
}

.stepper-item.completed .label-title {
  color: #059669;
}

.stepper-item.completed .label-desc {
  color: #34d399;
}

/* ============================================
   STEP CONTENT
   ============================================ */
.step-content {
  min-height: 300px;
}

/* Panel Header */
.panel-header {
  margin-bottom: 24px;
  padding: 18px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #eef1f8 100%);
  border-radius: var(--radius);
  border: 1px solid rgba(17,34,64,0.08);
  border-left: 3px solid #112240;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  position: relative;
  overflow: hidden;
}

.panel-header::after {
  content: '';
  position: absolute;
  top: 0; right: 0;
  width: 120px; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(201,168,76,0.06));
  pointer-events: none;
}

.panel-step-badge {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #c9a84c;
  text-transform: uppercase;
  background: rgba(201,168,76,0.1);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid rgba(201,168,76,0.2);
}

.panel-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #112240;
  letter-spacing: -0.2px;
  line-height: 1.3;
}

.panel-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* Step panel animation */
.step-panel {
  animation: stepReveal 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes stepReveal {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ============================================
   RESPONSIVE
   ============================================ */
@media (max-width: 1024px) {
  .stepper-track { max-width: 100%; }
}

@media (max-width: 768px) {
  .create-transfer-container { padding: 0 12px 20px; background: white; }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 0 12px;
  }

  .header-right { width: 100%; }

  .step-label-pill { flex: 1; text-align: center; }

  .transfer-card :deep(.ant-card-body) { padding: 16px !important; }

  .stepper-track {
    flex-direction: column;
    gap: 12px;
    max-width: 100%;
  }

  .stepper-item {
    flex-direction: row;
    align-items: center;
    gap: 14px;
  }

  .stepper-connector { display: none; }

  .stepper-node { margin-bottom: 0; flex-shrink: 0; }

  .stepper-label {
    text-align: left;
    min-height: auto;
    padding: 0;
  }

  .panel-header {
    padding: 14px 16px;
    flex-direction: column;
    text-align: left;
  }

  .panel-title { font-size: 15px; }
}

@media (max-width: 480px) {
  .create-transfer-container { padding: 0 8px 16px; }

  .transfer-card :deep(.ant-card-body) { padding: 12px !important; }

  .stepper-container { margin-bottom: 20px; padding-bottom: 16px; }

  .node-inner { width: 36px; height: 36px; }
  .stepper-node { width: 36px; height: 36px; }
  .node-icon { font-size: 15px; }

  .page-title { font-size: 15px; }
  .step-current { font-size: 18px; }
}

/* ============================================
   SCROLLBAR
   ============================================ */
::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: var(--slate-100); border-radius: 3px; }
::-webkit-scrollbar-thumb { background: var(--slate-300); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--slate-500); }
</style>