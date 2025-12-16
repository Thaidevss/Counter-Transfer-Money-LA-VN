<template>
  <div class="transfer-table-container">
    <!-- Header Section -->
    <div class="header-section">
      <div class="step-indicator">
        <span class="step-number">{{ getStepNumber() }}</span>
        <span class="step-text">{{ getStepText() }}</span>
      </div>
      <h2 class="page-title">{{ getPageTitle() }}</h2>
      <p class="page-subtitle">{{ getPageSubtitle() }}</p>
    </div>

    <!-- Statistics Summary -->
    <a-row :gutter="[16, 16]" class="stats-summary" v-if="showSummary">
      <a-col :xs="12" :sm="6">
        <a-card class="stat-card" :bordered="false">
          <div class="stat-content">
            <div class="stat-icon total">
              <file-text-outlined />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ data.length }}</div>
              <div class="stat-label">Total Transfers</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6">
        <a-card class="stat-card" :bordered="false">
          <div class="stat-content">
            <div class="stat-icon amount">
              <euro-outlined />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatAmount(totalAmount) }}</div>
              <div class="stat-label">Total Amount</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6">
        <a-card class="stat-card" :bordered="false">
          <div class="stat-content">
            <div class="stat-icon average">
              <line-chart-outlined />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatAmount(averageAmount) }}</div>
              <div class="stat-label">Average Amount</div>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6">
        <a-card class="stat-card" :bordered="false">
          <div class="stat-content">
            <div class="stat-icon updated">
              <clock-circle-outlined />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ lastUpdated }}</div>
              <div class="stat-label">Last Updated</div>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- Actions Bar -->
    <a-card class="actions-card" :bordered="false">
      <div class="table-actions">
        <a-space>
          <a-button 
            @click="handleRefresh" 
            :loading="loading"
            class="action-btn refresh-btn"
          >
            <reload-outlined />
            Refresh
          </a-button>
          <a-button 
            @click="handleExport" 
            v-if="showExport"
            class="action-btn export-btn"
            :loading="exportLoading"
            :disabled="exportLoading || !filteredData.length"
          >
            <export-outlined />
            {{ exportLoading ? 'Exporting...' : 'Export Excel' }}
          </a-button>
        </a-space>
        
        <a-input-search
          v-model:value="searchText"
          placeholder="Search by Reference, Sender, or Beneficiary..."
          style="width: 300px"
          @search="handleSearch"
          allow-clear
          class="search-input"
        >
          <template #prefix>
            <search-outlined />
          </template>
        </a-input-search>
      </div>
    </a-card>

    <!-- Data Table -->
    <a-card class="table-card" :bordered="false">
      <a-table
        :columns="columns"
        :data-source="filteredDataWithIndex"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1000 }"
        row-key="TRANSACTION_REF"
        class="transfer-table"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">

          <!-- No. (ลำดับ) -->
          <template v-if="column.key === 'index'">
            <div class="sequence-number">
              {{ record.index }}
            </div>
          </template>

          <!-- Sender Info (Combined) -->
          <template v-if="column.key === 'sender_info'">
            <div class="person-info">
              <div class="person-name sender-name">{{ record.SENDER_NAME }}</div>
              <div class="person-details">
                <span class="sender-nationality">{{ record.SENDER_NATIONALITY }}</span>
                <span class="detail-separator">•</span>
                <span class="sender-id">
                  {{ formatIdType(record.SENDER_IDENTITY_TYPE) }}: 
                  <span class="id-number">{{ record.SENDER_IDENTITY_NO }}</span>
                </span>
              </div>
            </div>
          </template>

          <!-- Beneficiary Info (Combined) -->
          <template v-if="column.key === 'beneficiary_info'">
            <div class="person-info">
              <div class="person-name beneficiary-name">{{ record.ACCOUNT_NAME }}</div>
              <div class="person-details">
                <span class="account-number">{{ record.ACCOUNT_NO }}</span>
                <span class="detail-separator">•</span>
                <span class="bank-name">{{ getBankName(record.BANK_CODE) }}</span>
                <span v-if="record.BENEFICIARY_CONTACT_NUMBER" class="contact-info">
                  <span class="detail-separator">•</span>
                  <phone-outlined class="contact-icon" />
                  <span class="contact-number">{{ record.BENEFICIARY_CONTACT_NUMBER }}</span>
                </span>
              </div>
            </div>
          </template>

          <!-- Amount Info (Combined) -->
          <template v-if="column.key === 'amount_info'">
            <div class="amount-info">
              <div class="sending-amount">
                {{ formatAmount(record.SENDING_AMOUNT) }} {{ record.SENDING_CURRENCY }}
              </div>
              <div class="payout-amount">
                ≈ {{ formatAmount(record.PAYOUT_AMOUNT) }} {{ record.PAYOUT_CURRENCY }}
              </div>
              <div v-if="record.FX_RATE" class="exchange-rate">
                Rate: <span class="rate-value">{{ record.FX_RATE }}</span>
              </div>
            </div>
          </template>

          <!-- Status -->
          <template v-if="column.key === 'status'">
            <div class="status-container">
              <a-tag :color="getStatusColor(record.status)" class="status-tag">
                <component :is="getStatusIcon(record.status)" class="status-icon" />
                {{ getStatusText(record.status) }}
              </a-tag>
              <div v-if="record.REQ_ORIGIN" class="request-origin">
                Via: <span class="origin-value">{{ record.REQ_ORIGIN }}</span>
              </div>
            </div>
          </template>

          <!-- Actions - แสดงเฉพาะปุ่ม View -->
          <template v-if="column.key === 'actions'">
            <div class="action-buttons-horizontal">
              <!-- View Button - แสดงเท่านั้น -->
              <a-button 
                size="small" 
                @click="handleViewDetails(record)" 
                class="action-btn view-btn"
              >
                <eye-outlined />
                <span class="btn-text">View</span>
              </a-button>
            </div>
          </template>

        </template>
      </a-table>
    </a-card>

    <!-- Empty State -->
    <a-card class="empty-card" :bordered="false" v-if="!loading && filteredData.length === 0">
      <a-empty :description="emptyDescription" class="empty-state">
        <template #image>
          <component :is="emptyStateIcon" class="empty-icon" />
        </template>
        <a-button type="primary" @click="handleEmptyAction" class="empty-action-btn">
          {{ emptyActionText }}
        </a-button>
      </a-empty>
    </a-card>

    <!-- Transfer Details Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="`Transfer Details - ${selectedTransfer?.TRANSACTION_REF}`"
      width="100%"
      style="top: 0; padding-bottom: 0;"
      wrap-class-name="fullscreen-modal"
      class="transfer-details-modal"
      :footer="null"
    >
      <TransferDetails :transfer="selectedTransfer" v-if="selectedTransfer" />
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  EyeOutlined,
  ReloadOutlined,
  ExportOutlined,
  FileTextOutlined,
  EuroOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SafetyOutlined,
  SafetyCertificateOutlined,
  SyncOutlined,
  StopOutlined,
  DeleteOutlined,
  SearchOutlined,
  PhoneOutlined,
  LineChartOutlined
} from '@ant-design/icons-vue'
import { useBankStore } from '../../stores/bank'
import TransferDetails from './TransferDetails.vue'
import { exportTransfersToExcel } from '../../utils/excelExport' // เพิ่ม import นี้

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'history'
  }
})

const emit = defineEmits([
  'refresh',
  'view'
])

const router = useRouter()
const bankStore = useBankStore()
const searchText = ref('')
const modalVisible = ref(false)
const selectedTransfer = ref(null)
const exportLoading = ref(false) // เพิ่ม state สำหรับการ loading export

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total, range) => 
    `Showing ${range[0]}-${range[1]} of ${total} transfers`
})

// Helper functions for header
function getStepNumber() {
  const steps = {
    'history': '📋',
    'success': '✓',
    'failed': '!',
    'rejected': '✗'
  }
  return steps[props.status] || '📋'
}

function getStepText() {
  const texts = {
    'history': 'Transaction History',
    'success': 'Completed',
    'failed': 'Failed',
    'rejected': 'Rejected'
  }
  return texts[props.status] || 'History'
}

function getPageTitle() {
  const titles = {
    'history': 'Transfer History',
    'success': 'Completed Transfers',
    'failed': 'Failed Transfers',
    'rejected': 'Rejected Transfers'
  }
  return titles[props.status] || 'Transfer History'
}

function getPageSubtitle() {
  const subtitles = {
    'history': 'View all your past transfer transactions',
    'success': 'Successfully completed transfers',
    'failed': 'Transfers that failed during processing',
    'rejected': 'Transfers that were rejected during approval'
  }
  return subtitles[props.status] || 'View your transfer transaction history'
}

// Computed properties
const showSummary = computed(() => props.data.length >= 0)
const showExport = computed(() => props.data.length >= 0)

const lastUpdated = computed(() => {
  return new Date().toLocaleTimeString()
})

const emptyDescription = computed(() => {
  const descriptions = {
    'history': 'No transfer history found',
    'success': 'No completed transfers found',
    'failed': 'No failed transfers found',
    'rejected': 'No rejected transfers found'
  }
  return descriptions[props.status] || 'No transfers found'
})

const emptyStateIcon = computed(() => {
  const icons = {
    'history': FileTextOutlined,
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'rejected': StopOutlined
  }
  return icons[props.status] || FileTextOutlined
})

const emptyActionText = computed(() => {
  return 'Create New Transfer'
})

// Columns definition - ปรับให้เหมาะสมกับ history
const columns = [
  {
    title: 'No.',
    key: 'index',
    width: 80,
    fixed: 'left',
    align: 'center'
  },
  {
    title: 'Transaction Ref',
    key: 'transaction_ref',
    dataIndex: 'TRANSACTION_REF',
    width: 180,
  },
  {
    title: 'Sender Info',
    key: 'sender_info',
    width: 220,
  },
  {
    title: 'Beneficiary Info',
    key: 'beneficiary_info',
    width: 240,
  },
  {
    title: 'Amount Info',
    key: 'amount_info',
    width: 180,
    sorter: (a, b) => a.SENDING_AMOUNT - b.SENDING_AMOUNT
  },
  {
    title: 'Date & Time',
    key: 'datetime',
    width: 170,
    customRender: ({ record }) => {
      return `${formatDate(record.authorized_at_level1)} ${formatTime(record.authorized_at_level1)}`
    }
  },
  {
    title: 'Status',
    key: 'status',
    dataIndex: 'status',
    width: 150,
    filters: [
      { text: 'Success', value: 'success' },
      { text: 'Failed', value: 'failed' },
      { text: 'Rejected', value: 'rejected' }
    ]
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 100,
    fixed: 'right'
  }
];

// เพิ่ม computed property สำหรับข้อมูลที่มีเลขลำดับ
const filteredDataWithIndex = computed(() => {
  const startIndex = (pagination.value.current - 1) * pagination.value.pageSize + 1
  return filteredData.value.map((item, index) => ({
    ...item,
    index: startIndex + index
  }))
})

function getBankName(bankCode) {
  if (!bankCode) return 'N/A'
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank ? bank.name : bankCode
}

function formatIdType(idType) {
  const types = {
    'ID': 'ID Card',
    'PP': 'Passport',
    'DL': 'Driver License'
  }
  return types[idType] || idType
}

function formatAmount(amount) {
  if (!amount && amount !== 0) return '0'
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return '0'
  
  return numAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })
}

function formatDate(dateObj) {
  if (!dateObj) return '-'
  try {
    const date = dateObj.$date ? new Date(dateObj.$date) : new Date(dateObj)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (error) {
    return '-'
  }
}

function formatTime(dateObj) {
  if (!dateObj) return ''
  try {
    const date = dateObj.$date ? new Date(dateObj.$date) : new Date(dateObj)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return ''
  }
}

function getStatusColor(status) {
  const colors = {
    'authorized_level1': 'blue',
    'authorized_level2': 'green',
    'success': 'green',
    'failed': 'red',
    'rejected': 'red'
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'authorized_level1' : 'Authorized L1',
    'authorized_level2' : 'Authorized L2',
    'success': 'Success',
    'failed': 'Failed',
    'rejected': 'Rejected'
  }
  return texts[status] || status
}

function getStatusIcon(status) {
  const icons = {
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'rejected': StopOutlined
  }
  return icons[status] || FileTextOutlined
}

// Event handlers
function handleRefresh() {
  emit('refresh')
}

// แก้ไขฟังก์ชัน handleExport ให้ใช้งานจริง
async function handleExport() {
  try {
    exportLoading.value = true
    
    // ตรวจสอบว่ามีข้อมูลหรือไม่
    if (!filteredData.value || filteredData.value.length === 0) {
      message.warning('No data available for export')
      return
    }
    
    console.log(`📊 Exporting ${filteredData.value.length} transfers...`)
    
    // สร้างชื่อไฟล์ตามสถานะ
    const fileNamePrefix = `transfer_${props.status}`
    
    // เรียกใช้ฟังก์ชัน export
    const success = exportTransfersToExcel(
      filteredData.value,
      {
        fileNamePrefix: fileNamePrefix,
        sheetName: `${getStatusText(props.status)} Transfers`
      }
    )
    
    if (success) {
      message.success(`Exported ${filteredData.value.length} transfers successfully`)
    } else {
      message.error('Export failed. Please try again.')
    }
    
  } catch (error) {
    console.error('❌ Export error:', error)
    message.error('Export failed. Please try again.')
  } finally {
    exportLoading.value = false
  }
}

function handleSearch() {
  pagination.value.current = 1
}

function handleTableChange(pag, filters, sorter) {
  pagination.value = { ...pagination.value, ...pag }
}

function handleViewDetails(record) {
  selectedTransfer.value = record
  modalVisible.value = true
  emit('view', record)
}

function handleEmptyAction() {
  router.push('/')
}

// เพิ่ม computed property สำหรับดึงข้อมูลผู้ใช้ปัจจุบัน
const currentUserRole = computed(() => {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    const role = user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
    return role
  } catch (error) {
    console.error('Error parsing user data:', error)
    return 'maker'
  }
})

const isChecker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'checker'
})

const isMaker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'maker'
})

// แก้ไข filteredData ให้กรองตาม brn_code
const filteredData = computed(() => {
  // ดึงข้อมูลผู้ใช้ปัจจุบัน
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  const currentUsername = currentUser.EMPNAME || currentUser.USERAD || 'TELLER'
  const currentBranch = currentUser.BRN_CODE
  const currentDepCode = currentUser.DEP_CODE || ''
  
  // กรองข้อมูลตามบทบาท
  let filteredByRole = props.data
  
  if (isMaker.value) {
    // Maker: เห็นเฉพาะข้อมูลที่ตัวเองสร้าง + branch เดียวกัน
    filteredByRole = props.data.filter(item => {
      const createdBy = item.CREATE_BY || ''
      const isCreatedByMe = createdBy.includes(currentUsername)
      const isSameBranch = createdBy.includes(currentBranch)
      
      // หรือเช็คจากฟิลด์ branch โดยตรงถ้ามี
      const itemBranch = item.BRN_CODE || item.branch_code || item.MAKER_BRN_CODE || ''
      const branchMatch = itemBranch === currentBranch || isSameBranch
      
      return isCreatedByMe && branchMatch
    })
    
  } else if (isChecker.value) {
    // Special case: dep_code = lvb010016
    const specialDepCode = import.meta.env.VITE_SPECIAL_DEP_CODE
    if (currentDepCode.toLowerCase() === specialDepCode) {
      console.log('🔍 Special Checker (lvb010016): Seeing ALL data')
      filteredByRole = props.data
    } else {
      // Normal checker: เห็นข้อมูลของ branch ตัวเอง
      filteredByRole = props.data.filter(item => {
        // เช็คจาก CREATE_BY
        const createdBy = item.CREATE_BY || ''
        const hasBranchInCreatedBy = createdBy.includes(currentBranch)
        
        // เช็คจากฟิลด์ branch โดยตรง
        const itemBranch = item.BRN_CODE || item.branch_code || item.MAKER_BRN_CODE || ''
        const hasBranchField = itemBranch === currentBranch
        
        return hasBranchInCreatedBy || hasBranchField
      })
    }
  }
  
  // กรองด้วย search text (ถ้ามี)
  if (!searchText.value) return filteredByRole

  const search = searchText.value.toLowerCase()
  return filteredByRole.filter(item =>
    (item.TRANSACTION_REF && item.TRANSACTION_REF.toLowerCase().includes(search)) ||
    (item.SENDER_NAME && item.SENDER_NAME.toLowerCase().includes(search)) ||
    (item.ACCOUNT_NAME && item.ACCOUNT_NAME.toLowerCase().includes(search)) ||
    (item.ACCOUNT_NO && item.ACCOUNT_NO.includes(search))
  )
})

// แก้ไข computed properties ที่ใช้ข้อมูล
const totalAmount = computed(() => {
  return filteredData.value.reduce((sum, item) => sum + parseFloat(item.SENDING_AMOUNT || 0), 0)
})

const averageAmount = computed(() => {
  return filteredData.value.length > 0 ? totalAmount.value / filteredData.value.length : 0
})

// แก้ไข onMounted ให้ใช้ filteredData
onMounted(() => {
  pagination.value.total = filteredData.value.length
  
  // Debug info
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  console.log('🔍 TransferHistory - Current user:', {
    role: currentUserRole.value,
    username: currentUser.EMPNAME,
    branch: currentUser.BRN_CODE,
    dep_code: currentUser.DEP_CODE
  })
  console.log('🔍 Total data:', props.data.length)
  console.log('🔍 Filtered data:', filteredData.value.length)
})
</script>

<style scoped>
.action-buttons-horizontal {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 40px;
}

.action-btn {
  border-radius: 6px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s ease;
  font-size: 12px;
  font-weight: 600;
  padding: 0 10px;
  min-width: auto;
}

.action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.action-btn:deep(.anticon) {
  font-size: 12px;
}

.btn-text {
  white-space: nowrap;
}

/* สไตล์สำหรับปุ่ม View */
.view-btn {
  color: #0A146E;
  border-color: #0A146E;
  background: transparent;
}

.view-btn:hover:not(:disabled) {
  background-color: #0A146E;
  color: white;
  border-color: #0A146E;
}

:deep(.fullscreen-modal .ant-modal) {
  max-width: 100%;
  margin: 0;
}

:deep(.fullscreen-modal .ant-modal-content) {
  height: 100vh;
  border-radius: 0;
  display: flex;
  flex-direction: column;
}

:deep(.fullscreen-modal .ant-modal-body) {
  flex: 1;
  padding: 0;
  overflow-y: auto;
}

:deep(.transfer-details-modal .ant-modal) {
  max-width: 100% !important;
}

:deep(.transfer-details-modal .ant-modal-content) {
  border-radius: 0;
  height: 100vh;
}

.transfer-table-container {
  margin: 0 auto;
  padding: 16px;
  height: 80vh;
  min-height: 80vh;
  overflow-y: auto;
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
  font-weight: 600;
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

/* Statistics Summary */
.stats-summary {
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
}

.stat-icon.amount {
  background: linear-gradient(135deg, #00bd29 0%, #00e836 100%);
}

.stat-icon.average {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.updated {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #0A146E;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

/* Actions Card */
.actions-card {
  margin-bottom: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
}

.table-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.action-btn {
  border-radius: 8px;
  font-weight: 600;
}

.refresh-btn {
  border-color: #0A146E;
  color: #0A146E;
}

.refresh-btn:hover {
  background: #0A146E;
  color: white;
}

.export-btn {
  border-color: #00bd29;
  color: #00bd29;
}

.export-btn:hover {
  background: #00bd29;
  color: white;
}

.search-input :deep(.ant-input) {
  border-radius: 8px;
  /* border: 2px solid #e8e8e8; */
}

.search-input :deep(.ant-input):hover {
  border-color: #0A146E;
}

/* Table Card */
.table-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  flex: 1;
}

.transfer-table :deep(.ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  font-weight: 700;
  color: #0A146E;
  border-bottom: 2px solid #e8ecf7;
}

/* Custom cell styles */
.sequence-number {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-weight: 700;
  font-size: 14px;
  color: #0A146E;
  text-align: center;
  background: linear-gradient(135deg, #f0f5ff 0%, #e8ecf7 100%);
  border-radius: 8px;
  padding: 8px 4px;
  border: 2px solid rgba(10, 20, 110, 0.1);
  min-width: 40px;
}

.person-info {
  line-height: 1.3;
}

.person-name {
  font-weight: 600;
  margin-bottom: 2px;
}

.sender-name, .beneficiary-name {
  color: #0A146E;
  font-size: 13px;
}

.person-details {
  font-size: 11px;
  color: #4b5563;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.detail-separator {
  color: #d1d5db;
}

.sender-nationality, .bank-name {
  color: #6b7280;
  font-weight: 500;
}

.sender-id, .account-number {
  color: #4b5563;
}

.id-number {
  font-weight: 600;
  color: #0A146E;
}

.contact-info {
  display: flex;
  align-items: center;
  gap: 2px;
}

.contact-icon {
  font-size: 10px;
  color: #6b7280;
}

.contact-number {
  color: #4b5563;
}

.amount-info {
  line-height: 1.3;
}

.sending-amount {
  font-weight: 700;
  color: #0A146E;
  font-size: 13px;
}

.payout-amount {
  font-size: 11px;
  color: #059669;
  font-weight: 600;
}

.exchange-rate {
  font-size: 10px;
  color: #6b7280;
}

.rate-value {
  font-weight: 600;
  color: #0A146E;
}

.status-container {
  text-align: center;
}

.status-tag {
  font-weight: 600;
  border: none;
  padding: 4px 8px;
  border-radius: 8px;
  margin-bottom: 2px;
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: center;
}

.status-icon {
  font-size: 12px;
}

.request-origin {
  font-size: 10px;
  color: #6b7280;
}

.origin-value {
  font-weight: 500;
  color: #4b5563;
}

/* Empty State */
.empty-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  color: #e5e7eb;
  margin-bottom: 16px;
}

.empty-action-btn {
  border-radius: 8px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  font-weight: 600;
}

/* Responsive */
@media (max-width: 768px) {
  .transfer-table-container {
    padding: 12px;
    height: 85vh;
  }

  .table-actions {
    flex-direction: column;
    gap: 12px;
  }

  .search-input {
    width: 100% !important;
  }

  .stats-summary {
    margin-bottom: 16px;
  }

  .stat-content {
    gap: 8px;
  }

  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .stat-value {
    font-size: 16px;
  }

  .sequence-number {
    font-size: 12px;
    padding: 6px 2px;
    min-width: 35px;
  }

  .action-btn {
    font-size: 11px;
    padding: 0 8px;
    height: 28px;
  }
  
  .btn-text {
    display: none;
  }
  
  .action-btn:deep(.anticon) {
    margin-right: 0;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 20px;
  }

  .sequence-number {
    font-size: 11px;
    padding: 4px 2px;
    min-width: 30px;
  }

  .action-btn {
    font-size: 10px;
    padding: 0 6px;
    height: 26px;
  }

  .action-btn:deep(.anticon) {
    font-size: 10px;
  }
}
</style>