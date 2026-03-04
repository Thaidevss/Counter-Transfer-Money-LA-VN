<template>
  <div class="transfer-authorization-container">
    <!-- Banking Style Header -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="blue">TRANSFER MANAGEMENT1</a-tag>
          <h1 class="main-title">{{ getPageTitle() }}</h1>
          <p class="sub-title">{{ getStepText() }}</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Transfers">
            <div class="quick-stat">
              <file-text-outlined class="stat-icon" />
              <span class="stat-number">{{ visibleData.length }}</span>
            </div>
          </a-tooltip>
          
          <a-tooltip title="Total Amount">
            <div class="quick-stat">
              <euro-outlined class="stat-icon" />
              <span class="stat-number">{{ formatCurrencyShort(totalAmount) }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Refresh Button -->
          <a-button 
            @click="handleRefresh" 
            :loading="loading"
            class="refresh-btn"
            size="small"
          >
            <template #icon>
              <reload-outlined />
            </template>
            Refresh
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics Dashboard -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard" v-if="showSummary">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <file-text-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ visibleData.length }}</div>
            <div class="metric-label">Total Transfers</div>
            <div class="metric-sub">{{ getStatusText(props.status) }} status</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <euro-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrencyShort(totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ formatCurrencyShort(averageAmount) }} avg</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ getSuccessCount() }}</div>
            <div class="metric-label">Completed</div>
            <div class="metric-trend" v-if="getSuccessRate() > 0">
              <arrow-up-outlined /> {{ getSuccessRate() }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card updated">
          <div class="metric-icon">
            <clock-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ lastUpdated }}</div>
            <div class="metric-label">Last Updated</div>
            <div class="metric-sub">{{ getCurrentDate() }}</div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- Main Content Area -->
    <div class="main-content">
      <!-- Quick Actions Bar -->
      <div class="quick-actions-bar">
        <!-- ใน Template ให้เพิ่มคลาสใหม่ -->
        <a-space>
          <a-button 
            @click="handleRefresh" 
            :loading="loading"
            class="action-btn quick-action-btn refresh-btn"
            size="small"
          >
            <reload-outlined />
            Refresh Data
          </a-button>
          <a-button 
            @click="handleExport" 
            v-if="showExport"
            class="action-btn quick-action-btn export"
            :loading="exportLoading"
            :disabled="exportLoading || !visibleData.length"
            size="small"
          >
            <export-outlined />
            {{ exportLoading ? 'Exporting...' : 'Export Report' }}
          </a-button>
        </a-space>
        
        <!-- Search and Filter -->
        <div class="filter-section">
          <a-input-search
            v-model:value="searchText"
            placeholder="Search transfer reference, sender, or beneficiary..."
            style="width: 280px"
            @search="handleSearch"
            allow-clear
            size="small"
            class="transfer-search"
          >
            <template #prefix>
              <search-outlined />
            </template>
          </a-input-search>
        </div>
      </div>

      <!-- Transfer Table -->
      <div class="transfer-table-container">
        <a-table
          :data-source="filteredDataWithIndex"
          :columns="columns"
          :loading="loading"
          :pagination="pagination"
          row-key="TRANSACTION_REF"
          size="small"
          :scroll="{ x: '100%' }"
          class="banking-table"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <!-- No. -->
            <template v-if="column.key === 'index'">
              <div class="sequence-number">
                {{ record.index }}
              </div>
            </template>

            <!-- Transaction Reference -->
            <template v-if="column.key === 'transactionRef'">
              <div class="batch-id-cell">
                <div class="batch-id-code">{{ record.TRANSACTION_REF || record.transaction_ref }}</div>
                <div class="batch-meta">
                  <span class="batch-creator">{{ record.CREATE_BY || 'N/A' }}</span>
                  <span class="batch-date">{{ formatDateShort(record.CREATE_DATE || record.createdAt) }}</span>
                </div>
              </div>
            </template>

            <!-- Sender Info -->
            <template v-if="column.key === 'sender_info'">
              <div class="person-info">
                <div class="person-name sender-name">{{ record.SENDER_NAME || record.Sender_name }}</div>
                <div class="person-details">
                  <span class="sender-id">
                    {{ formatIdType(record.SENDER_IDENTITY_TYPE) }}: {{ record.SENDER_IDENTITY_NO }}
                  </span>
                </div>
              </div>
            </template>

            <!-- Beneficiary Info -->
            <template v-if="column.key === 'beneficiary_info'">
              <div class="person-info">
                <div class="person-name beneficiary-name">{{ record.ACCOUNT_NAME || record.Receiver_name }}</div>
                <div class="person-details">
                  <span class="bank-name">{{ getBankName(record.BANK_CODE) }}</span>
                  <span class="account-number">{{ record.ACCOUNT_NO }}</span>
                </div>
              </div>
            </template>

            <!-- Amount -->
            <template v-if="column.key === 'amount'">
              <div class="amount-cell">
                <div class="amount-main">{{ formatCurrencyShort(record.SENDING_AMOUNT) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.SENDING_CURRENCY || 'VND' }}</span>
                  <span class="exchange">≈ {{ formatCurrencyShort(record.PAYOUT_AMOUNT) }} {{ record.PAYOUT_CURRENCY }}</span>
                </div>
              </div>
            </template>

            <!-- Status -->
            <template v-if="column.key === 'status'">
              <div class="status-cell">
                <a-tag :color="getStatusColor(record.status)" class="status-tag" size="small">
                  <component :is="getStatusIcon(record.status)" />
                  {{ getStatusText(record.status) }}
                </a-tag>
                <div v-if="record.processedAt" class="auth-info">
                  <div class="auth-time">{{ formatTimeShort(record.processedAt) }}</div>
                </div>
              </div>
            </template>

            <!-- Actions -->
            <template v-if="column.key === 'actions'">
              <div class="action-buttons">
                <!-- View Details -->
                <a-tooltip title="View Details">
                  <a-button 
                    size="small" 
                    type="link"
                    @click="handleViewDetails(record)"
                    class="action-btn view"
                  >
                    <eye-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Edit Button -->
                <a-tooltip title="Edit Transfer">
                  <a-button
                    size="small"
                    type="link"
                    @click="handleEdit(record)"
                    :disabled="isEditDisabled(record)"
                    class="action-btn edit"
                  >
                    <edit-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Delete Button -->
                <a-tooltip title="Delete Transfer">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleDelete(record)"
                    :disabled="isDeleteDisabled(record)"
                    class="action-btn delete"
                  >
                    <delete-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Approve Level 1 -->
                <a-tooltip 
                  title="Authorize Level 1"
                  v-if="showApproveL1(record)"
                >
                  <a-button
                    size="small"
                    :type="record.status === 'pending' ? 'primary' : 'default'"
                    @click="handleApproveLevel1(record)"
                    :disabled="isApproveL1Disabled(record) || isLoading(record, 'level1')"
                    :loading="isLoading(record, 'level1')"
                    class="action-btn authorize"
                  >
                    <check-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Approve Level 2 -->
                <a-tooltip 
                  title="Authorize Level 2"
                  v-if="showApproveL2(record)"
                >
                  <a-button
                    size="small"
                    :type="record.status === 'authorized_level1' ? 'primary' : 'default'"
                    @click="handleApproveLevel2(record)"
                    :disabled="isApproveL2Disabled(record) || isLoading(record, 'level2')"
                    :loading="isLoading(record, 'level2')"
                    class="action-btn authorize-l2"
                  >
                    <safety-certificate-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Reject Button -->
                <a-tooltip title="Reject Transfer" v-if="showRejectButton(record)">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleReject(record)"
                    :disabled="isLoading(record, 'reject')"
                    :loading="isLoading(record, 'reject')"
                    class="action-btn reject"
                  >
                    <close-outlined />
                  </a-button>
                </a-tooltip>
              </div>
            </template>
          </template>

          <!-- Empty State -->
          <template #emptyText>
            <div class="empty-state">
              <file-search-outlined class="empty-icon" />
              <div class="empty-text">
                <h3>{{ emptyDescription }}</h3>
                <p v-if="searchText">
                  No transfers found matching "{{ searchText }}"
                </p>
                <p v-else>
                  <a-button type="primary" @click="handleEmptyAction" class="empty-action-btn" size="small">
                    {{ emptyActionText }}
                  </a-button>
                </p>
              </div>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Transfer Details Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="`Transfer Details - ${selectedTransfer?.TRANSACTION_REF || ''}`"
      width="900px"
      :footer="null"
      class="transfer-details-modal"
      centered
    >
      <TransferDetails :transfer="selectedTransfer" v-if="selectedTransfer" />
    </a-modal>

    <!-- Delete Confirmation Modal -->
    <a-modal
      v-model:open="deleteModalVisible"
      title="Confirm Delete"
      @ok="confirmDelete"
      @cancel="cancelDelete"
      :confirm-loading="deleteLoading"
      ok-text="Delete"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedTransfer" class="delete-modal-content">
        <p>Are you sure you want to delete transfer <strong>{{ selectedTransfer.TRANSACTION_REF }}</strong>?</p>
        <p class="delete-warning">This action cannot be undone.</p>
      </div>
    </a-modal>

    <!-- Reject Confirmation Modal -->
    <a-modal
      v-model:open="rejectModalVisible"
      title="Reject Transfer"
      @ok="confirmReject"
      @cancel="cancelReject"
      :confirm-loading="rejectLoading"
      ok-text="Reject"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedTransfer" class="reject-modal-content">
        <p>Are you sure you want to reject transfer <strong>{{ selectedTransfer.TRANSACTION_REF }}</strong>?</p>
        
        <div class="reject-reason-section">
          <label for="reject-reason" class="reason-label">Rejection Reason:</label>
          <a-textarea
            id="reject-reason"
            v-model:value="rejectReason"
            placeholder="Please provide the reason for rejection..."
            :rows="4"
            :maxlength="500"
            show-count
            class="reject-reason-input"
          />
        </div>
        
        <p class="reject-warning">This action cannot be undone.</p>
      </div>
    </a-modal>

    <!-- Error Modal -->
    <a-modal
      v-model:open="errorModalVisible"
      :title="errorModalData.title"
      width="500px"
      :footer="null"
      class="error-modal"
      centered
    >
      <div class="error-modal-content">
        <div class="error-icon">
          <close-circle-outlined />
        </div>
        <div class="error-message">
          <p class="error-title">{{ errorModalData.message }}</p>
          <div v-if="errorModalData.details" class="error-details">
            <a-collapse>
              <a-collapse-panel key="1" header="Error Details">
                <div class="details-content">
                  <div class="detail-item">
                    <span class="detail-label">Error Code:</span>
                    <span class="detail-value">{{ errorModalData.details.response_code }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Message:</span>
                    <span class="detail-value">{{ errorModalData.details.response_message }}</span>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </div>
        </div>
        <div class="error-actions">
          <a-button type="primary" @click="errorModalVisible = false" class="close-error-btn">
            Close
          </a-button>
        </div>
      </div>
    </a-modal>

    <!-- Success Modal -->
    <a-modal
      v-model:open="successModalVisible"
      :title="successModalData.title"
      width="500px"
      :footer="null"
      class="success-modal"
      centered
    >
      <div class="success-modal-content">
        <div class="success-icon">
          <check-circle-outlined />
        </div>
        <div class="success-message">
          <p class="success-title">{{ successModalData.message }}</p>
          <div v-if="successModalData.details" class="success-details">
            <a-collapse>
              <a-collapse-panel key="1" header="Transaction Details">
                <div class="details-content">
                  <div class="detail-item">
                    <span class="detail-label">Reference:</span>
                    <span class="detail-value">{{ successModalData.transactionRef }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Status:</span>
                    <a-tag color="green" class="status-tag">Success</a-tag>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </div>
        </div>
        <div class="success-actions">
          <a-button type="primary" @click="closeSuccessModal" class="close-success-btn">
            Close
          </a-button>
          <a-button @click="refreshAfterSuccess" class="refresh-success-btn">
            <reload-outlined />
            Refresh
          </a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import {
  EyeOutlined,
  CloseOutlined,
  CheckOutlined,
  ReloadOutlined,
  ExportOutlined,
  FileTextOutlined,
  EuroOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SafetyCertificateOutlined,
  DeleteOutlined,
  SearchOutlined,
  EditOutlined,
  ArrowUpOutlined,
  FileSearchOutlined
} from '@ant-design/icons-vue'
import { useBankStore } from '../../stores/bank'
import TransferDetails from './TransferDetails.vue'
import { useTransferStore } from '../../stores/transfer'
import { exportTransfersToExcel } from '../../utils/excelExport'

const transferStore = useTransferStore()
const exportLoading = ref(false)

const approveLoading = ref({
  level1: {},
  level2: {},
  reject: {}
})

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
    default: 'pending'
  }
})

const emit = defineEmits([
  'refresh', 
  'approve-level1', 
  'approve-level2', 
  'reject', 
  'cancel', 
  'resubmit',
  'edit',
  'delete'
])

const router = useRouter()
const bankStore = useBankStore()
const searchText = ref('')
const modalVisible = ref(false)
const selectedTransfer = ref(null)
const deleteModalVisible = ref(false)
const deleteLoading = ref(false)
const rejectModalVisible = ref(false)
const rejectReason = ref('')
const rejectLoading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 12,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transfers`,
  size: 'small'
})

const errorModalVisible = ref(false)
const errorModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: ''
})

const successModalVisible = ref(false)
const successModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  bankResponse: null
})

function startLoading(record, type) {
  const ref = getTransactionRef(record)
  if (ref) {
    approveLoading.value[type][ref] = true
  }
}

function stopLoading(record, type) {
  const ref = getTransactionRef(record)
  if (ref) {
    approveLoading.value[type][ref] = false
  }
}

function isLoading(record, type) {
  const ref = getTransactionRef(record)
  return !!approveLoading.value[type][ref]
}

function getTransactionRef(record) {
  return record.TRANSACTION_REF || record.transaction_ref || record.id
}

const currentUserRole = computed(() => {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    return user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
  } catch (error) {
    return 'maker'
  }
})

const isChecker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'checker' || role === 'approver'
})

const isMaker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'maker' || role === 'operator'
})

function showApproveL1(record) {
  return isChecker.value && record.status === 'pending'
}

function isApproveL1Disabled(record) {
  return record.status === 'authorized_level1'
}

function showApproveL2(record) {
  return isChecker.value && record.status === 'authorized_level1'
}

function isApproveL2Disabled(record) {
  return record.status === 'authorized_level2'
}

function showRejectButton(record) {
  return isChecker.value && (record.status === 'pending' || record.status === 'authorized_level1')
}

function isEditDisabled(record) {
  return record.status === 'authorized_level1' || record.status === 'authorized_level2'
}

function isDeleteDisabled(record) {
  return record.status === 'authorized_level1' || record.status === 'authorized_level2'
}

const specialDepCode = import.meta.env.VITE_SPECIAL_DEP_CODE
const visibleData = computed(() => {
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  const currentUsername = currentUser.EMPNAME || currentUser.USERAD || 'TELLER'
  const currentBranch = currentUser.BRN_CODE
  const currentDepCode = currentUser.DEP_CODE || ''
  
  if (isMaker.value) {
    return props.data.filter(item => {
      const createdBy = item.CREATE_BY || ''
      return createdBy.includes(currentUsername) && createdBy.includes(currentBranch)
    })
  } else if (isChecker.value) {
    if (currentDepCode === specialDepCode) {
      return props.data
    }
    
    return props.data.filter(item => {
      const createdBy = item.CREATE_BY || ''
      const hasBranchInCreatedBy = createdBy.includes(currentBranch)
      
      const itemBranch = item.BRN_CODE || item.branch_code || ''
      const hasBranchField = itemBranch === currentBranch
      
      const makerBranch = item.MAKER_BRN_CODE || item.maker_branch || ''
      const hasMakerBranch = makerBranch === currentBranch
      
      return hasBranchInCreatedBy || hasBranchField || hasMakerBranch
    })
  }
  
  return []
})

function getPageTitle() {
  const titles = {
    'pending': 'Review Pending Transfers',
    'authorized_level1': 'Authorized Level 1 Transfers',
    'authorized_level2': 'Authorized Level 2 Transfers',
    'processing': 'Processing Transfers',
    'success': 'Completed Transfers',
    'failed': 'Failed Transfers',
    'rejected': 'Rejected Transfers',
    'deleted': 'Deleted Transfers'
  }
  return titles[props.status] || 'Transfer Management'
}

function getStepText() {
  const texts = {
    'pending': 'Monitor and authorize individual transfers with detailed information',
    'authorized_level1': 'Review transfers authorized at level 1',
    'authorized_level2': 'Review transfers authorized at level 2',
    'processing': 'Track transfer processing progress and results',
    'success': 'View completed transfer history',
    'failed': 'Review failed transfers and error details',
    'rejected': 'Review rejected transfers and reasons',
    'deleted': 'View deleted transfer records'
  }
  return texts[props.status] || 'Individual transfer management'
}

function getStatusText(status) {
  const texts = {
    'pending': 'Pending',
    'authorized_level1': 'Authorized L1',
    'authorized_level2': 'Authorized L2',
    'processing': 'Processing',
    'success': 'Success',
    'failed': 'Failed',
    'rejected': 'Rejected',
    'deleted': 'Deleted'
  }
  return texts[status] || status
}

const showSummary = computed(() => visibleData.value.length >= 0)
const showExport = computed(() => visibleData.value.length >= 0)

const totalAmount = computed(() => {
  return visibleData.value.reduce((sum, item) => sum + parseFloat(item.SENDING_AMOUNT || 0), 0)
})

const averageAmount = computed(() => {
  return visibleData.value.length > 0 ? totalAmount.value / visibleData.value.length : 0
})

const lastUpdated = computed(() => {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
})

const getCurrentDate = () => {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const getSuccessCount = () => {
  return visibleData.value.filter(item => item.status === 'success').length
}

const getSuccessRate = () => {
  if (visibleData.value.length === 0) return 0
  return Math.round((getSuccessCount() / visibleData.value.length) * 100)
}

const emptyDescription = computed(() => {
  const descriptions = {
    'pending': 'No pending transfers',
    'authorized_level1': 'No level 1 authorized transfers',
    'authorized_level2': 'No level 2 authorized transfers',
    'processing': 'No processing transfers',
    'success': 'No completed transfers',
    'failed': 'No failed transfers',
    'rejected': 'No rejected transfers',
    'deleted': 'No deleted transfers'
  }
  return descriptions[props.status] || 'No transfers found'
})

const emptyActionText = computed(() => {
  return 'Create New Transfer'
})

// Table Columns
const columns = computed(() => [
  {
    title: 'No.',
    key: 'index',
    width: 60,
    fixed: 'left',
    align: 'center'
  },
  {
    title: 'Reference',
    key: 'transactionRef',
    width: 180,
  },
  {
    title: 'Sender',
    key: 'sender_info',
    width: 200,
  },
  {
    title: 'Beneficiary',
    key: 'beneficiary_info',
    width: 200,
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 140,
    sorter: (a, b) => (a.SENDING_AMOUNT || 0) - (b.SENDING_AMOUNT || 0)
  },
  {
    title: 'Status',
    key: 'status',
    width: 120,
    filters: [
      { text: 'Pending', value: 'pending' },
      { text: 'Auth L1', value: 'authorized_level1' },
      { text: 'Auth L2', value: 'authorized_level2' },
      { text: 'Processing', value: 'processing' },
      { text: 'Success', value: 'success' },
      { text: 'Failed', value: 'failed' },
      { text: 'Rejected', value: 'rejected' },
      { text: 'Deleted', value: 'Deleted' }
    ]
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 180,
    fixed: 'right'
  }
])

const filteredData = computed(() => {
  if (!searchText.value) return visibleData.value

  const search = searchText.value.toLowerCase()
  return visibleData.value.filter(item =>
    (item.TRANSACTION_REF && item.TRANSACTION_REF.toLowerCase().includes(search)) ||
    (item.SENDER_NAME && item.SENDER_NAME.toLowerCase().includes(search)) ||
    (item.ACCOUNT_NAME && item.ACCOUNT_NAME.toLowerCase().includes(search)) ||
    (item.ACCOUNT_NO && item.ACCOUNT_NO.includes(search)) ||
    (item.CREATE_BY && item.CREATE_BY.toLowerCase().includes(search))
  )
})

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
    'ID': 'ID',
    'PP': 'Passport',
    'DL': 'License'
  }
  return types[idType] || idType
}

function formatCurrencyShort(amount) {
  if (!amount && amount !== 0) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return '0'
  
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(2) + 'B'
  } else if (num >= 1000000) {
    return (num / 1000000).toFixed(2) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

function formatDateShort(dateString) {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch (error) {
    return dateString
  }
}

function formatTimeShort(dateString) {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } catch (error) {
    return ''
  }
}

function getStatusColor(status) {
  const colors = {
    'pending': 'orange',
    'authorized_level1': 'blue',
    'authorized_level2': 'purple',
    'processing': 'blue',
    'success': 'green',
    'failed': 'red',
    'rejected': 'red',
    'deleted': 'default'
  }
  return colors[status] || 'default'
}

function getStatusIcon(status) {
  const icons = {
    'pending': ClockCircleOutlined,
    'authorized_level1': CheckCircleOutlined,
    'authorized_level2': SafetyCertificateOutlined,
    'processing': ClockCircleOutlined,
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'rejected': CloseCircleOutlined,
    'deleted': DeleteOutlined
  }
  return icons[status] || ClockCircleOutlined
}

function handleRefresh() {
  emit('refresh')
}

async function handleExport() {
  try {
    exportLoading.value = true
    
    if (!visibleData.value || visibleData.value.length === 0) {
      message.warning('No data available for export')
      return
    }
    
    const fileName = `transfer_${props.status.toLowerCase()}_${new Date().toISOString().split('T')[0]}`
    const success = exportTransfersToExcel(visibleData.value, fileName)
    
    if (success) {
      message.success(`Exported ${visibleData.value.length} transfers`)
    } else {
      message.error('Failed to export. Please try again.')
    }
    
  } catch (error) {
    console.error('Export error:', error)
    message.error('Export failed. Please try again.')
  } finally {
    exportLoading.value = false
  }
}

function handleSearch() {
  pagination.value.current = 1
}

function handleTableChange(pag) {
  pagination.value = { ...pagination.value, ...pag }
}

function handleViewDetails(record) {
  selectedTransfer.value = record
  modalVisible.value = true
}

function handleEdit(record) {
  router.push(`/transfer/edit/${record.TRANSACTION_REF || record.id}`)
  emit('edit', record)
}

async function handleApproveLevel1(record) {
  try {
    startLoading(record, 'level1')
    
    const response = await transferStore.approveLevel1(record.TRANSACTION_REF)
    
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      if (bankResponse.response_code === '000') {
        showSuccessModal(
          'Approval Successful',
          `Transfer ${record.TRANSACTION_REF} authorized successfully`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved`)
      }
    } else {
      message.success(`Transfer ${record.TRANSACTION_REF} approved`)
    }
    
    emit('refresh')
    
  } catch (error) {
    console.error('Approve Level 1 failed:', error)
    
    showErrorModal(
      'Approval Failed',
      `Failed to approve transfer: ${record.TRANSACTION_REF}`,
      error,
      record.TRANSACTION_REF
    )
    
  } finally {
    stopLoading(record, 'level1')
  }
}

async function handleApproveLevel2(record) {
  try {
    startLoading(record, 'level2')
    
    const response = await transferStore.approveLevel2(record.TRANSACTION_REF)
    
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      if (bankResponse.response_code === '000') {
        showSuccessModal(
          'Approval Successful',
          `Transfer ${record.TRANSACTION_REF} approved successfully`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved`)
      }
    } else {
      message.success(`Transfer ${record.TRANSACTION_REF} approved`)
    }
    
    emit('refresh')
    
  } catch (error) {
    console.error('Approve Level 2 failed:', error)
    
    showErrorModal(
      'Approval Failed',
      `Failed to approve transfer: ${record.TRANSACTION_REF}`,
      error,
      record.TRANSACTION_REF
    )
    
  } finally {
    stopLoading(record, 'level2')
  }
}

function showSuccessModal(title, message, details = null, transactionRef = '', bankResponse = null) {
  successModalData.value = {
    title: title || 'Success',
    message: message || 'Operation completed successfully',
    details: details,
    transactionRef: transactionRef,
    bankResponse: bankResponse
  }
  
  successModalVisible.value = true
}

function closeSuccessModal() {
  successModalVisible.value = false
}

function refreshAfterSuccess() {
  successModalVisible.value = false
  emit('refresh')
}

function showErrorModal(title, message, error, transactionRef) {
  let apiResponse = null
  let errorMessage = message
  
  if (error.apiResponse) {
    apiResponse = error.apiResponse
  }
  else if (error.statusCode === 400) {
    apiResponse = error
  }
  else if (error.response?.data) {
    apiResponse = error.response.data
  }
  else if (error.data?.statusCode === 400) {
    apiResponse = error.data
  }
  
  let errorCode = 'UNKNOWN'
  let bankResponse = null
  
  if (apiResponse) {
    errorCode = apiResponse.error || 'UNKNOWN'
    errorMessage = apiResponse.message || message
    bankResponse = apiResponse.data?.bank_response
  } else {
    errorMessage = error.message || message
  }
  
  const errorDetails = {
    response_code: errorCode,
    response_time: bankResponse?.response_time || new Date().toISOString(),
    response_id: bankResponse?.response_id || 
                apiResponse?.data?.TRANSACTION_REF || 
                `RES_${Date.now()}`,
    response_message: bankResponse?.response_message || errorMessage
  }

  if (bankResponse) {
    Object.assign(errorDetails, bankResponse)
  }

  const finalTransactionRef = transactionRef || apiResponse?.data?.TRANSACTION_REF
  
  errorModalData.value = {
    title: title || 'Error',
    message: errorMessage,
    details: errorDetails,
    transactionRef: finalTransactionRef
  }
  
  errorModalVisible.value = true
}

function formatDateTime(dateTimeString) {
  if (!dateTimeString) return 'N/A'
  
  try {
    const date = new Date(dateTimeString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateTimeString
  }
}

async function handleReject(record) {
  try {
    selectedTransfer.value = record
    rejectReason.value = ''
    rejectModalVisible.value = true
  } catch (error) {
    console.error('Error opening reject modal:', error)
  }
}

async function confirmReject() {
  if (!selectedTransfer.value || !rejectReason.value.trim()) {
    message.warning('Please provide a rejection reason')
    return
  }

  rejectLoading.value = true

  try {
    const transactionRef = getTransactionRef(selectedTransfer.value)

    if (!transactionRef) {
      throw new Error('Transaction reference not found')
    }

    await transferStore.rejectTransfer(transactionRef, rejectReason.value.trim())
    
    message.success(`Transfer ${transactionRef} rejected successfully`)
    
    rejectModalVisible.value = false
    selectedTransfer.value = null
    rejectReason.value = ''
    
    emit('refresh')
    
  } catch (error) {
    console.error('Reject failed:', error)
    message.error(`Reject failed: ${error.message}`)
  } finally {
    rejectLoading.value = false
  }
}

function cancelReject() {
  rejectModalVisible.value = false
  selectedTransfer.value = null
  rejectReason.value = ''
}

async function confirmDelete() {
  if (!selectedTransfer.value) {
    message.error('No transfer selected for deletion')
    return
  }
  
  deleteLoading.value = true

  try {
    const transactionRef = getTransactionRef(selectedTransfer.value)

    if (!transactionRef) {
      throw new Error('Transaction reference not found')
    }

    await transferStore.deleteTransfers(transactionRef)

    message.success(`Transfer ${transactionRef} deleted successfully`)

    deleteModalVisible.value = false
    selectedTransfer.value = null

    emit('delete', { transactionRef })
    emit('refresh')

  } catch (err) {
    console.error('Delete failed:', err)
    const errorMessage = err.message || 'Failed to delete transfer'
    message.error(errorMessage)
    
  } finally {
    deleteLoading.value = false
  }
}

function handleDelete(record) {
  const transactionRef = getTransactionRef(record)

  if (!transactionRef) {
    message.error('Cannot delete: Transaction reference not found')
    return
  }
  
  selectedTransfer.value = record
  deleteModalVisible.value = true
}

function cancelDelete() {
  deleteModalVisible.value = false
  selectedTransfer.value = null
}

function handleEmptyAction() {
  router.push('/transfer/create')
}

onMounted(() => {
  pagination.value.total = filteredData.value.length
})
</script>

<style scoped>
/*  CSS  quick-action-btn */
.quick-action-btn {
  height: 30px !important;
  padding: 0 12px !important;
  min-width: auto !important;
  width: auto !important;
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  font-weight: 600;
  font-size: 12px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.quick-action-btn.refresh-btn {
  background: white;
  color: #0A146E;
  border-color: #0A146E;
}

.quick-action-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.quick-actions-bar .action-btn {
  width: auto !important;
  height: 30px !important;
  padding: 0 12px !important;
}
/* Banking Professional Theme */
.transfer-authorization-container {
  padding: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif;
}

/* Banking Header */
.banking-header {
  background: linear-gradient(135deg, #0A146E 0%, #1a237e 100%);
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  color: white;
  box-shadow: 0 4px 20px rgba(10, 20, 110, 0.15);
}

.header-left {
  flex: 1;
}

.module-tag {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 4px 0;
  color: white;
  letter-spacing: -0.3px;
}

.sub-title {
  font-size: 13px;
  opacity: 0.9;
  margin: 0;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-controls {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.quick-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  cursor: default;
}

.quick-stat .stat-icon {
  font-size: 14px;
  opacity: 0.9;
}

.quick-stat .stat-number {
  font-weight: 700;
  font-size: 14px;
}

.divider {
  height: 20px;
  border-left: 1px solid rgba(255, 255, 255, 0.3);
  margin: 0 8px;
}

.refresh-btn {
  background: white;
  color: #0A146E;
  border: 1px solid white;
  font-weight: 600;
  padding: 4px 12px;
  height: 28px;
}

.refresh-btn:hover {
  background: #f8fafc;
  color: #0A146E;
  border-color: white;
}

/* Metrics Dashboard */
.metrics-dashboard {
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.04);
  transition: all 0.3s ease;
  height: 100%;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(10, 20, 110, 0.12);
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.metric-card.info .metric-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.metric-card.total .metric-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.metric-card.success .metric-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.metric-card.updated .metric-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-bottom: 2px;
}

.metric-trend {
  font-size: 11px;
  font-weight: 600;
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 2px;
}

.metric-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

/* Main Content */
.main-content {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
}

.quick-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.action-btn {
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  height: 30px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.action-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.action-btn.export:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.transfer-search {
  font-size: 12px;
}

/* Transfer Table */
.transfer-table-container {
  overflow-x: auto;
}

.banking-table {
  font-size: 12px;
}

:deep(.banking-table .ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  color: #1e293b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e2e8f0;
  padding: 10px 12px;
  white-space: nowrap;
}

:deep(.banking-table .ant-table-tbody > tr > td) {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.2s ease;
}

:deep(.banking-table .ant-table-tbody > tr:hover > td) {
  background: #f8fafc !important;
}

/* Cell Styles */
.sequence-number {
  text-align: center;
  font-weight: 600;
  color: #64748b;
  font-size: 12px;
  background: linear-gradient(135deg, #f0f5ff 0%, #e8ecf7 100%);
  border-radius: 6px;
  padding: 4px;
  border: 1px solid rgba(10, 20, 110, 0.1);
  min-width: 32px;
}

.batch-id-cell {
  line-height: 1.2;
}

.batch-id-code {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #0A146E;
  margin-bottom: 2px;
}

.batch-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.batch-creator {
  font-size: 11px;
  color: #475569;
  font-weight: 500;
}

.batch-date {
  font-size: 10px;
  color: #94a3b8;
}

.person-info {
  line-height: 1.3;
}

.person-name {
  font-weight: 600;
  font-size: 12px;
  margin-bottom: 2px;
  color: #0A146E;
}

.person-details {
  font-size: 10px;
  color: #64748b;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sender-id, .bank-name, .account-number {
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 2px;
  display: inline-block;
}

.amount-cell {
  line-height: 1.2;
}

.amount-main {
  font-size: 13px;
  font-weight: 700;
  color: #0A146E;
  margin-bottom: 2px;
}

.amount-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10px;
  color: #64748b;
}

.currency {
  font-weight: 600;
}

.exchange {
  color: #059669;
  font-weight: 500;
}

.status-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-tag {
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
  font-size: 10px;
}

.auth-info {
  font-size: 10px;
}

.auth-time {
  color: #64748b;
  margin-bottom: 1px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.action-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.1);
}

.action-btn.view:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #eff6ff;
}

.action-btn.edit:hover {
  border-color: #f59e0b;
  color: #f59e0b;
  background: #fef3c7;
}

.action-btn.delete:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: #fef2f2;
}

.action-btn.authorize:hover {
  border-color: #10b981;
  color: #10b981;
  background: #f0fdf4;
}

.action-btn.authorize-l2:hover {
  border-color: #8b5cf6;
  color: #8b5cf6;
  background: #f5f3ff;
}

.action-btn.reject:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: #fef2f2;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  color: #cbd5e1;
  margin-bottom: 16px;
}

.empty-text h3 {
  color: #64748b;
  font-size: 16px;
  margin-bottom: 8px;
}

.empty-text p {
  color: #94a3b8;
  font-size: 13px;
  margin: 0;
}

.empty-action-btn {
  margin-top: 16px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
}

.empty-action-btn:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

/* Modal Styles */
.transfer-details-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.transfer-details-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
}

.transfer-details-modal :deep(.ant-modal-title) {
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.delete-modal-content,
.reject-modal-content {
  padding: 8px 0;
}

.delete-warning,
.reject-warning {
  color: #dc2626;
  font-size: 11px;
  font-weight: 600;
  margin-top: 8px;
}

.reason-label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: #0A146E;
}

.reject-reason-input {
  margin-bottom: 12px;
}

/* Error Modal */
.error-modal :deep(.ant-modal-content),
.success-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.error-modal-content,
.success-modal-content {
  padding: 20px;
  text-align: center;
}

.error-icon,
.success-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-icon {
  color: #dc2626;
}

.success-icon {
  color: #10b981;
}

.error-title,
.success-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1e293b;
}

.error-message,
.success-message {
  margin-bottom: 20px;
}

.error-details,
.success-details {
  margin-top: 16px;
}

.details-content {
  text-align: left;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #f1f5f9;
}

.detail-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.detail-value {
  font-size: 12px;
  color: #1e293b;
  font-weight: 500;
}

.error-actions,
.success-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 20px;
}

.close-error-btn,
.close-success-btn {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
}

.refresh-success-btn {
  border-color: #0A146E;
  color: #0A146E;
}

/* Responsive Design */
@media (max-width: 768px) {
  .transfer-authorization-container {
    padding: 12px;
  }
  
  .banking-header {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }
  
  .header-controls {
    flex-wrap: wrap;
  }
  
  .main-title {
    font-size: 20px;
  }
  
  .sub-title {
    font-size: 12px;
  }
  
  .metrics-dashboard {
    gap: 12px;
  }
  
  .metric-card {
    padding: 12px;
  }
  
  .metric-icon {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
  
  .metric-value {
    font-size: 20px;
  }
  
  .quick-actions-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .action-buttons {
    justify-content: center;
  }
  
  .filter-section {
    width: 100%;
  }
  
  .transfer-search {
    width: 100% !important;
  }
  
  .action-btn {
    width: 26px;
    height: 26px;
  }
}

@media (max-width: 480px) {
  .transfer-authorization-container {
    padding: 8px;
  }
  
  .main-title {
    font-size: 18px;
  }
  
  .metric-value {
    font-size: 18px;
  }
  
  .batch-id-code {
    font-size: 10px;
  }
  
  .amount-main {
    font-size: 12px;
  }
  
  .action-btn {
    width: 24px;
    height: 24px;
  }
}
</style>