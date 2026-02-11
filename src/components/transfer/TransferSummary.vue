<template>
  <div class="transfer-review">
    <!-- Header Section -->
    <div class="header-section">
      <div class="step-indicator">
        <span class="step-number">4</span>
        <span class="step-text">{{ $t('step4.title') }}</span>
      </div>
      <h2 class="page-title">
        {{ $t(`step4.pageTitle.${mode}`) }}
      </h2>
      <p class="page-subtitle">
        {{ $t(`step4.pageSubtitle.${mode}`) }}
      </p>
    </div>

    <!-- Edit Mode Alert -->
    <a-alert
      v-if="mode === 'edit'"
      :message="$t('step4.alerts.edit.message')"
      :description="$t('step4.alerts.edit.description')"
      type="warning"
      show-icon
      closable
      class="edit-alert"
    />

    <!-- Main Container -->
    <div class="review-container">
      
      <!-- Sender Account Information (จาก Step 0) -->
      <a-card v-if="senderAccount" class="sender-account-summary" :bordered="false">
        <template #title>
          <div class="section-header">
            <bank-outlined class="section-icon" />
            <span>Sender Account Summary</span>
            <!-- <a-tag color="blue" class="step-badge">จาก Step 0</a-tag> -->
          </div>
        </template>
        
        <div class="account-summary-grid">
          <div class="summary-item">
            <span class="summary-label">Account Number:</span>
            <span class="summary-value">{{ senderAccount.ACC_FCC }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Account Name:</span>
            <span class="summary-value">{{ step0CustomerInfo?.FULLNAME || senderAccount.FULLNAME }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">CIF:</span>
            <span class="summary-value">{{ step0CustomerInfo?.CIF_FCC || step0Data.value.cif }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Available Balance:</span>
            <span class="summary-value">{{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}</span>
          </div>
        </div>
      </a-card>
      
      <!-- Amount Summary - Highlight Section -->
      <div class="amount-summary-card">
        <div class="amount-display">
          <div class="amount-item send-amount">
            <div class="amount-header">
              <dollar-circle-outlined class="amount-icon" />
              <span class="amount-label">{{ $t('step4.amountSummary.youSend') }}</span>
              <a-tag v-if="hasAmountChanges" color="orange" class="change-tag">
                {{ $t('step4.labels.updated') }}
              </a-tag>
            </div>
            <div class="amount-value">
              <span class="amount-number">{{ formatAmount(currentData.SENDING_AMOUNT) }}</span>
              <span class="amount-currency">{{ currentData.SENDING_CURRENCY }}</span>
            </div>
            <div class="amount-detail">
              <span class="detail-label">Rate:</span>
              <span class="detail-value">1 {{ currentData.SENDING_CURRENCY }} = {{ currentData.FX_RATE }} {{ currentData.PAYOUT_CURRENCY }}</span>
            </div>
            <div v-if="hasAmountChanges && originalData?.SENDING_AMOUNT" class="original-amount">
              {{ $t('step4.amountSummary.was') }}: {{ formatAmount(originalData.SENDING_AMOUNT) }} {{ originalData.SENDING_CURRENCY }}
            </div>
          </div>

          <div class="exchange-section">
            <div class="exchange-icon">
              <swap-outlined />
            </div>
            <div class="exchange-info">
              <div class="exchange-rate">
                Exchange Rate: {{ currentData.FX_RATE }}
              </div>
              <div v-if="hasRateChanges && originalData?.FX_RATE" class="original-rate">
                {{ $t('step4.amountSummary.was') }}: {{ originalData.FX_RATE }}
              </div>
            </div>
          </div>

          <div class="amount-item receive-amount">
            <div class="amount-header">
              <wallet-outlined class="amount-icon" />
              <span class="amount-label">{{ $t('step4.amountSummary.recipientGets') }}</span>
              <a-tag v-if="hasAmountChanges" color="orange" class="change-tag">
                {{ $t('step4.labels.updated') }}
              </a-tag>
            </div>
            <div class="amount-value">
              <span class="amount-number">{{ formatAmount(currentData.PAYOUT_AMOUNT) }}</span>
              <span class="amount-currency">{{ currentData.PAYOUT_CURRENCY }}</span>
            </div>
            <div class="amount-detail">
              <span class="detail-label">Currency:</span>
              <span class="detail-value">{{ currentData.PAYOUT_CURRENCY }}</span>
            </div>
            <div v-if="hasAmountChanges && originalData?.PAYOUT_AMOUNT" class="original-amount">
              {{ $t('step4.amountSummary.was') }}: {{ formatAmount(originalData.PAYOUT_AMOUNT) }} {{ originalData.PAYOUT_CURRENCY }}
            </div>
          </div>
        </div>
        
        <div class="amount-footer">
          <div class="service-charge">
            <span class="charge-label">{{ $t('step4.amountSummary.serviceCharge') }}</span>
            <span class="charge-value">{{ formatAmount(currentData.CHARGE) }} {{ currentData.SENDING_CURRENCY }}</span>
            <span v-if="hasChargeChanges && originalData?.CHARGE" class="original-charge">
              ({{ $t('step4.amountSummary.was') }}: {{ formatAmount(originalData.CHARGE) }} {{ originalData.SENDING_CURRENCY }})
            </span>
          </div>
          <div v-if="senderAccount && currentData.SENDING_CURRENCY === senderAccount.CCY" class="balance-check">
            <div class="balance-info">
              <span class="balance-label">Sender Account Balance:</span>
              <span class="balance-value">{{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}</span>
            </div>
            <div class="remaining-balance">
              <span class="remaining-label">Remaining Balance after transfer:</span>
              <span class="remaining-value" :class="{ 'insufficient': isInsufficientBalance }">
                {{ formatCurrency(senderAccount.ACY_AVL_BAL - (currentData.SENDING_AMOUNT + (currentData.CHARGE || 0))) }} {{ senderAccount.CCY }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Compact Details Grid -->
      <div class="details-grid">
        
        <!-- Sender Information -->
        <a-card class="detail-card" :bordered="false">
          <template #title>
            <div class="card-header">
              <user-outlined class="header-icon" />
              <span>{{ $t('step4.sections.sender') }}</span>
              <a-tag v-if="hasSenderChanges" color="orange" class="change-tag">
                {{ $t('step4.labels.updated') }}
              </a-tag>
            </div>
          </template>
          <div class="card-content">
            <div class="sender-info-grid">
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.name') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_NAME }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NAME !== currentData.SENDER_NAME" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_NAME }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.idType') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ identityTypeLabel(currentData.SENDER_IDENTITY_TYPE) }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_IDENTITY_TYPE !== currentData.SENDER_IDENTITY_TYPE" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ identityTypeLabel(originalData.SENDER_IDENTITY_TYPE) }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.id') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_IDENTITY_NO }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_IDENTITY_NO !== currentData.SENDER_IDENTITY_NO" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_IDENTITY_NO }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.nationality') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ getNationalityLabel(currentData.SENDER_NATIONALITY) }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NATIONALITY !== currentData.SENDER_NATIONALITY" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ getNationalityLabel(originalData.SENDER_NATIONALITY) }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.dateOfBirth') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ formatDate(currentData.SENDER_DOB) }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_DOB !== currentData.SENDER_DOB" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ formatDate(originalData.SENDER_DOB) }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.phone') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_NO || $t('common.labels.n_a') }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NO !== currentData.SENDER_NO" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_NO || $t('common.labels.n_a') }}
                  </div>
                </div>
              </div>
              <div class="detail-item full-width">
                <span class="detail-label">{{ $t('step4.labels.address') }}</span>
                <div class="value-container">
                  <span class="detail-value address-text" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_ADDRESS || $t('common.labels.n_a') }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_ADDRESS !== currentData.SENDER_ADDRESS" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_ADDRESS || $t('common.labels.n_a') }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-card>

        <!-- Beneficiary Details -->
        <a-card class="detail-card" :bordered="false">
          <template #title>
            <div class="card-header">
              <bank-outlined class="header-icon" />
              <span>{{ $t('step4.sections.recipient') }}</span>
              <a-tag v-if="hasBeneficiaryChanges" color="orange" class="change-tag">
                {{ $t('step4.labels.updated') }}
              </a-tag>
            </div>
          </template>
          <div class="card-content">
            <div class="beneficiary-info-grid">
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.accountName') }}</span>
                <div class="value-container">
                  <span class="detail-value name-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
                    {{ currentData.ACCOUNT_NAME }}
                  </span>
                  <div v-if="hasBeneficiaryChanges && originalData?.ACCOUNT_NAME !== currentData.ACCOUNT_NAME" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.ACCOUNT_NAME }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.accountNumber') }}</span>
                <div class="value-container">
                  <span class="detail-value code-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
                    {{ currentData.ACCOUNT_NO }}
                  </span>
                  <div v-if="hasBeneficiaryChanges && originalData?.ACCOUNT_NO !== currentData.ACCOUNT_NO" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.ACCOUNT_NO }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.bank') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasBeneficiaryChanges }">
                    {{ bankName }}
                  </span>
                  <div v-if="hasBeneficiaryChanges && originalData?.BANK_CODE !== currentData.BANK_CODE" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalBankName }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.bankCode') }}</span>
                <div class="value-container">
                  <span class="detail-value code-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
                    {{ currentData.BANK_CODE }}
                  </span>
                  <div v-if="hasBeneficiaryChanges && originalData?.BANK_CODE !== currentData.BANK_CODE" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.BANK_CODE }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.currency') }}</span>
                <div class="value-container">
                  <span class="detail-value">{{ currentData.ACCOUNT_CURRENCY || currentData.PAYOUT_CURRENCY }}</span>
                </div>
              </div>
            </div>
          </div>
        </a-card>

        <!-- Transaction Details -->
        <a-card class="detail-card" :bordered="false">
          <template #title>
            <div class="card-header">
              <file-text-outlined class="header-icon" />
              <span>{{ $t('step4.sections.transactionDetails') }}</span>
              <a-tag v-if="hasTransactionChanges" color="orange" class="change-tag">
                {{ $t('step4.labels.updated') }}
              </a-tag>
            </div>
          </template>
          <div class="card-content">
            <div class="transaction-info-grid">
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.serviceType') }}</span>
                <div class="value-container">
                  <a-tag :color="getServiceTypeColor(currentData.SERVICE)" class="service-tag">
                    {{ serviceTypeLabel(currentData.SERVICE) }}
                  </a-tag>
                  <div v-if="hasTransactionChanges && originalData?.SERVICE !== currentData.SERVICE" 
                      class="original-value">
                    {{ $t('step4.status.was') }}: {{ serviceTypeLabel(originalData.SERVICE) }}
                  </div>
                </div>
              </div>
              
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.purpose') }}</span>
                <div class="value-container">
                  <span class="detail-value" :class="{ 'changed-value': hasTransactionChanges }">
                    {{ purposeLabel(currentData.PURPOSE) }}
                  </span>
                  <div v-if="hasTransactionChanges && originalData?.PURPOSE !== currentData.PURPOSE" 
                      class="original-value">
                    {{ $t('step4.status.was') }}: {{ purposeLabel(originalData.PURPOSE) }}
                  </div>
                </div>
              </div>
              
              <div class="detail-item">
                <span class="detail-label">Sending Currency</span>
                <div class="value-container">
                  <span class="detail-value">{{ currentData.SENDING_CURRENCY }}</span>
                </div>
              </div>
              
              <div class="detail-item">
                <span class="detail-label">Exchange Rate</span>
                <div class="value-container">
                  <span class="detail-value">{{ currentData.FX_RATE }}</span>
                  <div v-if="hasRateChanges && originalData?.FX_RATE !== currentData.FX_RATE" 
                      class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.FX_RATE }}
                  </div>
                </div>
              </div>
            </div>
            
            <div class="detail-item full-width" v-if="currentData.REMARK || originalData?.REMARK">
              <span class="detail-label">{{ $t('step4.labels.remarks') }}</span>
              <div class="value-container">
                <span class="detail-value remark-text" :class="{ 'changed-value': hasTransactionChanges }">
                  {{ currentData.REMARK || $t('common.labels.n_a') }}
                </span>
                <div v-if="hasTransactionChanges && originalData?.REMARK !== currentData.REMARK" 
                    class="original-value">
                  {{ $t('step4.status.was') }}: {{ originalData.REMARK || $t('common.labels.n_a') }}
                </div>
              </div>
            </div>
          </div>
        </a-card>
      </div>

      <!-- Summary of Changes -->
      <div v-if="mode === 'edit' && hasAnyChanges" class="changes-summary">
        <a-card class="changes-card" :bordered="false">
          <template #title>
            <div class="card-header">
              <info-circle-outlined class="header-icon" />
              <span>{{ $t('step4.sections.summaryOfChanges') }}</span>
            </div>
          </template>
          <div class="changes-list">
            <div v-if="hasSenderChanges" class="change-item">
              <check-circle-outlined class="change-icon" />
              <span>{{ $t('step4.changes.sender') }}</span>
            </div>
            <div v-if="hasBeneficiaryChanges" class="change-item">
              <check-circle-outlined class="change-icon" />
              <span>{{ $t('step4.changes.recipient') }}</span>
            </div>
            <div v-if="hasAmountChanges" class="change-item">
              <check-circle-outlined class="change-icon" />
              <span>{{ $t('step4.changes.amount') }}</span>
            </div>
            <div v-if="hasTransactionChanges" class="change-item">
              <check-circle-outlined class="change-icon" />
              <span>{{ $t('step4.changes.transaction') }}</span>
            </div>
          </div>
        </a-card>
      </div>

      <!-- Insufficient Balance Warning -->
      <div v-if="isInsufficientBalance" class="insufficient-balance-alert">
        <a-alert
          message="Insufficient Balance Warning"
          description="Sender account does not have sufficient balance to complete this transfer. Please go back and adjust the amount."
          type="error"
          show-icon
          :closable="false"
        />
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <a-button 
          size="large" 
          @click="$emit('back')"
          class="back-btn"
        >
          <arrow-left-outlined />
          {{ $t('step4.buttons.back', { type: mode === 'edit' ? 'Edit' : 'Transfer Details' }) }}
        </a-button>
        <a-button 
          type="primary" 
          size="large" 
          @click="handleConfirm"
          :loading="loading"
          class="submit-btn"
          :disabled="isInsufficientBalance"
        >
          <check-outlined />
          {{ mode === 'edit' 
            ? $t('step4.buttons.confirm.edit') 
            : $t('step4.buttons.confirm.create')
          }}
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { 
  ArrowLeftOutlined, 
  CheckOutlined, 
  UserOutlined,
  BankOutlined,
  FileTextOutlined,
  SwapOutlined,
  DollarCircleOutlined,
  WalletOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons-vue'
import { useTransferStore } from '../../stores/transfer'
import { useBankStore } from '../../stores/bank'

const props = defineProps({
  originalData: {
    type: Object,
    default: () => ({})
  },
  updatedData: {
    type: Object,
    default: () => ({})
  },
  mode: {
    type: String,
    default: 'create'
  }
})

const emit = defineEmits(['confirm', 'back'])

const transferStore = useTransferStore()
const bankStore = useBankStore()

// ข้อมูลจาก step0
const step0Data = computed(() => transferStore.step0);
const senderAccount = computed(() => step0Data.value.selectedAccount);
const step0CustomerInfo = computed(() => step0Data.value.customerInfo);

const loading = ref(false)

// รวมข้อมูลสำหรับแสดงผล
const currentData = computed(() => {
  if (props.mode === 'edit') {
    return {
      ...props.originalData,
      ...props.updatedData
    }
  } else {
    return {
      SENDER_CIF: step0Data.value.cif,
      SENDER_ACCOUNT: senderAccount.value,
      CUSTOMER_INFO: step0CustomerInfo.value,
      SENDER_ACCOUNT_NO: senderAccount.value?.ACC_FCC,
      SENDER_ACCOUNT_NAME: step0CustomerInfo.value?.FULLNAME,
      SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY,
      SENDER_ACCOUNT_BALANCE: senderAccount.value?.ACY_AVL_BAL,
      ...transferStore.step1,
      ...transferStore.step2,
      ...transferStore.step3
    }
  }
})

// ตรวจสอบยอดเงินคงเหลือ
const isInsufficientBalance = computed(() => {
  if (!senderAccount.value || !currentData.value.SENDING_AMOUNT) {
    return false;
  }
  
  const balance = senderAccount.value.ACY_AVL_BAL || 0;
  const sendAmount = currentData.value.SENDING_AMOUNT || 0;
  const charge = currentData.value.CHARGE || 0;
  const totalAmount = sendAmount + charge;
  
  // ตรวจสอบเฉพาะเมื่อสกุลเงินเดียวกัน
  if (currentData.value.SENDING_CURRENCY === senderAccount.value.CCY) {
    return totalAmount > balance;
  }
  
  return false;
});

// หา bank name จาก bank code
const bankName = computed(() => {
  const bankCode = currentData.value.BANK_CODE
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank?.name || bankCode
})

const originalBankName = computed(() => {
  if (props.mode !== 'edit') return ''
  const bankCode = props.originalData?.BANK_CODE
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank?.name || bankCode
})

// ตรวจสอบการเปลี่ยนแปลงต่างๆ
const hasSenderChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['SENDER_NAME', 'SENDER_IDENTITY_NO', 'SENDER_NO', 'SENDER_NATIONALITY', 
                  'SENDER_DOB', 'SENDER_ADDRESS', 'SENDER_IDENTITY_TYPE']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasBeneficiaryChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['ACCOUNT_NAME', 'ACCOUNT_NO', 'BANK_CODE', 'ACCOUNT_CURRENCY']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasAmountChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['SENDING_AMOUNT', 'PAYOUT_AMOUNT', 'SENDING_CURRENCY', 'PAYOUT_CURRENCY']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasRateChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return props.originalData?.FX_RATE !== currentData.value.FX_RATE
})

const hasChargeChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return props.originalData?.CHARGE !== currentData.value.CHARGE
})

const hasTransactionChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['PURPOSE', 'SERVICE', 'REMARK']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasAnyChanges = computed(() => {
  return hasSenderChanges.value || hasBeneficiaryChanges.value || 
         hasAmountChanges.value || hasTransactionChanges.value
})

function identityTypeLabel(type) {
  const types = {
    'ID': 'National ID',
    'PP': 'Passport',
    'DL': 'Driver License',
    'CIF': 'CIF'
  }
  return types[type] || type
}

function getNationalityLabel(code) {
  const nationalities = {
    'VN': 'Vietnamese',
    'TH': 'Thai',
    'LA': 'Lao',
    'CN': 'Chinese',
    'OTHER': 'Other'
  }
  return nationalities[code] || code
}

function serviceTypeLabel(type) {
  const types = {
    '1': 'Cash Pick-up',
    '2': 'Bank Deposit to BIDV',
    '3': 'Bank deposit to Other Banks',
    '4': 'Mobile Wallet',
    '5': 'Home Delivery',
    '6': 'Send money',
  }
  return types[type] || type
}

function getServiceTypeColor(type) {
  const colors = {
    '1': 'blue',
    '2': 'green',
    '3': 'cyan',
    '4': 'purple',
    '5': 'orange',
    '6': 'red'
  }
  return colors[type] || 'default'
}

function purposeLabel(code) {
  const purposes = {
    '12335': '12335',
    '12336': '12336',
    '12337': '12337',
    '12338': '12338'
  }
  return purposes[code] || code
}

function formatAmount(amount) {
  if (!amount && amount !== 0) return '0.00'
  return new Intl.NumberFormat('en-US', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

function formatCurrency(amount) {
  return formatAmount(amount)
}

function formatDate(dateString) {
  if (!dateString) return '-'
  try {
    // ถ้าเป็น ISO format
    if (dateString.includes('-')) {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
    // ถ้าเป็น dd/mm/yyyy
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const date = new Date(parts[2], parts[1] - 1, parts[0])
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
    return dateString
  } catch (error) {
    return dateString
  }
}

function handleConfirm() {
  console.log("===== FINAL REVIEW DATA =====")
  console.log("Step 0 Data:", step0Data.value)
  console.log("Step 1 Data:", transferStore.step1)
  console.log("Step 2 Data:", transferStore.step2)
  console.log("Step 3 Data:", transferStore.step3)
  console.log("=============================")
  
  // ตรวจสอบยอดเงินก่อน confirm
  if (isInsufficientBalance.value) {
    console.error("Insufficient balance detected!")
    return
  }
  
  emit('confirm')
}
</script>

<style scoped>
.transfer-review {
  max-width: 1200px;
  margin: 0 auto;
  min-height: 80vh;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

/* Edit Alert */
.edit-alert {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #faad14;
  background: #fffbe6;
}

/* Header Section */
.header-section {
  margin-bottom: 20px;
  text-align: center;
  flex-shrink: 0;
}

.step-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 20px;
  margin-bottom: 12px;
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
  font-size: 20px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 4px 0;
  letter-spacing: -0.2px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

/* Review Container */
.review-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0;
}

/* Sender Account Summary */
.sender-account-summary {
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 2px solid rgba(10, 20, 110, 0.1);
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.08);
}

.sender-account-summary :deep(.ant-card-head) {
  border-bottom: 1px solid rgba(10, 20, 110, 0.1);
  padding: 16px 20px;
}

.sender-account-summary :deep(.ant-card-body) {
  padding: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 700;
  color: #0a146e;
}

.section-icon {
  font-size: 18px;
  color: #0a146e;
}

.step-badge {
  margin-left: auto;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
}

.account-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.summary-value {
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  font-family: 'Monaco', 'Courier New', monospace;
}

/* Amount Summary Card */
.amount-summary-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(10, 20, 110, 0.1);
  border: 1px solid rgba(10, 20, 110, 0.08);
  padding: 24px;
  flex-shrink: 0;
}

.amount-display {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 24px;
  align-items: center;
  margin-bottom: 20px;
}

.amount-item {
  text-align: center;
  padding: 20px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border: 2px solid rgba(10, 20, 110, 0.1);
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  transition: all 0.3s ease;
}

.amount-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(10, 20, 110, 0.15);
}

.amount-item.receive-amount {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: rgba(0, 189, 41, 0.2);
}

.amount-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}

.amount-icon {
  font-size: 20px;
  color: #0A146E;
}

.amount-item.receive-amount .amount-icon {
  color: #00bd29;
}

.amount-label {
  font-size: 14px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.change-tag {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 700;
}

.amount-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.amount-number {
  font-size: 28px;
  font-weight: 800;
  color: #0A146E;
  line-height: 1;
}

.amount-item.receive-amount .amount-number {
  color: #00bd29;
}

.amount-currency {
  font-size: 16px;
  font-weight: 700;
  color: #6b7280;
}

.amount-detail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.detail-label {
  font-weight: 600;
}

.detail-value {
  font-weight: 500;
}

.original-amount,
.original-rate {
  font-size: 11px;
  color: #8c8c8c;
  margin-top: 6px;
  text-decoration: line-through;
}

.exchange-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
}

.exchange-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
}

.exchange-info {
  text-align: center;
}

.exchange-rate {
  font-size: 13px;
  font-weight: 700;
  color: #0A146E;
}

.amount-footer {
  padding-top: 20px;
  border-top: 2px dashed #e5e7eb;
}

.service-charge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-bottom: 16px;
}

.charge-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 600;
}

.charge-value {
  font-size: 15px;
  font-weight: 700;
  color: #0A146E;
}

.original-charge {
  font-size: 11px;
  color: #8c8c8c;
  text-decoration: line-through;
}

.balance-check {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e5e7eb;
}

.balance-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.balance-label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.balance-value {
  font-size: 15px;
  font-weight: 700;
  color: #0A146E;
}

.remaining-balance {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px dashed #e5e7eb;
}

.remaining-label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.remaining-value {
  font-size: 15px;
  font-weight: 700;
  color: #00bd29;
}

.remaining-value.insufficient {
  color: #dc2626;
}

/* Details Grid */
.details-grid {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0;
}

/* Detail Cards */
.detail-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  min-height: 0;
}

.detail-card :deep(.ant-card-head) {
  border-bottom: 1px solid rgba(10, 20, 110, 0.1);
  padding: 16px 20px;
}

.detail-card :deep(.ant-card-body) {
  padding: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #0A146E;
}

.header-icon {
  font-size: 16px;
  color: #0A146E;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Sender Info Grid */
.sender-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

/* Beneficiary Info Grid */
.beneficiary-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

/* Transaction Info Grid */
.transaction-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.detail-item.full-width {
  grid-column: 1 / -1;
  flex-direction: column;
  align-items: stretch;
  padding-top: 16px;
  border-top: 1px dashed #e5e7eb;
}

.detail-label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  flex-shrink: 0;
  min-width: 100px;
}

.value-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
  flex: 1;
}

.detail-item.full-width .value-container {
  align-items: flex-start;
  text-align: left;
}

.detail-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
  word-break: break-word;
}

.detail-value.changed-value {
  color: #1890ff;
  font-weight: 700;
}

.detail-value.name-highlight {
  color: #0A146E;
  font-weight: 700;
}

.detail-value.code-highlight {
  font-family: 'Monaco', 'Courier New', monospace;
  background: #f0f2ff;
  color: #0A146E;
  padding: 4px 10px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 13px;
}

.detail-value.address-text {
  font-style: normal;
  color: #4b5563;
  background: #f9fafb;
  padding: 8px 12px;
  border-radius: 6px;
  border-left: 3px solid #0A146E;
  text-align: left;
  line-height: 1.5;
}

.detail-value.remark-text {
  font-style: italic;
  color: #6b7280;
  background: #f9fafb;
  padding: 8px 12px;
  border-radius: 6px;
  border-left: 3px solid #0A146E;
  text-align: left;
  line-height: 1.5;
}

.original-value {
  font-size: 11px;
  color: #8c8c8c;
  text-decoration: line-through;
  line-height: 1.2;
}

.service-tag {
  font-weight: 600;
  border: none;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 13px;
}

/* Changes Summary */
.changes-summary {
  flex-shrink: 0;
}

.changes-card {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 12px;
  border: 2px solid #0ea5e9;
}

.changes-card :deep(.ant-card-head) {
  border-bottom: 1px solid rgba(14, 165, 233, 0.2);
  padding: 16px 20px;
}

.changes-card :deep(.ant-card-body) {
  padding: 20px;
}

.changes-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e0f2fe;
}

.change-icon {
  color: #0ea5e9;
  font-size: 16px;
}

.change-item span {
  font-size: 14px;
  font-weight: 600;
  color: #0369a1;
}

/* Insufficient Balance Alert */
.insufficient-balance-alert {
  margin-top: 8px;
}

.insufficient-balance-alert :deep(.ant-alert) {
  border-radius: 12px;
  border: 2px solid #fecaca;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 16px;
  padding-top: 24px;
  border-top: 2px solid #f0f0f0;
  flex-shrink: 0;
}

.back-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: 2px solid #e8e8e8;
  color: #666;
  padding: 0 24px;
  transition: all 0.3s ease;
  flex: 1;
}

.back-btn:hover {
  border-color: #0A146E;
  color: #0A146E;
  background: #f8f9fd;
}

.submit-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, #00bd29 0%, #00e836 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(0, 189, 41, 0.3);
  transition: all 0.3s ease;
  padding: 0 24px;
  flex: 1;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 189, 41, 0.4);
}

.submit-btn:disabled {
  background: #d9d9d9;
  box-shadow: none;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 1024px) {
  .account-summary-grid,
  .sender-info-grid,
  .beneficiary-info-grid,
  .transaction-info-grid,
  .changes-list {
    grid-template-columns: 1fr 1fr;
  }
  
  .amount-display {
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .transfer-review {
    padding: 12px;
    height: auto;
  }

  .account-summary-grid,
  .sender-info-grid,
  .beneficiary-info-grid,
  .transaction-info-grid,
  .changes-list {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .amount-display {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .exchange-section {
    flex-direction: row;
    justify-content: center;
    gap: 16px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .back-btn, .submit-btn {
    width: 100%;
  }
  
  .detail-label {
    min-width: 80px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 18px;
  }

  .amount-number {
    font-size: 24px;
  }

  .card-header {
    font-size: 15px;
    padding: 12px 16px;
  }
  
  .card-content {
    padding: 16px;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }
  
  .value-container {
    align-items: flex-start;
    text-align: left;
  }
  
  .detail-label {
    min-width: auto;
  }
}
</style>