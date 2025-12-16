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
                {{ $t('step4.amountSummary.exchangeRate', { 
                  currency: currentData.SENDING_CURRENCY, 
                  rate: currentData.FX_RATE 
                }) }}
              </div>
              <div v-if="hasRateChanges && originalData?.FX_RATE" class="original-rate">
                {{ $t('step4.amountSummary.was') }}: 1 {{ originalData.SENDING_CURRENCY }} = {{ originalData.FX_RATE }} VND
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
              <span class="amount-currency">VND</span>
            </div>
            <div v-if="hasAmountChanges && originalData?.PAYOUT_AMOUNT" class="original-amount">
              {{ $t('step4.amountSummary.was') }}: {{ formatAmount(originalData.PAYOUT_AMOUNT) }} VND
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
        </div>
      </div>

      <!-- Compact Details Grid -->
      <div class="details-grid">
        
        <!-- Sender & Beneficiary Side by Side -->
        <div class="side-by-side">
          <!-- Sender Details -->
          <a-card class="detail-card compact" :bordered="false">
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
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.name') }}</span>
                <div class="value-container">
                  <span class="detail-value small" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_NAME }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NAME !== currentData.SENDER_NAME" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_NAME }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.id') }}</span>
                <div class="value-container">
                  <span class="detail-value small" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_IDENTITY_NO }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_IDENTITY_NO !== currentData.SENDER_IDENTITY_NO" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_IDENTITY_NO }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.phone') }}</span>
                <div class="value-container">
                  <span class="detail-value small" :class="{ 'changed-value': hasSenderChanges }">
                    {{ currentData.SENDER_NO || $t('common.labels.n_a') }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NO !== currentData.SENDER_NO" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.SENDER_NO || $t('common.labels.n_a') }}
                  </div>
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.nationality') }}</span>
                <div class="value-container">
                  <span class="detail-value small" :class="{ 'changed-value': hasSenderChanges }">
                    {{ getNationalityLabel(currentData.SENDER_NATIONALITY) }}
                  </span>
                  <div v-if="hasSenderChanges && originalData?.SENDER_NATIONALITY !== currentData.SENDER_NATIONALITY" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ getNationalityLabel(originalData.SENDER_NATIONALITY) }}
                  </div>
                </div>
              </div>
            </div>
          </a-card>

          <!-- Beneficiary Details -->
          <a-card class="detail-card compact" :bordered="false">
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
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.accountName') }}</span>
                <div class="value-container">
                  <span class="detail-value small name-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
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
                  <span class="detail-value small code-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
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
                  <span class="detail-value small" :class="{ 'changed-value': hasBeneficiaryChanges }">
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
                  <span class="detail-value small code-highlight" :class="{ 'changed-value': hasBeneficiaryChanges }">
                    {{ currentData.BANK_CODE }}
                  </span>
                  <div v-if="hasBeneficiaryChanges && originalData?.BANK_CODE !== currentData.BANK_CODE" 
                       class="original-value">
                    {{ $t('step4.status.was') }}: {{ originalData.BANK_CODE }}
                  </div>
                </div>
              </div>
            </div>
          </a-card>
        </div>

        <!-- Transaction Details - Compact -->
        <a-card class="detail-card compact full-width" :bordered="false">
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
            <div class="transaction-grid">
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.serviceType') }}</span>
                <div class="value-container">
                  <a-tag :color="currentData.SERVICE === '2' ? 'green' : 'blue'" class="service-tag">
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
                  <span class="detail-value small" :class="{ 'changed-value': hasTransactionChanges }">
                    {{ purposeLabel(currentData.PURPOSE) }}
                  </span>
                  <div v-if="hasTransactionChanges && originalData?.PURPOSE !== currentData.PURPOSE" 
                      class="original-value">
                    {{ $t('step4.status.was') }}: {{ purposeLabel(originalData.PURPOSE) }}
                  </div>
                </div>
              </div>
              
              <div class="detail-item">
                <span class="detail-label">{{ $t('step4.labels.currency') }}</span>
                <div class="value-container">
                  <span class="detail-value small">{{ currentData.ACCOUNT_CURRENCY || 'VND' }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-item full-width" v-if="currentData.REMARK || originalData?.REMARK">
              <span class="detail-label">{{ $t('step4.labels.remarks') }}</span>
              <div class="value-container">
                <span class="detail-value small remark-text" :class="{ 'changed-value': hasTransactionChanges }">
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
import { computed } from 'vue'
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

// รวมข้อมูลสำหรับแสดงผล
const currentData = computed(() => {
  if (props.mode === 'edit') {
    return {
      ...props.originalData,
      ...props.updatedData
    }
  } else {
    return {
      ...transferStore.step1,
      ...transferStore.step2,
      ...transferStore.step3
    }
  }
})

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
  const fields = ['SENDER_NAME', 'SENDER_IDENTITY_NO', 'SENDER_NO', 'SENDER_NATIONALITY']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasBeneficiaryChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['ACCOUNT_NAME', 'ACCOUNT_NO', 'BANK_CODE']
  return fields.some(field => props.originalData?.[field] !== currentData.value[field])
})

const hasAmountChanges = computed(() => {
  if (props.mode !== 'edit') return false
  const fields = ['SENDING_AMOUNT', 'PAYOUT_AMOUNT', 'SENDING_CURRENCY']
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
    'DL': 'Driver License'
  }
  return types[type] || type
}

function getNationalityLabel(code) {
  const nationalities = {
    'VN': 'Vietnamese',
    'TH': 'Thai',
    'LA': 'Lao',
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

function purposeLabel(code) {
  const purposes = {
    '12335': 'Family Support',
    '12336': 'Education',
    '12337': 'Business',
    '12338': 'Other'
  }
  return purposes[code] || code
}

function formatAmount(amount) {
  if (!amount) return '0.00'
  return parseFloat(amount).toLocaleString('en-US', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function handleConfirm() {
  console.log("===== FINAL REVIEW DATA =====")
  console.log(JSON.stringify(currentData.value, null, 2))
  console.log("=============================")
  
  emit('confirm')
}
</script>

<style scoped>
.transfer-review {
  max-width: 1000px;
  margin: 0 auto;
  height: auto;
  min-height: 80vh;
  padding: 12px;
  display: flex;
  flex-direction: column;
}

/* Edit Alert */
.edit-alert {
  margin-bottom: 16px;
  border-radius: 12px;
  border: 1px solid #faad14;
  background: #fffbe6;
}

/* Header Section - Compact */
.header-section {
  margin-bottom: 16px;
  text-align: center;
  flex-shrink: 0;
}

.step-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.3);
}

.step-number {
  width: 20px;
  height: 20px;
  background: white;
  color: #0A146E;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 11px;
}

.step-text {
  color: white;
  font-weight: 600;
  font-size: 11px;
  letter-spacing: 0.2px;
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
  font-size: 13px;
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
  gap: 16px;
  min-height: 0;
}

/* Amount Summary Card - Compact */
.amount-summary-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  padding: 16px;
  flex-shrink: 0;
}

.amount-display {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 16px;
  align-items: center;
  margin-bottom: 12px;
}

.amount-item {
  text-align: center;
  padding: 12px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border: 2px solid rgba(10, 20, 110, 0.1);
  min-height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
}

.amount-item.receive-amount {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: rgba(0, 189, 41, 0.2);
}

.amount-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 8px;
}

.amount-icon {
  font-size: 16px;
  color: #0A146E;
}

.amount-item.receive-amount .amount-icon {
  color: #00bd29;
}

.amount-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.change-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
}

.amount-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
}

.amount-number {
  font-size: 20px;
  font-weight: 700;
  color: #0A146E;
  line-height: 1;
}

.amount-item.receive-amount .amount-number {
  color: #00bd29;
}

.amount-currency {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
}

.original-amount,
.original-rate {
  font-size: 10px;
  color: #8c8c8c;
  margin-top: 4px;
  text-decoration: line-through;
}

.exchange-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px;
}

.exchange-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
}

.exchange-info {
  text-align: center;
}

.exchange-rate {
  font-size: 12px;
  font-weight: 700;
  color: #0A146E;
}

.amount-footer {
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
  text-align: center;
}

.service-charge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.charge-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.charge-value {
  font-size: 12px;
  font-weight: 600;
  color: #0A146E;
}

.original-charge {
  font-size: 10px;
  color: #8c8c8c;
  text-decoration: line-through;
}

/* Details Grid - Compact */
.details-grid {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}

.side-by-side {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-card.compact {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
  min-height: 0;
}

.detail-card.compact.full-width {
  grid-column: 1 / -1;
}

.detail-card :deep(.ant-card-body) {
  padding: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.header-icon {
  font-size: 14px;
  color: #0A146E;
}

.card-content {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.detail-item.full-width {
  flex-direction: column;
  align-items: stretch;
}

.detail-label {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.2px;
  flex-shrink: 0;
  min-width: 60px;
}

.value-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  text-align: right;
}

.detail-value.small {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.3;
  word-break: break-word;
}

.detail-value.small.changed-value {
  color: #1890ff;
  font-weight: 700;
}

.detail-value.small.name-highlight {
  color: #0A146E;
  font-weight: 700;
}

.detail-value.small.code-highlight {
  font-family: 'Monaco', 'Courier New', monospace;
  background: #f0f2ff;
  color: #0A146E;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 14px;
}

.detail-value.small.remark-text {
  font-style: italic;
  color: #6b7280;
  background: #f9fafb;
  padding: 6px 8px;
  border-radius: 6px;
  border-left: 2px solid #0A146E;
  text-align: left;
  font-size: 14px;
}

.original-value {
  font-size: 10px;
  color: #8c8c8c;
  text-decoration: line-through;
  line-height: 1.2;
}

.detail-row.compact {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
}

.detail-row.compact .detail-item {
  flex: 1;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}

.detail-row.compact .detail-label {
  min-width: auto;
}

.detail-row.compact .detail-value {
  text-align: left;
}

.service-tag {
  font-weight: 600;
  border: none;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 14px;
}

/* Changes Summary */
.changes-summary {
  flex-shrink: 0;
}

.changes-card {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 12px;
  border: 1px solid #0ea5e9;
}

.changes-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.change-icon {
  color: #0ea5e9;
  font-size: 14px;
}

.change-item span {
  font-size: 13px;
  font-weight: 600;
  color: #0369a1;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.back-btn {
  height: 42px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  border: 2px solid #e8e8e8;
  color: #666;
  padding: 0 20px;
  transition: all 0.3s ease;
  flex: 1;
}

.back-btn:hover {
  border-color: #0A146E;
  color: #0A146E;
  background: #f8f9fd;
}

.submit-btn {
  height: 42px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  background: linear-gradient(135deg, #00bd29 0%, #00e836 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(0, 189, 41, 0.3);
  transition: all 0.3s ease;
  padding: 0 20px;
  flex: 1;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 189, 41, 0.4);
}

/* Responsive */
@media (max-width: 768px) {
  .transfer-review {
    padding: 8px;
    height: 85vh;
  }

  .side-by-side {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .amount-display {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .exchange-section {
    flex-direction: row;
    justify-content: center;
    gap: 12px;
  }

  .detail-row.compact {
    flex-direction: column;
    gap: 8px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .back-btn, .submit-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 18px;
  }

  .amount-number {
    font-size: 18px;
  }

  .card-header {
    padding: 10px 12px;
    font-size: 13px;
  }

  .card-content {
    padding: 10px 12px;
  }
}

.transaction-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 12px;
}

/* แก้ไข detail-item ให้แสดงแนวตั้ง */
.transaction-grid .detail-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.transaction-grid .detail-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  min-width: auto;
}

.transaction-grid .value-container {
  width: 100%;
  align-items: flex-start;
  text-align: left;
}

.transaction-grid .detail-value.small {
  text-align: left;
  width: 100%;
}

/* แก้ไข service-tag ให้เต็มความกว้าง */
.transaction-grid .service-tag {
  display: inline-block;
  font-weight: 600;
  border: none;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
  min-width: 80px;
}

/* Remarks section */
.detail-item.full-width {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
}

.detail-item.full-width .detail-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.detail-item.full-width .value-container {
  width: 100%;
  align-items: flex-start;
}

.detail-value.small.remark-text {
  font-style: italic;
  color: #4b5563;
  background: #f9fafb;
  padding: 8px 12px;
  border-radius: 6px;
  border-left: 3px solid #0A146E;
  text-align: left;
  font-size: 13px;
  width: 100%;
  line-height: 1.5;
}

/* ลบ CSS ของ detail-row.compact เดิม */
.detail-row.compact {
  display: none; /* ไม่ใช้แล้ว */
}

/* Responsive */
@media (max-width: 768px) {
  .transaction-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .transaction-grid .service-tag {
    min-width: auto;
    display: inline-block;
  }
}

@media (max-width: 480px) {
  .transaction-grid {
    gap: 10px;
  }
  
  .transaction-grid .detail-label {
    font-size: 10px;
  }
  
  .transaction-grid .detail-value.small {
    font-size: 13px;
  }
}
</style>