<template>
  <a-card class="transaction-card" :class="statusClass">
    <template #title>
      <div class="card-header">
        <a-tag :color="getStatusColor(transaction.REQ_STATUS)" class="status-tag">
          {{ getStatusText(transaction.REQ_STATUS) }}
        </a-tag>
        <span class="transfer-id">{{ transaction.id || transaction.referenceNo }}</span>
      </div>
    </template>

    <div class="card-content">
      <!-- Amount Section -->
      <div class="amount-section">
        <div class="sending-amount">
          {{ formatAmount(transaction.SENDING_AMOUNT) }} {{ transaction.SENDING_CURRENCY }}
        </div>
        <div class="payout-amount">
          ≈ {{ formatAmount(transaction.PAYOUT_AMOUNT) }} VND
        </div>
        <div class="exchange-rate" v-if="transaction.FX_RATE">
          Rate: {{ transaction.FX_RATE }}
        </div>
      </div>

      <!-- Parties Section -->
      <div class="parties-section">
        <div class="party-info sender">
          <div class="party-label">From</div>
          <div class="party-name">{{ transaction.SENDER_NAME }}</div>
          <div class="party-details">
            {{ transaction.SENDER_IDENTITY_NO }}
          </div>
        </div>

        <div class="party-arrow">
          <arrow-right-outlined />
        </div>

        <div class="party-info beneficiary">
          <div class="party-label">To</div>
          <div class="party-name">{{ transaction.ACCOUNT_NAME }}</div>
          <div class="party-details">
            {{ transaction.ACCOUNT_NO }}
          </div>
          <div class="bank-name">
            {{ getBankName(transaction.BANK_CODE) }}
          </div>
        </div>
      </div>

      <!-- Timeline Section -->
      <div class="timeline-section">
        <div class="timeline-item">
          <div class="timeline-dot created"></div>
          <div class="timeline-content">
            <div class="timeline-title">Created</div>
            <div class="timeline-date">{{ formatDate(transaction.createdAt) }}</div>
            <div class="timeline-by">by {{ transaction.CREATE_BY }}</div>
          </div>
        </div>

        <div class="timeline-item" v-if="transaction.authorizedAtLevel1">
          <div class="timeline-dot approved"></div>
          <div class="timeline-content">
            <div class="timeline-title">L1 Approved</div>
            <div class="timeline-date">{{ formatDate(transaction.authorizedAtLevel1) }}</div>
            <div class="timeline-by">by {{ transaction.authorizedByLevel1 }}</div>
          </div>
        </div>

        <div class="timeline-item" v-if="transaction.authorizedAtLevel2">
          <div class="timeline-dot executed"></div>
          <div class="timeline-content">
            <div class="timeline-title">L2 Approved</div>
            <div class="timeline-date">{{ formatDate(transaction.authorizedAtLevel2) }}</div>
            <div class="timeline-by">by {{ transaction.authorizedByLevel2 }}</div>
          </div>
        </div>

        <div class="timeline-item" v-if="transaction.executedAt">
          <div class="timeline-dot executed"></div>
          <div class="timeline-content">
            <div class="timeline-title">Executed</div>
            <div class="timeline-date">{{ formatDate(transaction.executedAt) }}</div>
          </div>
        </div>
      </div>

      <!-- Rejection Reason -->
      <div class="rejection-section" v-if="transaction.rejectReason">
        <a-alert
          :message="`Rejection Reason: ${transaction.rejectReason}`"
          type="error"
          size="small"
          show-icon
        />
      </div>
    </div>

    <template #actions>
      <a-button type="link" size="small" @click="handleView">
        <eye-outlined />
        Details
      </a-button>
      <a-button 
        v-if="transaction.REQ_STATUS === 'EXECUTED'" 
        type="link" 
        size="small"
        @click="handleReprint"
      >
        <printer-outlined />
        Reprint
      </a-button>
      <a-dropdown>
        <template #overlay>
          <a-menu>
            <a-menu-item @click="handleCopyId">
              <copy-outlined />
              Copy ID
            </a-menu-item>
            <a-menu-item v-if="transaction.receiptNo">
              <file-text-outlined />
              View Receipt
            </a-menu-item>
          </a-menu>
        </template>
        <a-button type="link" size="small">
          <more-outlined />
        </a-button>
      </a-dropdown>
    </template>
  </a-card>
</template>

<script setup>
import { computed } from 'vue'
import { useBankStore } from '../../stores/bank'
import { message } from 'ant-design-vue'
import {
  EyeOutlined,
  PrinterOutlined,
  MoreOutlined,
  CopyOutlined,
  FileTextOutlined,
  ArrowRightOutlined
} from '@ant-design/icons-vue'

const props = defineProps({
  transaction: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['view', 'reprint'])

const bankStore = useBankStore()

const statusClass = computed(() => {
  return `status-${props.transaction.REQ_STATUS?.toLowerCase()}`
})

function getBankName(bankCode) {
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank ? bank.name : bankCode
}

function formatAmount(amount) {
  if (!amount) return '0'
  return parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

function formatDate(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getStatusColor(status) {
  const colors = {
    'PENDING': 'orange',
    'APPROVED': 'blue',
    'EXECUTED': 'green',
    'REJECTED': 'red',
    'CANCELLED': 'gray'
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'PENDING': 'Pending',
    'APPROVED': 'Approved',
    'EXECUTED': 'Executed',
    'REJECTED': 'Rejected',
    'CANCELLED': 'Cancelled'
  }
  return texts[status] || status
}

function handleView() {
  emit('view', props.transaction)
}

function handleReprint() {
  emit('reprint', props.transaction)
}

function handleCopyId() {
  navigator.clipboard.writeText(props.transaction.id)
  message.success('Transfer ID copied to clipboard')
}
</script>

<style scoped>
.transaction-card {
  border-radius: 12px;
  transition: all 0.3s ease;
  height: 100%;
}

.transaction-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.transfer-id {
  font-family: monospace;
  font-weight: 600;
  font-size: 14px;
  color: #1890ff;
}

.card-content {
  padding: 8px 0;
}

.amount-section {
  text-align: center;
  margin-bottom: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
}

.sending-amount {
  font-size: 18px;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 4px;
}

.payout-amount {
  font-size: 14px;
  color: #8c8c8c;
  margin-bottom: 4px;
}

.exchange-rate {
  font-size: 12px;
  color: #52c41a;
}

.parties-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.party-info {
  flex: 1;
}

.party-label {
  font-size: 11px;
  color: #8c8c8c;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.party-name {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 2px;
  word-break: break-word;
}

.party-details {
  font-size: 11px;
  color: #595959;
}

.bank-name {
  font-size: 10px;
  color: #1890ff;
  font-style: italic;
  margin-top: 2px;
}

.party-arrow {
  color: #8c8c8c;
  margin: 0 12px;
}

.timeline-section {
  margin-bottom: 12px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
}

.timeline-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
  margin-top: 4px;
  flex-shrink: 0;
}

.timeline-dot.created {
  background: #1890ff;
}

.timeline-dot.approved {
  background: #52c41a;
}

.timeline-dot.executed {
  background: #722ed1;
}

.timeline-content {
  flex: 1;
}

.timeline-title {
  font-size: 12px;
  font-weight: 500;
  color: #262626;
}

.timeline-date {
  font-size: 11px;
  color: #8c8c8c;
}

.timeline-by {
  font-size: 10px;
  color: #595959;
  font-style: italic;
}

.rejection-section {
  margin-top: 12px;
}

/* Status-based styling */
.status-pending {
  border-left: 4px solid #fa8c16;
}

.status-approved {
  border-left: 4px solid #1890ff;
}

.status-executed {
  border-left: 4px solid #52c41a;
}

.status-rejected {
  border-left: 4px solid #ff4d4f;
}

:deep(.ant-card-actions) {
  background: #fafafa;
}

:deep(.ant-card-actions > li) {
  margin: 8px 0;
}

:deep(.ant-card-actions .ant-btn-link) {
  color: #595959;
  font-size: 12px;
}

:deep(.ant-card-actions .ant-btn-link:hover) {
  color: #1890ff;
}
</style>