<template>
  <div class="transfer-authorization-container">
    <BankingProgressModal
    v-if="showProgress"
    :message="progressData.message"
    :description="progressData.description"
    :steps="progressData.steps"
    :percentage="progressData.percentage"
    :time="progressData.time"
    @complete="hideProgress"
    @hide="hideProgress"
  />

  <BankingSuccessModal
    v-model:open="successModalVisible"
    :title="successModalData.title"
    :message="successModalData.message"
    :details="successModalData.details"
    :transaction-ref="successModalData.transactionRef"
    :bank-response="successModalData.bankResponse"
    @confirm="closeSuccessModal"
    @refresh="refreshAfterSuccess"
  />

  <BankingErrorModal
    v-model:open="errorModalVisible"
    :title="errorModalData.title"
    :message="errorModalData.message"
    :details="errorModalData.details"
    :transaction-ref="errorModalData.transactionRef"
    :retry-action="errorModalData.retryAction"
    @close="handleErrorClose"
    @retry="handleErrorRetry"
  />
    <!-- Progress Overlay - Banking Professional Style -->
    <div class="banking-progress-overlay" v-if="showProgress">
      <div class="progress-content">
        <div class="progress-header">
          <div class="progress-title">
            <a-tag class="progress-tag" color="blue">PROCESSING</a-tag>
            <h3 class="progress-message">{{ progressMessage }}</h3>
          </div>
          <div class="progress-stats">
            <div class="progress-stat">
              <clock-circle-outlined class="stat-icon" />
              <span class="stat-text">{{ progressTime }}</span>
            </div>
          </div>
        </div>
        
        <p class="progress-description">{{ progressDescription }}</p>
        
        <!-- Progress Steps -->
        <div class="progress-steps-container" v-if="progressSteps.length > 0">
          <div 
            v-for="(step, index) in progressSteps" 
            :key="index"
            :class="['progress-step', { 
              'processing': step.status === 'processing', 
              'completed': step.status === 'completed',
              'pending': step.status === 'pending'
            }]"
          >
            <div class="step-indicator">
              <span v-if="step.status === 'completed'" class="step-completed">✓</span>
              <span v-else-if="step.status === 'processing'" class="step-processing">
                <div class="processing-spinner"></div>
              </span>
              <span v-else class="step-pending">{{ index + 1 }}</span>
            </div>
            <div class="step-content">
              <div class="step-label">{{ step.label }}</div>
              <div class="step-time" v-if="step.time">{{ step.time }}</div>
            </div>
          </div>
        </div>
        
        <!-- Progress Bar -->
        <div class="progress-bar-container" v-if="progressPercentage > 0">
          <div class="progress-bar-info">
            <span class="progress-label">Processing Progress</span>
            <span class="progress-percentage">{{ progressPercentage }}%</span>
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: progressPercentage + '%' }"
            ></div>
          </div>
          <div class="progress-time-remaining" v-if="progressPercentage < 100">
            Estimated time remaining: {{ getEstimatedTimeRemaining() }}
          </div>
        </div>
        
        <div class="progress-actions" v-if="progressPercentage === 100">
          <a-button type="primary" @click="hideProgress" class="progress-complete-btn">
            <check-outlined />
            Complete
          </a-button>
        </div>
      </div>
    </div>

    <!-- Banking Style Header -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="blue">TRANSFER MANAGEMENT</a-tag>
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

    <!-- Error Modal - Banking Professional Style -->
    <a-modal
      v-model:open="errorModalVisible"
      :title="errorModalData.title"
      width="500px"
      :footer="null"
      class="banking-error-modal"
      centered
      :closable="true"
      :mask-closable="false"
    >
      <div class="error-modal-content">
        <div class="error-header">
          <div class="error-icon">
            <close-circle-outlined />
          </div>
          <div class="error-title-section">
            <h3 class="error-title">{{ errorModalData.title }}</h3>
            <p class="error-subtitle">{{ errorModalData.message }}</p>
          </div>
        </div>
        
        <div class="error-details" v-if="errorModalData.details">
          <a-card class="error-card" size="small">
            <div class="error-code-display">
              <span class="error-code-label">Error Code:</span>
              <a-tag color="red" class="error-code">{{ errorModalData.details.response_code }}</a-tag>
            </div>
            
            <a-collapse :bordered="false" class="error-collapse">
              <a-collapse-panel key="1" header="Detailed Information">
                <div class="details-grid">
                  <div class="detail-item">
                    <span class="detail-label">Transaction Ref:</span>
                    <span class="detail-value">{{ errorModalData.transactionRef }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Error Message:</span>
                    <span class="detail-value error-message">{{ errorModalData.details.response_message }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Error Time:</span>
                    <span class="detail-value">{{ formatDateTime(errorModalData.details.response_time) }}</span>
                  </div>
                  <div class="detail-item" v-if="errorModalData.details.response_id">
                    <span class="detail-label">Reference ID:</span>
                    <span class="detail-value">{{ errorModalData.details.response_id }}</span>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </a-card>
        </div>
        
        <div class="error-actions">
          <a-button 
            type="primary" 
            @click="handleErrorClose"
            class="close-error-btn"
            size="middle"
          >
            <close-outlined />
            Close
          </a-button>
          <a-button 
            @click="handleErrorRetry"
            v-if="errorModalData.retryAction"
            class="retry-error-btn"
            size="middle"
          >
            <reload-outlined />
            Retry
          </a-button>
        </div>
      </div>
    </a-modal>

    <!-- Success Modal - Banking Professional Style -->
    <a-modal
      v-model:open="successModalVisible"
      :title="successModalData.title"
      width="500px"
      :footer="null"
      class="banking-success-modal"
      centered
      :closable="true"
      :mask-closable="false"
    >
      <div class="success-modal-content">
        <div class="success-header">
          <div class="success-icon">
            <check-circle-outlined />
          </div>
          <div class="success-title-section">
            <h3 class="success-title">{{ successModalData.title }}</h3>
            <p class="success-subtitle">{{ successModalData.message }}</p>
          </div>
        </div>
        
        <div class="success-details" v-if="successModalData.details || successModalData.bankResponse">
          <a-card class="success-card" size="small">
            <div class="success-code-display">
              <span class="success-code-label">Success Code:</span>
              <a-tag color="green" class="success-code">
                {{ successModalData.details?.response_code || successModalData.bankResponse?.response_code || '000' }}
              </a-tag>
            </div>
            
            <a-collapse :bordered="false" class="success-collapse">
              <a-collapse-panel key="1" header="Transaction Details">
                <div class="details-grid">
                  <div class="detail-item">
                    <span class="detail-label">Transaction Ref:</span>
                    <span class="detail-value">{{ successModalData.transactionRef }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Status:</span>
                    <a-tag color="green" class="status-tag">
                      <check-circle-outlined />
                      Success
                    </a-tag>
                  </div>
                  <div class="detail-item" v-if="successModalData.details?.response_time">
                    <span class="detail-label">Completed At:</span>
                    <span class="detail-value">{{ formatDateTime(successModalData.details.response_time) }}</span>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </a-card>
        </div>
        
        <div class="success-actions">
          <a-button 
            type="primary" 
            @click="closeSuccessModal"
            class="close-success-btn"
            size="middle"
          >
            <check-outlined />
            Confirm
          </a-button>
          <a-button 
            @click="refreshAfterSuccess"
            class="refresh-success-btn"
            size="middle"
          >
            <reload-outlined />
            Refresh List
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
  transactionRef: '',
  retryAction: null
})

const successModalVisible = ref(false)
const successModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  bankResponse: null
})

// Progress System Variables
const showProgress = ref(false)
const progressMessage = ref('')
const progressDescription = ref('')
const progressSteps = ref([])
const progressPercentage = ref(0)
const progressStartTime = ref(null)
const progressTime = ref('00:00')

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
    
    // Start progress
    startProgress(
      'Exporting Transfer Data',
      'Preparing Excel file with transfer details...',
      [
        { label: 'Collecting data', status: 'pending' },
        { label: 'Formatting columns', status: 'pending' },
        { label: 'Generating Excel file', status: 'pending' },
        { label: 'Finalizing export', status: 'pending' }
      ]
    )
    
    updateProgress(25, 0)
    
    const fileName = `transfers_${props.status.toLowerCase()}_${new Date().toISOString().split('T')[0]}`
    const success = exportTransfersToExcel(visibleData.value, fileName)
    
    updateProgress(75, 2)
    
    if (success) {
      updateProgress(100, 3)
      setTimeout(() => {
        completeProgress()
        message.success(`Successfully exported ${visibleData.value.length} transfers`)
      }, 1000)
    } else {
      errorProgress('Failed to export. Please try again.')
    }
    
  } catch (error) {
    errorProgress('Export failed. Please try again.')
    console.error('Export error:', error)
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
    
    // Start progress
    startProgress(
      'Authorizing Transfer - Level 1',
      'Processing authorization request...',
      [
        { label: 'Validating request', status: 'pending' },
        { label: 'Checking permissions', status: 'pending' },
        { label: 'Updating transaction status', status: 'pending' },
        { label: 'Sending to processing', status: 'pending' },
        { label: 'Completing authorization', status: 'pending' }
      ]
    )
    
    updateProgress(10, 0)
    
    const response = await transferStore.approveLevel1(record.TRANSACTION_REF)
    
    updateProgress(50, 2)
    
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      updateProgress(80, 3)
      
      if (bankResponse.response_code === '000') {
        updateProgress(90, 4)
        setTimeout(() => {
          completeProgress()
          showSuccessModal(
            'Authorization Successful',
            `Transfer ${record.TRANSACTION_REF} has been authorized at Level 1`,
            response,
            record.TRANSACTION_REF,
            bankResponse
          )
        }, 1000)
      } else {
        completeProgress()
        message.success(`Transfer ${record.TRANSACTION_REF} approved`)
      }
    } else {
      completeProgress()
      message.success(`Transfer ${record.TRANSACTION_REF} approved`)
    }
    
    emit('refresh')
    
  } catch (error) {
    errorProgress(`Authorization failed for transfer: ${record.TRANSACTION_REF}`)
    
    showErrorModal(
      'Authorization Failed',
      `Failed to authorize transfer: ${record.TRANSACTION_REF}`,
      error,
      record.TRANSACTION_REF,
      () => handleApproveLevel1(record) // Add retry action
    )
    
  } finally {
    stopLoading(record, 'level1')
  }
}

async function handleApproveLevel2(record) {
  try {
    startLoading(record, 'level2')
    
    // Start progress
    startProgress(
      'Final Authorization - Level 2',
      'Processing final approval and sending to bank...',
      [
        { label: 'Validating authorization', status: 'pending' },
        { label: 'Final approval check', status: 'pending' },
        { label: 'Updating system status', status: 'pending' },
        { label: 'Sending to payment system', status: 'pending' },
        { label: 'Awaiting bank confirmation', status: 'pending' },
        { label: 'Completing transaction', status: 'pending' }
      ]
    )
    
    updateProgress(15, 0)
    
    const response = await transferStore.approveLevel2(record.TRANSACTION_REF)
    
    updateProgress(60, 3)
    
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      updateProgress(80, 4)
      
      if (bankResponse.response_code === '000') {
        updateProgress(95, 5)
        setTimeout(() => {
          completeProgress()
          showSuccessModal(
            'Approval Successful',
            `Transfer ${record.TRANSACTION_REF} has been fully authorized and sent to bank`,
            response,
            record.TRANSACTION_REF,
            bankResponse
          )
        }, 1000)
      } else {
        completeProgress()
        message.success(`Transfer ${record.TRANSACTION_REF} approved`)
      }
    } else {
      completeProgress()
      message.success(`Transfer ${record.TRANSACTION_REF} approved`)
    }
    
    emit('refresh')
    
  } catch (error) {
    errorProgress(`Final approval failed for transfer: ${record.TRANSACTION_REF}`)
    
    showErrorModal(
      'Final Approval Failed',
      `Failed to complete final approval for transfer: ${record.TRANSACTION_REF}`,
      error,
      record.TRANSACTION_REF,
      () => handleApproveLevel2(record) // Add retry action
    )
    
  } finally {
    stopLoading(record, 'level2')
  }
}

// Progress System Functions
function startProgress(message, description = '', steps = []) {
  showProgress.value = true
  progressMessage.value = message
  progressDescription.value = description
  progressSteps.value = steps
  progressPercentage.value = 0
  progressStartTime.value = new Date()
  
  // Start timer
  updateProgressTimer()
}

function updateProgress(percentage, currentStep = null) {
  progressPercentage.value = percentage
  
  if (currentStep !== null && progressSteps.value[currentStep]) {
    progressSteps.value[currentStep].status = 'processing'
    
    // Update step time
    progressSteps.value[currentStep].time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    
    // Mark previous steps as completed
    if (currentStep > 0) {
      progressSteps.value[currentStep - 1].status = 'completed'
    }
  }
}

function updateProgressTimer() {
  if (showProgress.value && progressStartTime.value) {
    const now = new Date()
    const diff = now - progressStartTime.value
    const minutes = Math.floor(diff / 60000)
    const seconds = Math.floor((diff % 60000) / 1000)
    
    progressTime.value = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    
    // Continue updating every second
    if (progressPercentage.value < 100) {
      setTimeout(updateProgressTimer, 1000)
    }
  }
}

function getEstimatedTimeRemaining() {
  if (progressPercentage.value === 0) return 'Calculating...'
  
  const elapsed = new Date() - progressStartTime.value
  const estimatedTotal = (elapsed / progressPercentage.value) * 100
  const remaining = estimatedTotal - elapsed
  
  const minutes = Math.floor(remaining / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)
  
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`
  }
  return `${seconds}s`
}

function completeProgress() {
  // Mark all steps as completed
  progressSteps.value.forEach(step => {
    step.status = 'completed'
  })
  
  progressPercentage.value = 100
}

function hideProgress() {
  showProgress.value = false
  progressMessage.value = ''
  progressDescription.value = ''
  progressSteps.value = []
  progressPercentage.value = 0
  progressStartTime.value = null
  progressTime.value = '00:00'
}

function errorProgress(errorMessage) {
  showProgress.value = false
  progressMessage.value = ''
  progressDescription.value = ''
  progressSteps.value = []
  progressPercentage.value = 0
  progressStartTime.value = null
  progressTime.value = '00:00'
  
  if (errorMessage) {
    message.error(errorMessage)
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

function showErrorModal(title, message, error, transactionRef, retryAction = null) {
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
    transactionRef: finalTransactionRef,
    retryAction: retryAction
  }
  
  errorModalVisible.value = true
}

function handleErrorClose() {
  errorModalVisible.value = false
  errorModalData.value = {
    title: '',
    message: '',
    details: null,
    transactionRef: '',
    retryAction: null
  }
}

function handleErrorRetry() {
  if (errorModalData.value.retryAction) {
    errorModalVisible.value = false
    errorModalData.value.retryAction()
  }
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

/* Progress Overlay - Banking Professional Style */
.banking-progress-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.progress-content {
  width: 600px;
  max-width: 90%;
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 20px 60px rgba(10, 20, 110, 0.15);
  border: 1px solid rgba(10, 20, 110, 0.08);
  animation: slideUp 0.4s ease;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.progress-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.progress-message {
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  margin: 0;
}

.progress-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.stat-icon {
  font-size: 14px;
  color: #64748b;
}

.stat-text {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  font-family: 'Monaco', 'Menlo', monospace;
}

.progress-description {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 24px;
  line-height: 1.5;
}

/* Progress Steps */
.progress-steps-container {
  margin-bottom: 24px;
}

.progress-step {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  margin-bottom: 8px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.progress-step.processing {
  background: linear-gradient(135deg, #f0f5ff 0%, #e8ecf7 100%);
  border-left: 4px solid #0A146E;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.08);
}

.progress-step.completed {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-left: 4px solid #10b981;
}

.progress-step.pending {
  opacity: 0.8;
}

.step-indicator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
}

.progress-step .step-indicator {
  background: #e2e8f0;
  color: #64748b;
}

.progress-step.processing .step-indicator {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  position: relative;
  overflow: hidden;
}

.progress-step.completed .step-indicator {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.progress-step.pending .step-indicator {
  background: #f1f5f9;
  color: #94a3b8;
}

.processing-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.step-content {
  flex: 1;
}

.step-label {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.step-time {
  font-size: 12px;
  color: #64748b;
  font-family: 'Monaco', 'Menlo', monospace;
}

/* Progress Bar */
.progress-bar-container {
  margin-top: 24px;
}

.progress-bar-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.progress-percentage {
  font-size: 16px;
  font-weight: 700;
  color: #0A146E;
  font-family: 'Monaco', 'Menlo', monospace;
}

.progress-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 4px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background-image: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.2) 50%,
    transparent 100%
  );
  animation: shimmer 2s infinite;
}

.progress-time-remaining {
  font-size: 12px;
  color: #64748b;
  text-align: center;
}

.progress-actions {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
  text-align: center;
}

.progress-complete-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  font-weight: 600;
  padding: 8px 24px;
  height: auto;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 auto;
}

/* Banking Modals */
.banking-error-modal :deep(.ant-modal-content),
.banking-success-modal :deep(.ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

.banking-error-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-bottom: 1px solid #fecaca;
  padding: 20px 24px;
}

.banking-error-modal :deep(.ant-modal-title) {
  color: #dc2626;
  font-size: 18px;
  font-weight: 700;
}

.banking-success-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-bottom: 1px solid #bbf7d0;
  padding: 20px 24px;
}

.banking-success-modal :deep(.ant-modal-title) {
  color: #059669;
  font-size: 18px;
  font-weight: 700;
}

.error-modal-content,
.success-modal-content {
  padding: 8px 0;
}

.error-header,
.success-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.error-icon,
.success-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.error-icon {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #dc2626;
}

.success-icon {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
  color: #059669;
}

.error-title-section,
.success-title-section {
  flex: 1;
}

.error-title,
.success-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.error-subtitle,
.success-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
}

.error-card,
.success-card {
  border-radius: 10px;
  margin-bottom: 20px;
}

:deep(.error-card .ant-card-body),
:deep(.success-card .ant-card-body) {
  padding: 16px;
}

.error-code-display,
.success-code-display {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.error-code-label,
.success-code-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.error-code,
.success-code {
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.error-collapse,
.success-collapse {
  background: transparent;
  border: none;
}

:deep(.error-collapse .ant-collapse-item),
:deep(.success-collapse .ant-collapse-item) {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 8px;
  overflow: hidden;
}

:deep(.error-collapse .ant-collapse-header) {
  background: #f8fafc;
  color: #374151;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 16px;
}

:deep(.success-collapse .ant-collapse-header) {
  background: #f0fdf4;
  color: #065f46;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 16px;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed #f1f5f9;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  min-width: 120px;
}

.detail-value {
  font-size: 12px;
  color: #1e293b;
  font-weight: 500;
  text-align: right;
  word-break: break-word;
  max-width: 200px;
}

.error-message {
  color: #dc2626;
  font-weight: 600;
}

.error-actions,
.success-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.close-error-btn,
.retry-error-btn,
.close-success-btn,
.refresh-success-btn {
  border-radius: 8px;
  font-weight: 600;
  padding: 8px 20px;
  height: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-error-btn {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  color: white;
}

.retry-error-btn {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  border: none;
  color: white;
}

.close-success-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  color: white;
}

.refresh-success-btn {
  background: white;
  border: 1px solid #0A146E;
  color: #0A146E;
}

/* Animations */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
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
  
  .progress-content {
    padding: 24px;
    width: 95%;
  }
  
  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .progress-step {
    padding: 12px;
  }
  
  .step-indicator {
    width: 28px;
    height: 28px;
    font-size: 12px;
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
  
  .progress-content {
    padding: 20px;
  }
  
  .progress-step {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .error-actions,
  .success-actions {
    flex-direction: column;
  }
  
  .close-error-btn,
  .retry-error-btn,
  .close-success-btn,
  .refresh-success-btn {
    width: 100%;
  }
}
</style>