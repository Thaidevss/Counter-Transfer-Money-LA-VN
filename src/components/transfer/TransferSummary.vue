<template>
  <div class="transfer-review">

    <!-- Header -->
    <div class="header-section">
      <div class="step-indicator">
        <span class="step-number">4</span>
        <span class="step-text">{{ $t('step4.title') }}</span>
      </div>
      <h2 class="page-title">{{ $t(`step4.pageTitle.${mode}`) }}</h2>
      <p class="page-subtitle">{{ $t(`step4.pageSubtitle.${mode}`) }}</p>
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

    <div class="review-container">

      <!-- ══════════════════════════════════════════
           SECTION 1 — TRANSFER SUMMARY HERO CARD
      ══════════════════════════════════════════ -->
      <div class="hero-transfer-card">
        <div class="hero-bg-pattern"></div>

        <!-- Top bar: ref + date -->
        <div class="hero-topbar">
          <div class="hero-ref">
            <span class="ref-label">TRANSFER REVIEW</span>
          </div>
          <div class="hero-date">
            <calendar-outlined />
            <span>{{ todayFormatted }}</span>
          </div>
        </div>

        <!-- Main amounts -->
        <div class="hero-amounts">
          <!-- You Send -->
          <div class="hero-amount-block send-block">
            <div class="hero-amount-label">
              <upload-outlined class="hero-amount-icon" />
              YOU SEND
            </div>
            <div class="hero-amount-value">
              {{ formatAmount(currentData.SENDING_AMOUNT) }}
            </div>
            <div class="hero-amount-ccy">{{ currentData.SENDING_CURRENCY }}</div>
            <div v-if="hasAmountChanges && originalData?.SENDING_AMOUNT" class="hero-was">
              Was: {{ formatAmount(originalData.SENDING_AMOUNT) }} {{ originalData.SENDING_CURRENCY }}
            </div>
          </div>

          <!-- Exchange Arrow -->
          <div class="hero-exchange">
            <div class="exchange-circle">
              <swap-outlined />
            </div>
            <div class="exchange-rate-badge">
              <div class="rate-line">1 VND = {{ currentData.FX_RATE }} {{ currentData.SENDING_CURRENCY }}</div>
              <div v-if="hasRateChanges" class="rate-was">Was: {{ originalData?.FX_RATE }}</div>
            </div>
          </div>

          <!-- Recipient Gets -->
          <div class="hero-amount-block receive-block">
            <div class="hero-amount-label">
              <download-outlined class="hero-amount-icon" />
              RECIPIENT GETS
            </div>
            <div class="hero-amount-value receive-value">
              {{ formatAmount(currentData.PAYOUT_AMOUNT) }}
            </div>
            <div class="hero-amount-ccy receive-ccy">{{ currentData.PAYOUT_CURRENCY }}</div>
            <div v-if="hasAmountChanges && originalData?.PAYOUT_AMOUNT" class="hero-was">
              Was: {{ formatAmount(originalData.PAYOUT_AMOUNT) }} {{ originalData.PAYOUT_CURRENCY }}
            </div>
          </div>
        </div>

        <!-- Charge + Balance row -->
        <div class="hero-footer-row">
          <!-- <div class="hero-footer-item">
            <span class="hfi-label">Service Charge</span>
            <span class="hfi-value">{{ formatAmount(currentData.CHARGE) }} {{ currentData.SENDING_CURRENCY }}</span>
          </div> -->
          <div class="hero-footer-divider"></div>
          <div class="hero-footer-item" v-if="senderAccount">
            <span class="hfi-label">Sender Balance</span>
            <span class="hfi-value">{{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}</span>
          </div>
          <div class="hero-footer-divider" v-if="senderAccount && currentData.SENDING_CURRENCY === senderAccount?.CCY"></div>
          <div class="hero-footer-item" v-if="senderAccount && currentData.SENDING_CURRENCY === senderAccount?.CCY">
            <span class="hfi-label">Remaining After Transfer</span>
            <span class="hfi-value" :class="isInsufficientBalance ? 'hfi-danger' : 'hfi-success'">
              {{ formatCurrency(senderAccount.ACY_AVL_BAL - (currentData.SENDING_AMOUNT + (currentData.CHARGE || 0))) }} {{ senderAccount.CCY }}
            </span>
          </div>
        </div>
      </div>

      <!-- Insufficient Balance Banner -->
      <div v-if="isInsufficientBalance" class="danger-banner">
        <warning-outlined class="danger-icon" />
        <div class="danger-text">
          <strong>Insufficient Balance</strong>
          <span>The sender account does not have enough funds to complete this transfer. Please go back and adjust the amount.</span>
        </div>
      </div>

      <!-- ══════════════════════════════════════════
           SECTION 2 — SENDER ACCOUNT STRIP
      ══════════════════════════════════════════ -->
      <div v-if="senderAccount" class="account-strip">
        <div class="account-strip-header">
          <bank-outlined />
          <span>Sender Account</span>
        </div>
        <div class="account-strip-body">
          <div class="astrip-item">
            <span class="astrip-label">Account No.</span>
            <span class="astrip-value mono">{{ senderAccount.ACC_FCC }}</span>
          </div>
          <div class="astrip-sep"></div>
          <div class="astrip-item">
            <span class="astrip-label">Account Holder</span>
            <span class="astrip-value">{{ step0CustomerInfo?.FULLNAME || '—' }}</span>
          </div>
          <div class="astrip-sep"></div>
          <div class="astrip-item">
            <span class="astrip-label">CIF</span>
            <span class="astrip-value mono">{{ step0CustomerInfo?.CIF_FCC || step0Data.cif || '—' }}</span>
          </div>
          <div class="astrip-sep"></div>
          <div class="astrip-item">
            <span class="astrip-label">Currency</span>
            <span class="astrip-value">{{ senderAccount.CCY }}</span>
          </div>
          <div class="astrip-sep"></div>
          <div class="astrip-item">
            <span class="astrip-label">Available Balance</span>
            <span class="astrip-value bold">{{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}</span>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════
           SECTION 3 — THREE DETAIL CARDS
      ══════════════════════════════════════════ -->
      <div class="details-three-col">

        <!-- Card: Sender Info -->
        <div class="detail-panel" :class="{ 'panel-changed': hasSenderChanges }">
          <div class="panel-header">
            <div class="panel-icon-wrap sender-icon-wrap">
              <user-outlined />
            </div>
            <span class="panel-title">Sender Information</span>
            <a-tag v-if="hasSenderChanges" color="orange" class="panel-change-tag">Updated</a-tag>
          </div>
          <div class="panel-body">

            <div class="prow">
              <span class="prow-label">Full Name</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('SENDER_NAME') }">{{ currentData.SENDER_NAME || '—' }}</span>
                <span v-if="fieldChanged('SENDER_NAME')" class="prow-was">Was: {{ originalData?.SENDER_NAME }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Sender Type</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ currentData.SENDER_TYPE === 'P' ? 'Personal' : 'Enterprise' }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Nationality</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('SENDER_NATIONALITY') }">{{ getNationalityLabel(currentData.SENDER_NATIONALITY) }}</span>
                <span v-if="fieldChanged('SENDER_NATIONALITY')" class="prow-was">Was: {{ getNationalityLabel(originalData?.SENDER_NATIONALITY) }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">ID Type</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('SENDER_IDENTITY_TYPE') }">{{ identityTypeLabel(currentData.SENDER_IDENTITY_TYPE) }}</span>
                <span v-if="fieldChanged('SENDER_IDENTITY_TYPE')" class="prow-was">Was: {{ identityTypeLabel(originalData?.SENDER_IDENTITY_TYPE) }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">ID Number</span>
              <div class="prow-value-wrap">
                <span class="prow-value mono" :class="{ highlight: fieldChanged('SENDER_IDENTITY_NO') }">{{ currentData.SENDER_IDENTITY_NO || '—' }}</span>
                <span v-if="fieldChanged('SENDER_IDENTITY_NO')" class="prow-was">Was: {{ originalData?.SENDER_IDENTITY_NO }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Date of Birth</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('SENDER_DOB') }">{{ formatDate(currentData.SENDER_DOB) }}</span>
                <span v-if="fieldChanged('SENDER_DOB')" class="prow-was">Was: {{ formatDate(originalData?.SENDER_DOB) }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Phone</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('SENDER_NO') }">{{ currentData.SENDER_NO || '—' }}</span>
                <span v-if="fieldChanged('SENDER_NO')" class="prow-was">Was: {{ originalData?.SENDER_NO }}</span>
              </div>
            </div>

            <div class="prow prow-full">
              <span class="prow-label">Address</span>
              <div class="prow-value-wrap">
                <span class="prow-value address-val" :class="{ highlight: fieldChanged('SENDER_ADDRESS') }">{{ currentData.SENDER_ADDRESS || '—' }}</span>
                <span v-if="fieldChanged('SENDER_ADDRESS')" class="prow-was">Was: {{ originalData?.SENDER_ADDRESS }}</span>
              </div>
            </div>

          </div>
        </div>

        <!-- Card: Beneficiary Info -->
        <div class="detail-panel" :class="{ 'panel-changed': hasBeneficiaryChanges }">
          <div class="panel-header">
            <div class="panel-icon-wrap beneficiary-icon-wrap">
              <bank-outlined />
            </div>
            <span class="panel-title">Beneficiary Details</span>
            <a-tag v-if="hasBeneficiaryChanges" color="orange" class="panel-change-tag">Updated</a-tag>
          </div>
          <div class="panel-body">

            <div class="prow">
              <span class="prow-label">Account Name</span>
              <div class="prow-value-wrap">
                <span class="prow-value name-val" :class="{ highlight: fieldChanged('ACCOUNT_NAME') }">{{ currentData.ACCOUNT_NAME || '—' }}</span>
                <span v-if="fieldChanged('ACCOUNT_NAME')" class="prow-was">Was: {{ originalData?.ACCOUNT_NAME }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Account Number</span>
              <div class="prow-value-wrap">
                <span class="prow-value mono chip" :class="{ highlight: fieldChanged('ACCOUNT_NO') }">{{ currentData.ACCOUNT_NO || '—' }}</span>
                <span v-if="fieldChanged('ACCOUNT_NO')" class="prow-was">Was: {{ originalData?.ACCOUNT_NO }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Bank</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('BANK_CODE') }">{{ bankName }}</span>
                <span v-if="fieldChanged('BANK_CODE')" class="prow-was">Was: {{ originalBankName }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Bank Code</span>
              <div class="prow-value-wrap">
                <span class="prow-value mono chip">{{ currentData.BANK_CODE || '—' }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Payout Currency</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ currentData.PAYOUT_CURRENCY || '—' }}</span>
              </div>
            </div>

            <!-- Beneficiary additional fields from step3 -->
            <div class="prow" v-if="currentData.BENEFICIARY_ADDRESS">
              <span class="prow-label">Address</span>
              <div class="prow-value-wrap">
                <span class="prow-value address-val">{{ currentData.BENEFICIARY_ADDRESS }}</span>
              </div>
            </div>

            <div class="prow" v-if="currentData.BENEFICIARY_CONTACT_NUMBER">
              <span class="prow-label">Contact No.</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ currentData.BENEFICIARY_CONTACT_NUMBER }}</span>
              </div>
            </div>

            <div class="prow" v-if="currentData.BENEFICIARY_IDENTITY_TYPE">
              <span class="prow-label">ID Type</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ currentData.BENEFICIARY_IDENTITY_TYPE }}</span>
              </div>
            </div>

            <div class="prow" v-if="currentData.BENEFICIARY_IDENTITY_NO">
              <span class="prow-label">ID Number</span>
              <div class="prow-value-wrap">
                <span class="prow-value mono chip">{{ currentData.BENEFICIARY_IDENTITY_NO }}</span>
              </div>
            </div>

          </div>
        </div>

        <!-- Card: Transaction Info -->
        <div class="detail-panel" :class="{ 'panel-changed': hasTransactionChanges }">
          <div class="panel-header">
            <div class="panel-icon-wrap transaction-icon-wrap">
              <file-text-outlined />
            </div>
            <span class="panel-title">Transaction Details</span>
            <a-tag v-if="hasTransactionChanges" color="orange" class="panel-change-tag">Updated</a-tag>
          </div>
          <div class="panel-body">

            <div class="prow">
              <span class="prow-label">Sending Currency</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ currentData.SENDING_CURRENCY }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Exchange Rate</span>
              <div class="prow-value-wrap">
                <span class="prow-value mono rate-val">{{ currentData.FX_RATE }}</span>
                <span v-if="hasRateChanges" class="prow-was">Was: {{ originalData?.FX_RATE }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Rate Direction</span>
              <div class="prow-value-wrap">
                <span class="prow-value small-text">1 VND = {{ currentData.FX_RATE }} {{ currentData.SENDING_CURRENCY }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Service Type</span>
              <div class="prow-value-wrap">
                <a-tag :color="getServiceTypeColor(currentData.SERVICE)" class="service-tag-sm">
                  {{ serviceTypeLabel(currentData.SERVICE) }}
                </a-tag>
                <span v-if="fieldChanged('SERVICE')" class="prow-was">Was: {{ serviceTypeLabel(originalData?.SERVICE) }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Purpose</span>
              <div class="prow-value-wrap">
                <span class="prow-value" :class="{ highlight: fieldChanged('PURPOSE') }">{{ currentData.PURPOSE || '—' }}</span>
                <span v-if="fieldChanged('PURPOSE')" class="prow-was">Was: {{ originalData?.PURPOSE }}</span>
              </div>
            </div>

            <div class="prow">
              <span class="prow-label">Service Charge</span>
              <div class="prow-value-wrap">
                <span class="prow-value">{{ formatAmount(currentData.CHARGE) }} {{ currentData.SENDING_CURRENCY }}</span>
              </div>
            </div>

            <div class="prow prow-full" v-if="currentData.REMARK">
              <span class="prow-label">Remarks</span>
              <div class="prow-value-wrap">
                <span class="prow-value remark-val" :class="{ highlight: fieldChanged('REMARK') }">{{ currentData.REMARK }}</span>
                <span v-if="fieldChanged('REMARK')" class="prow-was">Was: {{ originalData?.REMARK }}</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════
           SECTION 4 — CHANGES SUMMARY (edit mode)
      ══════════════════════════════════════════ -->
      <div v-if="mode === 'edit' && hasAnyChanges" class="changes-banner">
        <div class="changes-banner-title">
          <info-circle-outlined />
          Summary of Changes
        </div>
        <div class="changes-pills">
          <span v-if="hasSenderChanges" class="change-pill">✏️ Sender Info</span>
          <span v-if="hasBeneficiaryChanges" class="change-pill">🏦 Beneficiary</span>
          <span v-if="hasAmountChanges" class="change-pill">💰 Amount</span>
          <span v-if="hasTransactionChanges" class="change-pill">📋 Transaction</span>
        </div>
      </div>

      <!-- ══════════════════════════════════════════
           ACTION BUTTONS
      ══════════════════════════════════════════ -->
      <div class="action-buttons">
        <a-button size="large" @click="$emit('back')" class="back-btn">
          <arrow-left-outlined />
          {{ $t('step4.buttons.back', { type: mode === 'edit' ? 'Edit' : 'Transfer Details' }) }}
        </a-button>
        <a-button
          type="primary"
          size="large"
          @click="handleConfirm"
          :loading="loading"
          class="confirm-btn"
          :disabled="isInsufficientBalance"
        >
          <check-outlined />
          {{ mode === 'edit' ? $t('step4.buttons.confirm.edit') : $t('step4.buttons.confirm.create') }}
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
  CheckCircleOutlined,
  WarningOutlined,
  CalendarOutlined,
  UploadOutlined,
  DownloadOutlined,
} from '@ant-design/icons-vue'
import { useTransferStore } from '../../stores/transfer'
import { useBankStore } from '../../stores/bank'

const props = defineProps({
  originalData: { type: Object, default: () => ({}) },
  updatedData:  { type: Object, default: () => ({}) },
  mode:         { type: String, default: 'create' },
})

const emit = defineEmits(['confirm', 'back'])

const transferStore = useTransferStore()
const bankStore     = useBankStore()

// ─── Store ───────────────────────────────────────────────────────────────────
const step0Data        = computed(() => transferStore.step0)
const senderAccount    = computed(() => step0Data.value.selectedAccount)
const step0CustomerInfo = computed(() => step0Data.value.customerInfo)
const loading          = ref(false)

// Today formatted
const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
})

// ─── Current data ─────────────────────────────────────────────────────────────
const currentData = computed(() => {
  if (props.mode === 'edit') {
    return { ...props.originalData, ...props.updatedData }
  }
  return {
    SENDER_CIF:              step0Data.value.cif,
    SENDER_ACCOUNT:          senderAccount.value,
    CUSTOMER_INFO:           step0CustomerInfo.value,
    SENDER_ACCOUNT_NO:       senderAccount.value?.ACC_FCC,
    SENDER_ACCOUNT_NAME:     step0CustomerInfo.value?.FULLNAME,
    SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY,
    SENDER_ACCOUNT_BALANCE:  senderAccount.value?.ACY_AVL_BAL,
    ...transferStore.step1,
    ...transferStore.step2,
    ...transferStore.step3,
  }
})

// ─── Insufficient balance ─────────────────────────────────────────────────────
const isInsufficientBalance = computed(() => {
  if (!senderAccount.value || !currentData.value.SENDING_AMOUNT) return false
  if (currentData.value.SENDING_CURRENCY !== senderAccount.value.CCY) return false
  const balance = senderAccount.value.ACY_AVL_BAL || 0
  const total   = (currentData.value.SENDING_AMOUNT || 0) + (currentData.value.CHARGE || 0)
  return total > balance
})

// ─── Bank names ───────────────────────────────────────────────────────────────
const bankName = computed(() => {
  const bank = bankStore.banks.find(b => b.code === currentData.value.BANK_CODE)
  return bank?.name || currentData.value.BANK_CODE || '—'
})
const originalBankName = computed(() => {
  if (props.mode !== 'edit') return ''
  const bank = bankStore.banks.find(b => b.code === props.originalData?.BANK_CODE)
  return bank?.name || props.originalData?.BANK_CODE || ''
})

// ─── Change detection helpers ─────────────────────────────────────────────────
const fieldChanged = (field) => {
  if (props.mode !== 'edit') return false
  return props.originalData?.[field] !== currentData.value[field]
}

const hasSenderChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return ['SENDER_NAME','SENDER_IDENTITY_NO','SENDER_NO','SENDER_NATIONALITY',
          'SENDER_DOB','SENDER_ADDRESS','SENDER_IDENTITY_TYPE','SENDER_TYPE']
    .some(f => fieldChanged(f))
})
const hasBeneficiaryChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return ['ACCOUNT_NAME','ACCOUNT_NO','BANK_CODE','ACCOUNT_CURRENCY',
          'BENEFICIARY_ADDRESS','BENEFICIARY_CONTACT_NUMBER','BENEFICIARY_IDENTITY_NO','BENEFICIARY_IDENTITY_TYPE']
    .some(f => fieldChanged(f))
})
const hasAmountChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return ['SENDING_AMOUNT','PAYOUT_AMOUNT','SENDING_CURRENCY','PAYOUT_CURRENCY'].some(f => fieldChanged(f))
})
const hasRateChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return fieldChanged('FX_RATE')
})
const hasTransactionChanges = computed(() => {
  if (props.mode !== 'edit') return false
  return ['PURPOSE','SERVICE','REMARK','FX_RATE'].some(f => fieldChanged(f))
})
const hasAnyChanges = computed(() =>
  hasSenderChanges.value || hasBeneficiaryChanges.value ||
  hasAmountChanges.value  || hasTransactionChanges.value
)

// ─── Label helpers ────────────────────────────────────────────────────────────
const identityTypeLabel = (t) => ({ ID:'National ID', PP:'Passport', DL:'Driver License', CIF:'CIF' }[t] || t || '—')
const getNationalityLabel = (c) => ({ VN:'Vietnamese', TH:'Thai', LA:'Lao', CN:'Chinese', OTHER:'Other' }[c] || c || '—')

const SERVICE_LABELS = {
  '1':'Cash Pick-up','2':'Bank Deposit (BIDV)','3':'Bank Deposit (Other)',
  '4':'Mobile Wallet','5':'Home Delivery','6':'Send Money','7':'Family Support',
  '8':'Tuition Fee','9':'Medical Treatment','10':'Gift','11':'Donation',
  '12':'Business Payment','13':'Travel','14':'Saving','15':'Loan Repayment',
  '16':'Emergency','17':'Salary','18':'Wedding','19':'Investment',
  '20':'Insurance','21':'Good','22':'Food','23':'Others',
}
const serviceTypeLabel = (t) => SERVICE_LABELS[t] || t || '—'

const getServiceTypeColor = (t) => ({
  '1':'blue','2':'green','3':'cyan','4':'purple','5':'orange',
  '6':'red','7':'gold','8':'geekblue','9':'volcano','10':'lime',
}[t] || 'default')

// ─── Format helpers ───────────────────────────────────────────────────────────
const formatAmount = (n) => {
  if (!n && n !== 0) return '0.00'
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
}
const formatCurrency = (n) => formatAmount(n)

const formatDate = (d) => {
  if (!d) return '—'
  try {
    if (typeof d === 'string' && d.includes('-')) {
      return new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })
    }
    if (typeof d === 'string' && d.includes('/')) {
      const [dd, mm, yyyy] = d.split('/')
      return new Date(yyyy, mm - 1, dd).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })
    }
    // dayjs object
    if (d?.format) return d.format('DD MMMM YYYY')
    return String(d)
  } catch { return String(d) }
}

// ─── Submit ───────────────────────────────────────────────────────────────────
const handleConfirm = () => {
  if (isInsufficientBalance.value) return
  emit('confirm')
}
</script>

<style scoped>
/* ── Root ───────────────────────────────────────────────── */
.transfer-review {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
  font-family: 'DM Sans', 'Segoe UI', sans-serif;
}

/* ── Header ─────────────────────────────────────────────── */
.header-section { text-align: center; margin-bottom: 20px; }
.step-indicator {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 18px;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border-radius: 20px; margin-bottom: 12px;
  box-shadow: 0 3px 10px rgba(10,20,110,0.3);
}
.step-number {
  width: 24px; height: 24px; background: white; color: #0a146e;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-weight: 800; font-size: 12px;
}
.step-text { color: white; font-weight: 600; font-size: 12px; letter-spacing: 0.5px; }
.page-title { font-size: 22px; font-weight: 800; color: #0a146e; margin: 0 0 4px; }
.page-subtitle { font-size: 14px; color: #6b7280; margin: 0; }

.edit-alert { margin-bottom: 16px; border-radius: 10px; }

/* ── Review container ───────────────────────────────────── */
.review-container { display: flex; flex-direction: column; gap: 16px; }

/* ══════════════════════════════════════════════════════════
   HERO TRANSFER CARD
══════════════════════════════════════════════════════════ */
.hero-transfer-card {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0a146e 0%, #1535c9 60%, #0d3b8e 100%);
  border-radius: 20px;
  padding: 24px 28px;
  color: white;
  box-shadow: 0 8px 32px rgba(10,20,110,0.35);
}

.hero-bg-pattern {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    radial-gradient(circle at 80% 20%, rgba(255,255,255,0.06) 0%, transparent 50%),
    radial-gradient(circle at 10% 80%, rgba(255,255,255,0.04) 0%, transparent 40%);
}

.hero-topbar {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 20px;
}
.hero-ref { }
.ref-label {
  font-size: 10px; font-weight: 700; letter-spacing: 2px;
  color: rgba(255,255,255,0.5); text-transform: uppercase;
}
.hero-date {
  display: flex; align-items: center; gap: 6px;
  font-size: 13px; color: rgba(255,255,255,0.7); font-weight: 500;
}

/* Amounts row */
.hero-amounts {
  display: grid; grid-template-columns: 1fr auto 1fr;
  align-items: center; gap: 16px; margin-bottom: 24px;
}

.hero-amount-block { text-align: center; }
.hero-amount-label {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 10px; font-weight: 700; letter-spacing: 1.5px;
  color: rgba(255,255,255,0.55); text-transform: uppercase; margin-bottom: 8px;
}
.hero-amount-icon { font-size: 13px; }
.hero-amount-value {
  font-size: 36px; font-weight: 800; line-height: 1; letter-spacing: -1px;
  color: white;
}
.receive-value { color: #4ade80; }
.hero-amount-ccy {
  font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.6);
  margin-top: 4px; letter-spacing: 1px;
}
.receive-ccy { color: rgba(74,222,128,0.8); }
.hero-was {
  font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 6px;
  text-decoration: line-through;
}

/* Exchange middle */
.hero-exchange {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
}
.exchange-circle {
  width: 44px; height: 44px;
  background: rgba(255,255,255,0.15);
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 20px; color: white;
  border: 2px solid rgba(255,255,255,0.2);
}
.exchange-rate-badge {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 8px; padding: 5px 10px; text-align: center;
}
.rate-line { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85); white-space: nowrap; }
.rate-was { font-size: 10px; color: rgba(255,255,255,0.4); text-decoration: line-through; }

/* Footer row */
.hero-footer-row {
  display: flex; align-items: center; gap: 0;
  background: rgba(0,0,0,0.2); border-radius: 12px;
  padding: 12px 20px;
  border: 1px solid rgba(255,255,255,0.1);
}
.hero-footer-item {
  flex: 1; display: flex; flex-direction: column; gap: 3px; text-align: center;
}
.hfi-label { font-size: 10px; color: rgba(255,255,255,0.5); font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; }
.hfi-value { font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.9); }
.hfi-success { color: #4ade80 !important; }
.hfi-danger  { color: #f87171 !important; }
.hero-footer-divider {
  width: 1px; height: 36px; background: rgba(255,255,255,0.15); margin: 0 12px;
}

/* ── Danger banner ──────────────────────────────────────── */
.danger-banner {
  display: flex; align-items: flex-start; gap: 12px;
  background: #fef2f2; border: 2px solid #fecaca;
  border-radius: 12px; padding: 14px 18px;
}
.danger-icon { font-size: 20px; color: #dc2626; flex-shrink: 0; margin-top: 2px; }
.danger-text { display: flex; flex-direction: column; gap: 2px; }
.danger-text strong { font-size: 14px; color: #991b1b; font-weight: 700; }
.danger-text span { font-size: 13px; color: #b91c1c; }

/* ══════════════════════════════════════════════════════════
   ACCOUNT STRIP
══════════════════════════════════════════════════════════ */
.account-strip {
  background: white; border-radius: 14px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  overflow: hidden;
}
.account-strip-header {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(90deg, #f8f9fd 0%, #eef1fb 100%);
  border-bottom: 1px solid #e5e7eb;
  font-size: 13px; font-weight: 700; color: #0a146e;
}
.account-strip-body {
  display: flex; align-items: center;
  padding: 14px 20px; gap: 0;
  flex-wrap: wrap;
}
.astrip-item {
  flex: 1; min-width: 120px;
  display: flex; flex-direction: column; gap: 3px;
  padding: 4px 12px;
}
.astrip-sep { width: 1px; height: 32px; background: #e5e7eb; flex-shrink: 0; }
.astrip-label { font-size: 10px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
.astrip-value { font-size: 13px; font-weight: 600; color: #1f2937; }
.astrip-value.mono { font-family: 'Monaco', 'Courier New', monospace; color: #0a146e; }
.astrip-value.bold { font-weight: 800; color: #0a146e; }

/* ══════════════════════════════════════════════════════════
   THREE-COL DETAIL PANELS
══════════════════════════════════════════════════════════ */
.details-three-col {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 16px; align-items: start;
}

.detail-panel {
  background: white; border-radius: 16px;
  border: 1.5px solid #e5e7eb;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.detail-panel:hover { box-shadow: 0 4px 20px rgba(10,20,110,0.1); }
.detail-panel.panel-changed { border-color: #fbbf24; }

.panel-header {
  display: flex; align-items: center; gap: 10px;
  padding: 14px 18px;
  background: linear-gradient(90deg, #f8f9fd 0%, #eef1fb 100%);
  border-bottom: 1px solid #e5e7eb;
}
.panel-icon-wrap {
  width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; flex-shrink: 0;
}
.sender-icon-wrap      { background: #eff6ff; color: #1d4ed8; }
.beneficiary-icon-wrap { background: #f0fdf4; color: #15803d; }
.transaction-icon-wrap { background: #fdf4ff; color: #7c3aed; }

.panel-title { font-size: 14px; font-weight: 700; color: #0a146e; flex: 1; }
.panel-change-tag { font-size: 10px; font-weight: 700; border-radius: 8px; }

.panel-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 0; }

/* Row within panel */
.prow {
  display: flex; justify-content: space-between; align-items: flex-start;
  gap: 8px; padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
}
.prow:last-child { border-bottom: none; }
.prow-full { flex-direction: column; gap: 6px; }

.prow-label {
  font-size: 11px; font-weight: 700; color: #9ca3af;
  text-transform: uppercase; letter-spacing: 0.4px;
  flex-shrink: 0; min-width: 80px; padding-top: 1px;
}
.prow-value-wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex: 1; text-align: right; }
.prow-full .prow-value-wrap { align-items: flex-start; text-align: left; }

.prow-value {
  font-size: 13px; font-weight: 600; color: #111827;
  word-break: break-word; line-height: 1.4;
}
.prow-value.highlight { color: #1d4ed8; font-weight: 700; }
.prow-value.mono { font-family: 'Monaco', 'Courier New', monospace; font-size: 12px; }
.prow-value.name-val { color: #0a146e; font-weight: 700; }
.prow-value.chip {
  background: #eff6ff; color: #1d4ed8; padding: 2px 8px;
  border-radius: 6px; font-size: 12px;
}
.prow-value.address-val {
  font-size: 12px; color: #4b5563; line-height: 1.5;
  background: #f9fafb; padding: 6px 10px; border-radius: 6px;
  border-left: 3px solid #0a146e;
  text-align: left;
}
.prow-value.remark-val {
  font-size: 12px; color: #6b7280; font-style: italic;
  background: #f9fafb; padding: 6px 10px; border-radius: 6px;
  border-left: 3px solid #7c3aed;
  text-align: left;
}
.prow-value.rate-val { color: #0a146e; font-size: 14px; font-weight: 800; }
.prow-value.small-text { font-size: 11px; color: #6b7280; }

.prow-was { font-size: 10px; color: #9ca3af; text-decoration: line-through; }

.service-tag-sm { font-size: 11px; font-weight: 600; border-radius: 6px; padding: 1px 8px; }

/* ── Changes banner ─────────────────────────────────────── */
.changes-banner {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border: 2px solid #93c5fd; border-radius: 12px;
  padding: 14px 20px;
}
.changes-banner-title {
  display: flex; align-items: center; gap: 8px;
  font-size: 14px; font-weight: 700; color: #1d4ed8; margin-bottom: 10px;
}
.changes-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.change-pill {
  background: white; border: 1px solid #bfdbfe;
  color: #1d4ed8; font-size: 12px; font-weight: 600;
  padding: 4px 12px; border-radius: 20px;
}

/* ── Action buttons ─────────────────────────────────────── */
.action-buttons {
  display: flex; gap: 12px;
  padding-top: 16px; border-top: 2px solid #f0f0f0;
}
.back-btn {
  flex: 1; height: 48px; border-radius: 12px;
  font-size: 14px; font-weight: 600;
  border: 2px solid #e5e7eb; color: #6b7280;
  transition: all 0.2s;
}
.back-btn:hover { border-color: #0a146e; color: #0a146e; background: #f8f9fd; }
.confirm-btn {
  flex: 2; height: 48px; border-radius: 12px;
  font-size: 15px; font-weight: 800;
  background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%);
  border: none;
  box-shadow: 0 4px 14px rgba(22,163,74,0.35);
  transition: all 0.2s;
  letter-spacing: 0.3px;
}
.confirm-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(22,163,74,0.45);
}
.confirm-btn:disabled { background: #d1d5db; box-shadow: none; cursor: not-allowed; }

/* ── Responsive ─────────────────────────────────────────── */
@media (max-width: 1024px) {
  .details-three-col { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 768px) {
  .hero-amounts { grid-template-columns: 1fr; gap: 12px; }
  .exchange-circle { transform: rotate(90deg); }
  .hero-footer-row { flex-direction: column; gap: 10px; align-items: flex-start; }
  .hero-footer-divider { width: 100%; height: 1px; margin: 0; }
  .details-three-col { grid-template-columns: 1fr; }
  .account-strip-body { flex-direction: column; gap: 8px; }
  .astrip-sep { display: none; }
  .action-buttons { flex-direction: column; }
  .back-btn, .confirm-btn { flex: unset; width: 100%; }
}
@media (max-width: 480px) {
  .hero-amount-value { font-size: 28px; }
  .page-title { font-size: 18px; }
}
</style>