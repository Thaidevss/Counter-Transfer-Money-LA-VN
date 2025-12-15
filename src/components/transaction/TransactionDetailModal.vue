<template>
  <a-modal
    :open="open"
    :width="'95vw'"
    :footer="null"
    :mask-closable="false"
    :keyboard="false"
    :closable="true"
    wrap-class-name="fullscreen-modal"
    class="transaction-detail-modal"
    @cancel="handleClose"
  >

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner">
        <a-spin size="large" />
        <p class="loading-text">Loading transaction details...</p>
        <p class="loading-subtext">Please wait while we fetch the information</p>
      </div>
    </div>

    <!-- Main Content Layout -->
    <div v-else class="transaction-detail-container">
      <!-- Enhanced Header -->
      <div class="detail-header">
        <div class="header-gradient">
          <div class="header-content">
            <div class="header-left">
              <div class="breadcrumb">
                <span class="breadcrumb-item">Transactions</span>
                <span class="breadcrumb-separator">/</span>
                <span class="breadcrumb-item active">Details</span>
              </div>
              
              <div class="title-section">
                <h1 class="page-title">
                  <span class="title-text">Transaction Details</span>
                  <span 
                    v-if="apiResult && apiResult.error === '0'" 
                    class="status-badge success"
                  >
                    <check-circle-outlined />
                    <span>SUCCESS</span>
                  </span>
                  <span 
                    v-else-if="error || (apiResult && apiResult.error !== '0')" 
                    class="status-badge error"
                  >
                    <close-circle-outlined />
                    <span>ERROR</span>
                  </span>
                  <span 
                    v-else 
                    class="status-badge info"
                  >
                    <info-circle-outlined />
                    <span>NO DATA</span>
                  </span>
                </h1>
                <p class="page-subtitle">
                  <template v-if="props.transactionCode">
                    Information for transaction {{ props.transactionCode }}
                  </template>
                  <template v-else-if="props.agentReference">
                    Information for agent reference {{ props.agentReference }}
                  </template>
                  <template v-else>
                    Transaction information
                  </template>
                </p>
              </div>

              <!-- Transaction Reference Information -->
              <div class="transaction-reference-grid">
                <div class="reference-card">
                  <span class="reference-label">
                    <tag-outlined />
                    Transaction Code
                  </span>
                  <div class="reference-value-group">
                    <span class="reference-value code">
                      {{ props.transactionCode || 'N/A' }}
                    </span>
                    <a-tooltip title="Copy" v-if="props.transactionCode">
                      <copy-outlined 
                        class="copy-icon" 
                        @click="copyText(props.transactionCode)" 
                      />
                    </a-tooltip>
                  </div>
                </div>

                <div class="reference-card">
                  <span class="reference-label">
                    <user-outlined />
                    Agent Reference
                  </span>
                  <div class="reference-value-group">
                    <span class="reference-value code">
                      {{ props.agentReference || 'N/A' }}
                    </span>
                    <a-tooltip title="Copy" v-if="props.agentReference">
                      <copy-outlined 
                        class="copy-icon" 
                        @click="copyText(props.agentReference)" 
                      />
                    </a-tooltip>
                  </div>
                </div>

                <div class="reference-card">
                  <span class="reference-label">
                    <info-circle-outlined />
                    Status
                  </span>
                  <span class="reference-value">
                    <template v-if="apiResult && apiResult.error === '0'">
                      <a-tag color="success" class="status-tag">
                        <check-circle-outlined />
                        Success
                      </a-tag>
                    </template>
                    <template v-else-if="error || (apiResult && apiResult.error !== '0')">
                      <a-tag color="error" class="status-tag">
                        <close-circle-outlined />
                        Error
                      </a-tag>
                    </template>
                    <template v-else>
                      <a-tag color="default" class="status-tag">
                        <question-circle-outlined />
                        No Data
                      </a-tag>
                    </template>
                  </span>
                </div>
              </div>
            </div>

            <div class="header-right">
              <div class="action-panel">
                <div class="action-section">
                  <span class="action-label">Quick Actions</span>
                  <div class="action-buttons">
                    <a-tooltip title="Print Details">
                      <a-button 
                        @click="handlePrint" 
                        class="action-button"
                        type="text"
                        shape="circle"
                      >
                        <template #icon>
                          <printer-outlined />
                        </template>
                      </a-button>
                    </a-tooltip>
                    
                    <a-tooltip title="Export as PDF">
                      <a-button 
                        @click="handleExport" 
                        class="action-button"
                        type="text"
                        shape="circle"
                      >
                        <template #icon>
                          <export-outlined />
                        </template>
                      </a-button>
                    </a-tooltip>
                    
                    <a-divider type="vertical" />
                    
                    <a-tooltip title="Close">
                      <a-button 
                        type="text" 
                        @click="handleClose" 
                        class="close-button"
                        shape="circle"
                      >
                        <template #icon>
                          <close-outlined />
                        </template>
                      </a-button>
                    </a-tooltip>
                  </div>
                </div>
                
                <div class="timestamp-info" v-if="apiResult?.data?.PROCESS_DATE_FINAL">
                  <span class="timestamp-label">Process Date</span>
                  <span class="timestamp-value">
                    {{ formatDateTime(apiResult.data.PROCESS_DATE_FINAL) }}
                  </span>
                </div>
                <div class="timestamp-info" v-else>
                  <span class="timestamp-label">Request Time</span>
                  <span class="timestamp-value">
                    {{ formatDateTime(new Date().toISOString()) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="main-content">
        <!-- Success Case with Data -->
        <div v-if="apiResult && apiResult.error === '0' && apiResult.data" class="success-content">
          <div class="content-grid">
            <!-- Sender Information Card -->
            <div class="content-card sender-card">
              <div class="card-header">
                <user-outlined class="card-icon" />
                <h3 class="card-title">Sender Information</h3>
              </div>
              <div class="card-body">
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Full Name</span>
                    <span class="info-value">{{ apiResult.data.SENDER_NAME || 'N/A' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Address</span>
                    <span class="info-value">{{ apiResult.data.SENDER_ADDRESS || 'N/A' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Identity Type</span>
                    <span class="info-value">{{ getIdTypeText(apiResult.data.SENDER_IDENTITY_TYPE) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Identity Number</span>
                    <div class="info-value-group">
                      <span class="info-value code">{{ apiResult.data.SENDER_IDENTITY_NO || 'N/A' }}</span>
                      <copy-outlined 
                        v-if="apiResult.data.SENDER_IDENTITY_NO"
                        class="copy-icon-small" 
                        @click="copyText(apiResult.data.SENDER_IDENTITY_NO)" 
                      />
                    </div>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Nationality</span>
                    <div class="info-value-group">
                      <span class="flag">{{ getCountryFlag(apiResult.data.SENDER_NATIONALITY) }}</span>
                      <span class="info-value">{{ getCountryName(apiResult.data.SENDER_NATIONALITY) }}</span>
                    </div>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Date of Birth</span>
                    <span class="info-value">{{ formatDate(apiResult.data.SENDER_DOB) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Phone Number</span>
                    <div class="info-value-group">
                      <span class="info-value">{{ apiResult.data.SENDER_NO || 'N/A' }}</span>
                      <phone-outlined class="phone-icon" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Account Information Card -->
            <div class="content-card account-card">
              <div class="card-header">
                <bank-outlined class="card-icon" />
                <h3 class="card-title">Account Information</h3>
              </div>
              <div class="card-body">
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Account Number</span>
                    <div class="info-value-group">
                      <span class="info-value code">{{ apiResult.data.ACCOUNT_NO || 'N/A' }}</span>
                      <copy-outlined 
                        v-if="apiResult.data.ACCOUNT_NO"
                        class="copy-icon-small" 
                        @click="copyText(apiResult.data.ACCOUNT_NO)" 
                      />
                    </div>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Account Name</span>
                    <span class="info-value">{{ apiResult.data.ACCOUNT_NAME || 'N/A' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Bank Code</span>
                    <span class="info-value code">{{ apiResult.data.BANK_CODE || 'N/A' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Account Currency</span>
                    <span class="info-value highlight">{{ apiResult.data.ACCOUNT_CURRENCY || 'N/A' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Status</span>
                    <a-tag :color="apiResult.data.STATUS === '1' ? 'success' : 'default'" class="status-badge">
                      {{ apiResult.data.STATUS === '1' ? 'Active' : 'Inactive' }}
                    </a-tag>
                  </div>
                </div>
              </div>
            </div>

            <!-- Transaction Amounts Card -->
            <div class="content-card amount-card">
              <div class="card-header">
                <dollar-outlined class="card-icon" />
                <h3 class="card-title">Transaction Amounts</h3>
              </div>
              <div class="card-body">
                <div class="amount-grid">
                  <div class="amount-item payout">
                    <span class="amount-label">Payout Amount</span>
                    <div class="amount-value-group">
                      <span class="amount-value">{{ formatAmount(apiResult.data.PAYOUT_AMOUNT) }}</span>
                      <span class="amount-currency">{{ apiResult.data.PAYOUT_CURRENCY }}</span>
                    </div>
                  </div>
                  <div class="amount-item fee">
                    <span class="amount-label">Fee Amount</span>
                    <div class="amount-value-group">
                      <span class="amount-value">{{ formatAmount(apiResult.data.FEE_AMOUNT) }}</span>
                      <span class="amount-currency">{{ apiResult.data.FEE_CURRENCY }}</span>
                    </div>
                  </div>
                  <div class="amount-divider">
                    <plus-outlined />
                  </div>
                  <div class="amount-item total">
                    <span class="amount-label">Total Amount</span>
                    <div class="amount-value-group">
                      <span class="amount-value">{{ formatAmount(apiResult.data.TOTAL_AMT_POSTING) }}</span>
                      <span class="amount-currency">{{ apiResult.data.POSTING_CURRENCY }}</span>
                    </div>
                    <div class="amount-subtext">
                      Amount to be posted to account
                    </div>
                  </div>
                </div>
                <div class="amount-breakdown">
                  <div class="breakdown-item">
                    <span class="breakdown-label">Net Payout:</span>
                    <span class="breakdown-value">{{ formatAmount(apiResult.data.PAYOUT_AMOUNT) }} {{ apiResult.data.PAYOUT_CURRENCY }}</span>
                  </div>
                  <div class="breakdown-item">
                    <span class="breakdown-label">Transaction Fee:</span>
                    <span class="breakdown-value">{{ formatAmount(apiResult.data.FEE_AMOUNT) }} {{ apiResult.data.FEE_CURRENCY }}</span>
                  </div>
                  <div class="breakdown-item total">
                    <span class="breakdown-label">Total Posted:</span>
                    <span class="breakdown-value">{{ formatAmount(apiResult.data.TOTAL_AMT_POSTING) }} {{ apiResult.data.POSTING_CURRENCY }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Transaction Timeline Card -->
            <div class="content-card timeline-card">
              <div class="card-header">
                <history-outlined class="card-icon" />
                <h3 class="card-title">Transaction Timeline</h3>
              </div>
              <div class="card-body">
                <a-timeline class="compact-timeline">
                  <a-timeline-item color="green">
                    <div class="timeline-item">
                      <div class="timeline-header">
                        <span class="timeline-title">Transaction Created</span>
                        <span class="timeline-time">
                          {{ formatDateTime(apiResult.data.PROCESS_DATE_FINAL) }}
                        </span>
                      </div>
                      <div class="timeline-detail">
                        Transaction code {{ apiResult.data.TRANSACTION_CODE || props.transactionCode }} was generated
                      </div>
                    </div>
                  </a-timeline-item>
                  <a-timeline-item color="green">
                    <div class="timeline-item">
                      <div class="timeline-header">
                        <span class="timeline-title">Response Received</span>
                        <span class="timeline-time">
                          {{ formatDateTime(apiResult.data.RESPONSE_TIME) }}
                        </span>
                      </div>
                      <div class="timeline-detail">
                        <template v-if="apiResult.data.REPONSE_ID">
                          Response ID: {{ apiResult.data.REPONSE_ID }}
                        </template>
                        <a-tag color="green" size="small">SUCCESS</a-tag>
                      </div>
                    </div>
                  </a-timeline-item>
                  <a-timeline-item color="green">
                    <div class="timeline-item">
                      <div class="timeline-header">
                        <span class="timeline-title">Processing Completed</span>
                        <span class="timeline-time">
                          {{ formatDateTime(apiResult.data.PROCESS_DATE_FINAL) }}
                        </span>
                      </div>
                      <div class="timeline-detail">
                        Amount of {{ formatAmount(apiResult.data.PAYOUT_AMOUNT) }} {{ apiResult.data.PAYOUT_CURRENCY }}
                        processed successfully
                      </div>
                    </div>
                  </a-timeline-item>
                </a-timeline>
              </div>
            </div>

            <!-- Security & Additional Information Card -->
            <div class="content-card security-card">
              <div class="card-header">
                <safety-certificate-outlined class="card-icon" />
                <h3 class="card-title">Security Information</h3>
              </div>
              <div class="card-body">
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Transaction Token</span>
                    <div class="info-value-group">
                      <span class="info-value code small">{{ apiResult.data.TX_TOKEN || 'N/A' }}</span>
                      <copy-outlined 
                        v-if="apiResult.data.TX_TOKEN"
                        class="copy-icon-small" 
                        @click="copyText(apiResult.data.TX_TOKEN)" 
                      />
                    </div>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Response Code</span>
                    <span class="info-value code green">{{ apiResult.data.RESPONSE_CODE }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Message</span>
                    <span class="info-value">{{ apiResult.data.MESSAGE }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Summary Card -->
            <div class="content-card summary-card">
              <div class="card-header">
                <file-text-outlined class="card-icon" />
                <h3 class="card-title">Transaction Summary</h3>
              </div>
              <div class="card-body">
                <div class="summary-content">
                  <div class="summary-item">
                    <span class="summary-label">Transaction Type:</span>
                    <span class="summary-value">Remittance Payout</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">Transaction Status:</span>
                    <a-tag color="success" class="summary-value">
                      <check-circle-outlined />
                      {{ apiResult.data.MESSAGE }}
                    </a-tag>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">Final Processing Date:</span>
                    <span class="summary-value">{{ formatDateTime(apiResult.data.PROCESS_DATE_FINAL) }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">Currency Exchange:</span>
                    <span class="summary-value">{{ apiResult.data.POSTING_CURRENCY }} (Posted Currency)</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">Bank Reference:</span>
                    <span class="summary-value code">{{ apiResult.data.BANK_CODE }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error || (apiResult && apiResult.error !== '0')" class="error-content">
          <a-result status="error" title="Failed to Load Transaction Details">
            <template #subTitle>
              <div class="error-context">
                <div class="error-context-card">
                  <div class="context-header">
                    <info-circle-outlined />
                    <span>Transaction Context</span>
                  </div>
                  <div class="context-details">
                    <div class="context-item">
                      <span class="context-label">Transaction Code:</span>
                      <span class="context-value">{{ props.transactionCode || 'N/A' }}</span>
                    </div>
                    <div class="context-item">
                      <span class="context-label">Agent Reference:</span>
                      <span class="context-value">{{ props.agentReference || 'N/A' }}</span>
                    </div>
                    <div class="context-item">
                      <span class="context-label">Request Time:</span>
                      <span class="context-value">{{ formatDateTime(new Date().toISOString()) }}</span>
                    </div>
                  </div>
                </div>

                <div class="error-detail-card">
                  <div class="error-info-header">
                    <span>Error Information</span>
                  </div>
                  
                  <div class="error-details-grid">
                    <div class="error-detail-item">
                      <span class="error-detail-label">Status Code</span>
                      <span class="error-detail-value status-code">
                        {{ error?.statusCode || apiResult?.error || 'N/A' }}
                      </span>
                    </div>
                    
                    <div class="error-detail-item">
                      <span class="error-detail-label">Error Type</span>
                      <span class="error-detail-value error-type">
                        {{ error?.error || 'API_ERROR' }}
                      </span>
                    </div>
                    
                    <div class="error-detail-item full-width">
                      <span class="error-detail-label">Message</span>
                      <span class="error-detail-value message">
                        {{ error?.message || apiResult?.message || 'An unexpected error occurred' }}
                      </span>
                    </div>
                    
                    <div class="error-detail-item full-width" v-if="error?.data || apiResult?.data">
                      <span class="error-detail-label">Additional Data</span>
                      <pre class="error-data">{{ JSON.stringify(error?.data || apiResult?.data, null, 2) }}</pre>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template #extra>
              <div class="error-actions">
                <a-button type="primary" @click="loadTransactionView" :loading="loading">
                  <reload-outlined />
                  Retry
                </a-button>
                <a-button @click="handleClose">Close</a-button>
              </div>
            </template>
          </a-result>
        </div>

        <!-- No Data State -->
        <div v-else class="no-data-content">
          <a-result 
            status="info" 
            :title="apiResult ? 'Transaction Found but No Detailed Data' : 'No Transaction Data Available'"
          >
            <template #subTitle>
              <div class="no-data-context">
                <div class="no-data-card">
                  <div class="no-data-header">
                    <info-circle-outlined />
                    <span>Transaction Information</span>
                  </div>
                  <div class="no-data-details">
                    <div class="no-data-item">
                      <span class="no-data-label">Transaction Code:</span>
                      <span class="no-data-value">{{ props.transactionCode || 'Not provided' }}</span>
                    </div>
                    <div class="no-data-item">
                      <span class="no-data-label">Agent Reference:</span>
                      <span class="no-data-value">{{ props.agentReference || 'Not provided' }}</span>
                    </div>
                    <div class="no-data-item">
                      <span class="no-data-label">Status:</span>
                      <a-tag color="blue">No Detailed Data</a-tag>
                    </div>
                  </div>
                </div>

                <div class="no-data-message">
                  <p v-if="apiResult && apiResult.error === '0'">
                    The transaction was processed successfully but no detailed information is available.
                  </p>
                  <p v-else>
                    No transaction data found for the provided reference. Please check the transaction code or agent reference.
                  </p>
                </div>
              </div>
            </template>

            <template #extra>
              <div class="no-data-actions">
                <a-button type="primary" @click="loadTransactionView" :loading="loading">
                  <reload-outlined />
                  Refresh
                </a-button>
                <a-button @click="handleClose">Close</a-button>
              </div>
            </template>
          </a-result>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useTransactionStore } from '../../stores/transaction'
import {
  CloseOutlined,
  PrinterOutlined,
  ExportOutlined,
  UserOutlined,
  BankOutlined,
  HistoryOutlined,
  CopyOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  FileTextOutlined,
  PlusOutlined,
  TagOutlined,
  CloseCircleOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons-vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  transaction: {
    type: Object,
    default: null
  },
  agentReference: { type: String, default: '' },
  transactionCode: { type: String, default: '' }
})

const emit = defineEmits(['update:open', 'close'])

// ----------------------------------------
// STATE
// ----------------------------------------
const loading = ref(false)
const apiResult = ref(null)
const error = ref(null)

const transactionStore = useTransactionStore()

// ----------------------------------------
// LOAD TRANSACTION
// ----------------------------------------
async function loadTransactionView() {
  loading.value = true
  error.value = null
  apiResult.value = null

  try {
    const params = {
      agent_reference: props.agentReference || '',
      transaction_code: props.transactionCode || '',
    }

    const res = await transactionStore.viewTransactionDetail(params)

    if (res?.error !== '0') {
      apiResult.value = res // Store the error response
      error.value = {
        statusCode: res.statusCode || 400,
        message: res.message || "Unknown error",
        error: res.error || "1",
        data: res.data || null,
      }
      return
    }

    apiResult.value = res

  } catch (err) {
    console.error("Load transaction error:", err)

    error.value = {
      statusCode: err?.response?.status || 500,
      message: err?.response?.data?.message || err.message || "Unexpected error",
      error: err?.response?.data?.error || "EXCEPTION",
      data: err?.response?.data?.data || null
    }
  } finally {
    loading.value = false
  }
}

// ----------------------------------------
// WATCH OPEN PROP
// ----------------------------------------
watch(
  () => props.open,
  (newVal) => {
    if (newVal) {
      loadTransactionView()
    }
  },
  { immediate: true }
)

// ----------------------------------------
// UTILITY FUNCTIONS
// ----------------------------------------
function copyText(text) {
  if (!text) return
  navigator.clipboard.writeText(text)
  message.success('Copied to clipboard!')
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (e) {
    return dateString
  }
}

function formatDateTime(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (e) {
    return dateString
  }
}

function formatAmount(amount) {
  const num = Number(amount)
  if (isNaN(num)) return '0.00'
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function getIdTypeText(type) {
  const types = {
    'ID': 'National ID',
    'PASSPORT': 'Passport',
    'DRIVER_LICENSE': 'Driver License'
  }
  return types[type] || type || 'N/A'
}

function getCountryFlag(code) {
  const flags = {
    'VN': '🇻🇳',
    'TH': '🇹🇭',
    'US': '🇺🇸',
    'GB': '🇬🇧'
  }
  return flags[code] || '🏳️'
}

function getCountryName(code) {
  const countries = {
    'VN': 'Vietnam',
    'TH': 'Thailand',
    'US': 'United States',
    'GB': 'United Kingdom'
  }
  return countries[code] || code || 'N/A'
}

function handleClose() {
  emit('update:open', false)
  emit('close')
}

function handlePrint() {
  window.print()
}

function handleExport() {
  message.info('Export functionality coming soon')
}
</script>

<style scoped>
/* ===== Loading State ===== */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  background: linear-gradient(135deg, #f5f7ff 0%, #f0f2ff 100%);
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-text {
  font-size: 16px;
  font-weight: 600;
  color: #0A146E;
  margin: 0;
}

.loading-subtext {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* ===== Header Enhancement ===== */
.detail-header {
  background: white;
  border-bottom: 1px solid #e8e8e8;
  flex-shrink: 0;
}

.header-gradient {
  background: linear-gradient(135deg, #0A146E 0%, #1E40AF 100%);
  padding: 24px 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 32px;
  max-width: 1600px;
  margin: 0 auto;
  color: white;
}

.header-left {
  flex: 1;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 16px;
  opacity: 0.9;
}

.breadcrumb-item {
  color: rgba(255, 255, 255, 0.8);
  transition: color 0.2s;
}

.breadcrumb-item.active {
  color: white;
  font-weight: 600;
}

.breadcrumb-separator {
  color: rgba(255, 255, 255, 0.5);
}

.title-section {
  margin-bottom: 24px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 700;
  color: white;
}

.title-text {
  font-size: 28px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.3px;
  border: 1px solid;
}

.status-badge.success {
  background: rgba(72, 187, 120, 0.2);
  color: #48BB78;
  border-color: rgba(72, 187, 120, 0.3);
}

.status-badge.error {
  background: rgba(245, 101, 101, 0.2);
  color: #f56565;
  border-color: rgba(245, 101, 101, 0.3);
}

.status-badge.info {
  background: rgba(66, 153, 225, 0.2);
  color: #4299e1;
  border-color: rgba(66, 153, 225, 0.3);
}

.page-subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

/* Transaction Reference Grid */
.transaction-reference-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-top: 20px;
}

.reference-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s ease;
}

.reference-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.reference-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.reference-value-group {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reference-value {
  font-size: 16px;
  font-weight: 600;
  color: white;
  word-break: break-all;
}

.reference-value.code {
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 6px;
}

.copy-icon {
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  font-size: 14px;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.copy-icon:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.status-tag {
  border: none;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 6px;
}

/* ===== Header Right Panel ===== */
.header-right {
  min-width: 280px;
}

.action-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 20px;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-button {
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  width: 40px;
  height: 40px;
  transition: all 0.2s;
}

.action-button:hover {
  color: white;
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.close-button {
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  width: 40px;
  height: 40px;
}

.close-button:hover {
  color: white;
  background: rgba(255, 107, 107, 0.2);
  border-color: rgba(255, 107, 107, 0.5);
}

.timestamp-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.timestamp-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.timestamp-value {
  font-size: 14px;
  font-weight: 600;
  color: white;
}

/* ===== Main Content Area ===== */
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 400px;
}

/* Success Content */
.success-content .content-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 20px;
}

.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
  overflow: hidden;
}

.content-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.sender-card {
  grid-column: span 4;
}

.account-card {
  grid-column: span 4;
}

.amount-card {
  grid-column: span 4;
}

.timeline-card {
  grid-column: span 6;
}

.security-card {
  grid-column: span 3;
}

.summary-card {
  grid-column: span 3;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(90deg, #f8fafc 0%, #ffffff 100%);
}

.card-icon {
  font-size: 20px;
  color: #0A146E;
}

.card-title {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.card-body {
  padding: 20px;
}

/* Sender & Account Card Styles */
.info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  word-break: break-word;
}

.info-value-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-value.code {
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
  background: #f8f9ff;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: #0A146E;
}

.info-value.code.small {
  font-size: 12px;
}

.info-value.code.green {
  background: #f6ffed;
  color: #52c41a;
}

.copy-icon-small {
  color: #666;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.copy-icon-small:hover {
  color: #0A146E;
}

.phone-icon {
  color: #666;
  font-size: 12px;
}

.flag {
  font-size: 16px;
}

/* Amount Card Styles */
.amount-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.amount-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border-radius: 8px;
  background: #f8fafc;
}

.amount-item.payout {
  border-left: 4px solid #10b981;
}

.amount-item.fee {
  border-left: 4px solid #f59e0b;
}

.amount-item.total {
  border-left: 4px solid #0A146E;
  background: linear-gradient(90deg, #f0f2ff 0%, #ffffff 100%);
}

.amount-label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
}

.amount-value-group {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.amount-value {
  font-size: 24px;
  font-weight: 800;
  color: #1a1a1a;
}

.amount-item.total .amount-value {
  color: #0A146E;
  font-size: 28px;
}

.amount-currency {
  font-size: 14px;
  font-weight: 600;
  color: #666;
}

.amount-divider {
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
  font-size: 12px;
}

.amount-subtext {
  font-size: 11px;
  color: #666;
  font-style: italic;
  margin-top: 4px;
}

.amount-breakdown {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e8e8e8;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
}

.breakdown-item.total {
  font-weight: 700;
  color: #0A146E;
  border-top: 1px solid #e8e8e8;
  margin-top: 8px;
  padding-top: 12px;
}

.breakdown-label {
  color: #666;
}

.breakdown-value {
  font-weight: 600;
  color: #1a1a1a;
}

/* Timeline Card Styles */
.compact-timeline :deep(.ant-timeline-item) {
  padding-bottom: 20px;
}

.compact-timeline :deep(.ant-timeline-item:last-child) {
  padding-bottom: 0;
}

.compact-timeline :deep(.ant-timeline-item-tail) {
  left: 12px;
}

.compact-timeline :deep(.ant-timeline-item-head) {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.compact-timeline :deep(.ant-timeline-item-content) {
  margin-left: 36px;
  top: -4px;
}

.timeline-item {
  background: #fafafa;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.timeline-title {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.timeline-time {
  font-size: 12px;
  color: #999;
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
}

.timeline-detail {
  font-size: 13px;
  color: #666;
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Summary Card Styles */
.summary-content {
  display: flex;
  flex-direction: column;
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
  color: #666;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.summary-value.code {
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
  background: #f8f9ff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #0A146E;
}

/* Error Content */
.error-content {
  background: white;
  border-radius: 12px;
  padding: 40px;
  margin-top: 20px;
}

.error-context {
  max-width: 800px;
  margin: 0 auto;
}

.error-context-card {
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
}

.context-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #c2410c;
}

.context-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.context-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.context-label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
}

.context-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.error-detail-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(254, 178, 178, 0.15);
  border: 1px solid #fed7d7;
}

.error-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #fed7d7;
  font-size: 18px;
  font-weight: 700;
  color: #c53030;
}

.error-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.error-detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.error-detail-item.full-width {
  grid-column: 1 / -1;
}

.error-detail-label {
  font-size: 13px;
  font-weight: 600;
  color: #718096;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.error-detail-value {
  font-size: 15px;
  font-weight: 600;
  padding: 8px 12px;
  border-radius: 6px;
  background: #f8f9fa;
}

.error-detail-value.status-code {
  color: #c53030;
  background: #fff5f5;
  border-left: 4px solid #c53030;
}

.error-detail-value.error-type {
  color: #d69e2e;
  background: #fffaf0;
  border-left: 4px solid #d69e2e;
}

.error-detail-value.message {
  color: #2d3748;
  background: #edf2f7;
  border-left: 4px solid #a0aec0;
}

.error-data {
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  background: #2d3748;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.error-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

/* No Data Content */
.no-data-content {
  background: white;
  border-radius: 12px;
  padding: 40px;
  margin-top: 20px;
}

.no-data-context {
  max-width: 600px;
  margin: 0 auto;
}

.no-data-card {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
}

.no-data-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #0369a1;
}

.no-data-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.no-data-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.no-data-label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
}

.no-data-value {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.no-data-message {
  text-align: center;
  margin-top: 20px;
  font-size: 15px;
  color: #666;
  line-height: 1.6;
}

.no-data-message p {
  margin: 0;
}

.no-data-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 24px;
}

/* ===== Responsive Design ===== */
@media (max-width: 1400px) {
  .success-content .content-grid {
    grid-template-columns: repeat(6, 1fr);
  }
  
  .sender-card,
  .account-card,
  .amount-card {
    grid-column: span 3;
  }
  
  .timeline-card {
    grid-column: span 4;
  }
  
  .security-card,
  .summary-card {
    grid-column: span 2;
  }
}

@media (max-width: 1200px) {
  .header-content {
    flex-direction: column;
    gap: 24px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .action-panel {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
  
  .action-section {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
  
  .success-content .content-grid {
    grid-template-columns: 1fr;
  }
  
  .sender-card,
  .account-card,
  .amount-card,
  .timeline-card,
  .security-card,
  .summary-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 768px) {
  .header-gradient {
    padding: 20px 16px;
  }
  
  .page-title {
    font-size: 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .title-text {
    font-size: 24px;
  }
  
  .transaction-reference-grid {
    grid-template-columns: 1fr;
  }
  
  .action-panel {
    flex-direction: column;
    gap: 16px;
  }
  
  .action-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-buttons {
    justify-content: center;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .error-details-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    padding: 16px;
  }
  
  .card-body {
    padding: 16px;
  }
  
  .amount-value {
    font-size: 20px;
  }
  
  .amount-item.total .amount-value {
    font-size: 24px;
  }
  
  .error-content,
  .no-data-content {
    padding: 20px;
  }
}
</style>