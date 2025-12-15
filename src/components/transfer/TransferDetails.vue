<template>
  <div class="transfer-details-container">
    <!-- Header Section -->
    <div class="details-header">
      <div class="header-main">
        <div class="title-section">
          <h3 class="page-title">Transfer Details</h3>
          <p class="page-subtitle">Complete transaction information and beneficiary details</p>
        </div>
        <div class="reference-section">
          <div class="reference-badge">
            <copy-outlined class="ref-icon" />
            <span class="reference-code">{{ transfer.TRANSACTION_REF }}</span>
          </div>
          <a-tag :color="getStatusColor(transfer.REQ_STATUS || transfer.status)" class="status-tag">
            {{ getStatusText(transfer.REQ_STATUS || transfer.status) }}
          </a-tag>
        </div>
      </div>
    </div>

    <!-- Main Content - Horizontal Layout with Scroll -->
    <div class="content-wrapper">
      <div class="horizontal-layout">
        
        <!-- Left Column - Summary & Sender -->
        <div class="left-column">
          <!-- Amount Summary Card -->
          <a-card class="summary-card" :bordered="false">
            <template #title>
              <div class="card-title">
                <dollar-circle-outlined class="title-icon" />
                <span>Transfer Summary</span>
              </div>
            </template>
            <div class="amount-display-horizontal">
              <div class="amount-flow">
                <div class="amount-stage">
                  <div class="stage-label">You Send</div>
                  <div class="stage-amount sending">
                    {{ formatAmount(transfer.SENDING_AMOUNT) }} 
                    <span class="currency">{{ transfer.SENDING_CURRENCY }}</span>
                  </div>
                </div>
                
                <div class="flow-arrow">
                  <arrow-right-outlined />
                </div>

                <div class="amount-stage">
                  <div class="stage-label">Recipient Gets</div>
                  <div class="stage-amount receiving">
                    {{ formatAmount(transfer.PAYOUT_AMOUNT) }} 
                    <span class="currency">{{ transfer.PAYOUT_CURRENCY }}</span>
                  </div>
                </div>
              </div>
              
              <div class="exchange-info">
                <div class="exchange-rate">
                  <swap-outlined class="exchange-icon" />
                  <span>1 {{ transfer.SENDING_CURRENCY }} = {{ transfer.FX_RATE }} {{ transfer.PAYOUT_CURRENCY }}</span>
                </div>
                <div class="service-charge" v-if="transfer.CHARGE">
                  Service Fee: {{ transfer.CHARGE }} {{ transfer.SENDING_CURRENCY }}
                </div>
              </div>
            </div>
          </a-card>

          <!-- Sender Information -->
          <a-card class="info-card" :bordered="false">
            <template #title>
              <div class="card-title">
                <user-outlined class="title-icon" />
                <span>Sender Information</span>
              </div>
            </template>
            <div class="info-grid-compact">
              <div class="info-row">
                <div class="info-item-compact">
                  <label>Full Name</label>
                  <value>{{ transfer.SENDER_NAME }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Nationality</label>
                  <value>
                    <span class="flag">{{ getCountryFlag(transfer.SENDER_NATIONALITY) }}</span>
                    {{ getCountryName(transfer.SENDER_NATIONALITY) }}
                  </value>
                </div>
              </div>
              
              <div class="info-row">
                <div class="info-item-compact">
                  <label>ID Type</label>
                  <value>{{ formatIdType(transfer.SENDER_IDENTITY_TYPE) }}</value>
                </div>
                <div class="info-item-compact">
                  <label>ID Number</label>
                  <value class="monospace">{{ transfer.SENDER_IDENTITY_NO }}</value>
                </div>
              </div>

              <div class="info-row">
                <div class="info-item-compact">
                  <label>Date of Birth</label>
                  <value>{{ formatDate(transfer.SENDER_DOB) }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Phone</label>
                  <value>
                    <phone-outlined class="contact-icon" />
                    {{ transfer.SENDER_NO || 'N/A' }}
                  </value>
                </div>
              </div>

              <div class="info-item-full">
                <label>Address</label>
                <value class="address">{{ transfer.SENDER_ADDRESS || 'N/A' }}</value>
              </div>
            </div>
          </a-card>
        </div>

        <!-- Right Column - Beneficiary & Transaction -->
        <div class="right-column">
          <!-- Beneficiary Information -->
          <a-card class="info-card" :bordered="false">
            <template #title>
              <div class="card-title">
                <bank-outlined class="title-icon" />
                <span>Beneficiary Information</span>
              </div>
            </template>
            <div class="info-grid-compact">
              <div class="info-row">
                <div class="info-item-compact">
                  <label>Account Name</label>
                  <value class="highlight">{{ transfer.ACCOUNT_NAME }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Account Number</label>
                  <value class="monospace highlight">{{ transfer.ACCOUNT_NO }}</value>
                </div>
              </div>

              <div class="info-row">
                <div class="info-item-compact">
                  <label>Bank Name</label>
                  <value>{{ getBankName(transfer.BANK_CODE) }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Bank Code</label>
                  <value class="monospace">{{ transfer.BANK_CODE }}</value>
                </div>
              </div>

              <div class="info-row">
                <div class="info-item-compact">
                  <label>Account Currency</label>
                  <value>{{ transfer.ACCOUNT_CURRENCY || 'VND' }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Contact Number</label>
                  <value>
                    <phone-outlined class="contact-icon" />
                    {{ transfer.BENEFICIARY_CONTACT_NUMBER || 'N/A' }}
                  </value>
                </div>
              </div>

              <div class="info-row" v-if="transfer.BENEFICIARY_IDENTITY_TYPE">
                <div class="info-item-compact">
                  <label>ID Type</label>
                  <value>{{ formatIdType(transfer.BENEFICIARY_IDENTITY_TYPE) }}</value>
                </div>
                <div class="info-item-compact" v-if="transfer.BENEFICIARY_IDENTITY_NO">
                  <label>ID Number</label>
                  <value class="monospace">{{ transfer.BENEFICIARY_IDENTITY_NO }}</value>
                </div>
              </div>

              <div class="info-item-full" v-if="transfer.BENEFICIARY_ADDRESS">
                <label>Address</label>
                <value class="address">{{ transfer.BENEFICIARY_ADDRESS }}</value>
              </div>
            </div>
          </a-card>

          <!-- Transaction Details -->
          <a-card class="info-card" :bordered="false">
            <template #title>
              <div class="card-title">
                <file-text-outlined class="title-icon" />
                <span>Transaction Details</span>
              </div>
            </template>
            <div class="info-grid-compact">
              <div class="info-row">
                <div class="info-item-compact">
                  <label>Transfer Purpose</label>
                  <value>
                    <a-tag color="blue" class="purpose-tag">
                      {{ getPurposeText(transfer.PURPOSE) }}
                    </a-tag>
                  </value>
                </div>
                <div class="info-item-compact">
                  <label>Service Type</label>
                  <value>
                    <a-tag :color="transfer.SERVICE === '2' ? 'green' : 'blue'" class="service-tag">
                      {{ getServiceType(transfer.SERVICE) }}
                    </a-tag>
                  </value>
                </div>
              </div>

              <div class="info-row">
                <div class="info-item-compact">
                  <label>Request Origin</label>
                  <value>{{ transfer.REQ_ORIGIN || 'COUNTER' }}</value>
                </div>
                <div class="info-item-compact">
                  <label>Created By</label>
                  <value class="creator">{{ transfer.CREATE_BY }}</value>
                </div>
              </div>

              <div class="info-row">
                <div class="info-item-compact">
                  <label>Send Country</label>
                  <value>
                    <span class="flag">{{ getCountryFlag(transfer.SEND_COUNTRY) }}</span>
                    {{ getCountryName(transfer.SEND_COUNTRY) }}
                  </value>
                </div>
                <div class="info-item-compact">
                  <label>Receive Country</label>
                  <value>
                    <span class="flag">{{ getCountryFlag(transfer.RECEIVE_COUNTRY) }}</span>
                    {{ getCountryName(transfer.RECEIVE_COUNTRY) }}
                  </value>
                </div>
              </div>

              <div class="info-item-full">
                <label>Created At</label>
                <value>{{ formatDateTime(transfer.created_at) }}</value>
              </div>

              <div class="info-item-full" v-if="transfer.updated_at">
                <label>Updated At</label>
                <value>{{ formatDateTime(transfer.updated_at) }}</value>
              </div>
            </div>
          </a-card>

          <!-- Remarks Section -->
          <a-card class="remarks-card" :bordered="false" v-if="transfer.REMARK">
            <template #title>
              <div class="card-title">
                <message-outlined class="title-icon" />
                <span>Additional Remarks</span>
              </div>
            </template>
            <div class="remarks-content">
              {{ transfer.REMARK }}
            </div>
          </a-card>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <!-- <div class="action-buttons">
      <a-button @click="handlePrint" class="print-btn">
        <printer-outlined />
        Print Details
      </a-button>
      <a-button type="primary" @click="handleClose" class="close-btn">
        <close-outlined />
        Close
      </a-button>
    </div> -->
  </div>
</template>

<script setup>
import { useBankStore } from '../../stores/bank'

const props = defineProps({
  transfer: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

const bankStore = useBankStore()

// Helper functions (keep the same as before)
function getBankName(bankCode) {
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank ? bank.name : bankCode
}

function formatIdType(idType) {
  const types = {
    'ID': 'National ID Card',
    'PP': 'Passport',
    'DL': "Driver's License"
  }
  return types[idType] || idType
}

function formatAmount(amount) {
  if (!amount && amount !== 0) return '0'
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return '0'
  
  return numAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function getStatusColor(status) {
  const colors = {
    'PENDING': 'orange',
    'APPROVED': 'blue',
    'EXECUTED': 'green',
    'REJECTED': 'red',
    'pending': 'orange',
    'authorized_level1': 'blue',
    'authorized_level2': 'geekblue',
    'processing': 'purple',
    'success': 'green',
    'failed': 'red'
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'PENDING': 'Pending Approval',
    'APPROVED': 'Approved',
    'EXECUTED': 'Completed',
    'REJECTED': 'Rejected',
    'pending': 'Pending',
    'authorized_level1': 'Authorized Level 1',
    'authorized_level2': 'Authorized Level 2',
    'processing': 'Processing',
    'success': 'Success',
    'failed': 'Failed'
  }
  return texts[status] || status
}

function getPurposeText(purpose) {
  const purposes = {
    '12335': 'Family Support',
    '12336': 'Education',
    '12337': 'Business',
    '12338': 'Other'
  }
  return purposes[purpose] || purpose
}

function getServiceType(service) {
  const types = {
    '1': 'Standard Transfer',
    '2': 'Express Transfer'
  }
  return types[service] || service
}

function getCountryFlag(countryCode) {
  const flags = {
    'VN': '🇻🇳',
    'TH': '🇹🇭',
    'LA': '🇱🇦',
    'US': '🇺🇸',
    'EU': '🇪🇺'
  }
  return flags[countryCode] || '🏳️'
}

function getCountryName(countryCode) {
  const countries = {
    'VN': 'Vietnam',
    'TH': 'Thailand',
    'LA': 'Laos',
    'US': 'United States',
    'EU': 'European Union'
  }
  return countries[countryCode] || countryCode
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch (error) {
    return 'N/A'
  }
}

function formatDateTime(dateObj) {
  if (!dateObj) return 'N/A'
  try {
    const date = dateObj.$date ? new Date(dateObj.$date) : new Date(dateObj)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return 'N/A'
  }
}

// Event handlers
function handlePrint() {
  window.print()
}

function handleClose() {
  emit('close')
}
</script>

<style scoped>
.transfer-details-container {
  width: 100%;
  height: 100vh;
  margin: 0;
  padding: 0;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header Section */
.details-header {
  background: white;
  border-radius: 0;
  padding: 20px 24px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.08);
  border-bottom: 1px solid rgba(10, 20, 110, 0.06);
  flex-shrink: 0;
}

.header-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
}

.title-section {
  flex: 1;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 8px 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.page-subtitle {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
  font-weight: 400;
}

.reference-section {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.reference-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #f0f2ff 0%, #e8ecf7 100%);
  border: 2px solid rgba(10, 20, 110, 0.1);
  border-radius: 12px;
  font-weight: 600;
}

.ref-icon {
  color: #0A146E;
  font-size: 16px;
}

.reference-code {
  font-family: 'Monaco', 'Courier New', monospace;
  color: #0A146E;
  font-size: 14px;
}

.status-tag {
  font-weight: 700;
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
}

/* Content Wrapper with Scroll */
.content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  padding-bottom: 0;
}

/* Horizontal Layout */
.horizontal-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
  max-width: 100%;
  min-height: min-content;
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Summary Card - Horizontal */
.summary-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  margin-bottom: 8px;
}

.title-icon {
  font-size: 20px;
  color: #0A146E;
}

.amount-display-horizontal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.amount-flow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 2px solid rgba(10, 20, 110, 0.1);
}

.amount-stage {
  text-align: center;
  flex: 1;
}

.stage-label {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.stage-amount {
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.stage-amount.sending {
  color: #0A146E;
}

.stage-amount.receiving {
  color: #00bd29;
}

.currency {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  margin-left: 4px;
}

.flow-arrow {
  color: #00bd29;
  font-size: 20px;
  flex-shrink: 0;
}

.exchange-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.exchange-rate {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
}

.exchange-icon {
  color: #00bd29;
  font-size: 16px;
}

.service-charge {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

/* Info Cards */
.info-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  flex: 1;
}

.info-grid-compact {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-item-compact {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.info-item-full {
  display: flex;
  flex-direction: column;
  gap: 4px;
  grid-column: 1 / -1;
}

.info-item-compact label,
.info-item-full label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.info-item-compact value,
.info-item-full value {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.3;
  word-break: break-word;
}

.info-item-compact value.highlight,
.info-item-full value.highlight {
  color: #0A146E;
  font-weight: 700;
}

.info-item-compact value.monospace,
.info-item-full value.monospace {
  font-family: 'Monaco', 'Courier New', monospace;
  background: #f0f2ff;
  padding: 4px 8px;
  border-radius: 6px;
  color: #0A146E;
  font-size: 12px;
}

.info-item-full value.address {
  line-height: 1.4;
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 8px;
  border-left: 3px solid #0A146E;
  font-size: 12px;
}

.flag {
  margin-right: 4px;
  font-size: 14px;
}

.contact-icon {
  margin-right: 4px;
  font-size: 11px;
  color: #6b7280;
}

.creator {
  font-weight: 700;
  color: #0A146E;
}

.purpose-tag, .service-tag {
  font-weight: 600;
  border: none;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 11px;
}

/* Remarks Card */
.remarks-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
}

.remarks-content {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #0A146E;
  font-size: 13px;
  line-height: 1.5;
  color: #4b5563;
  font-style: italic;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 2px solid #e5e7eb;
  background: white;
  flex-shrink: 0;
}

.print-btn {
  height: 44px;
  padding: 0 24px;
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  font-weight: 600;
  color: #666;
}

.print-btn:hover {
  border-color: #0A146E;
  color: #0A146E;
}

.close-btn {
  height: 44px;
  padding: 0 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  font-weight: 600;
}

.close-btn:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #2d3fb8 100%);
}

/* Responsive Design */
@media (max-width: 1400px) {
  .horizontal-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .left-column,
  .right-column {
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .content-wrapper {
    padding: 16px;
  }
  
  .details-header {
    padding: 16px;
  }
  
  .header-main {
    flex-direction: column;
    gap: 16px;
  }
  
  .reference-section {
    align-items: flex-start;
  }
  
  .info-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .page-title {
    font-size: 18px;
  }
  
  .amount-flow {
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }
  
  .flow-arrow {
    transform: rotate(90deg);
  }
  
  .stage-amount {
    font-size: 18px;
  }
  
  .action-buttons {
    flex-direction: column;
    padding: 16px;
  }
  
  .print-btn, .close-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .details-header {
    padding: 12px;
  }
  
  .card-title {
    font-size: 16px;
  }
  
  .info-item-compact value,
  .info-item-full value {
    font-size: 12px;
  }
  
  .content-wrapper {
    padding: 12px;
  }
}

/* Custom Scrollbar */
.content-wrapper::-webkit-scrollbar {
  width: 8px;
}

.content-wrapper::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.content-wrapper::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.content-wrapper::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Print Styles */
@media print {
  .transfer-details-container {
    background: white;
    padding: 0;
    height: auto;
    overflow: visible;
  }
  
  .content-wrapper {
    overflow: visible;
    padding: 0;
  }
  
  .action-buttons {
    display: none;
  }
  
  .details-header,
  .summary-card,
  .info-card,
  .remarks-card {
    box-shadow: none;
    border: 1px solid #ddd;
    margin-bottom: 16px;
    break-inside: avoid;
  }
  
  .horizontal-layout {
    grid-template-columns: 1fr 1fr;
  }
}
</style>