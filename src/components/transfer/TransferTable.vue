<template>
  <div class="transfer-table-container">
    <!-- Header Section -->
    <div class="header-section">
      <div class="step-indicator">
        <span class="step-number">{{ getStepNumber() }}</span>
        <span class="step-text">{{ getStepText() }}</span>
      </div>
      <h2 class="page-title">{{ getPageTitle() }}</h2>
      <!-- <p class="page-subtitle">{{ getPageSubtitle() }}</p> -->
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
              :disabled="exportLoading || !visibleData.length"
            >
              <ExportOutlined />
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

          <!-- Actions -->
          <template v-if="column.key === 'actions'">
            <div class="action-buttons-horizontal">
              <!-- View Button - แสดงตลอดสำหรับทั้ง maker และ checker -->
              <a-button 
                size="small" 
                @click="handleViewDetails(record)" 
                class="action-btn view-btn"
              >
                <eye-outlined />
                <span class="btn-text">View</span>
              </a-button>

              <!-- Edit Button -->
              <a-button
                size="small"
                @click="handleEdit(record)"
                class="action-btn edit-btn"
                :disabled="isEditDisabled(record)"
              >
                <edit-outlined />
                <span class="btn-text">Edit</span>
              </a-button>

              <!-- Delete Button -->
              <a-button
                size="small"   
                @click="handleDelete(record)"
                class="action-btn delete-btn"
                :disabled="isDeleteDisabled(record)"
              >
                <delete-outlined />
                <span class="btn-text">Delete</span>
              </a-button>

              <!-- Approve L1 Button - สำหรับ checker เท่านั้น -->
              <a-button
                size="small"
                type="primary"
                v-if="showApproveL1(record)"
                @click="handleApproveLevel1(record)"
                class="action-btn approve-l1-btn"
                :disabled="isApproveL1Disabled(record) || isLoading(record, 'level1')"
                :loading="isLoading(record, 'level1')"
              >
                <check-outlined />
                <span class="btn-text">Authorize L1</span>
              </a-button>

              <!-- Approve L2 Button - สำหรับ checker เท่านั้น -->
              <a-button
                size="small"
                type="primary"
                v-if="showApproveL2(record)"
                @click="handleApproveLevel2(record)"
                class="action-btn approve-l2-btn"
                :disabled="isApproveL2Disabled(record) || isLoading(record, 'level2')"
                :loading="isLoading(record, 'level2')"
              >
                <safety-certificate-outlined />
                <span class="btn-text">Approve L2</span>
              </a-button>

              <!-- Reject Button - สำหรับ checker เท่านั้น -->
              <a-button
                size="small"
                danger
                v-if="showRejectButton(record)"
                @click="handleReject(record)"
                class="action-btn reject-btn"
                :disabled="isLoading(record, 'reject')"
                :loading="isLoading(record, 'reject')"
              >
                <close-outlined />
                <span class="btn-text">Reject</span>
              </a-button>

              <!-- Resubmit Button -->
              <!-- <a-button
                size="small"
                v-if="canResubmit(record)"
                @click="handleResubmit(record)"
                class="action-btn resubmit-btn"
              >
                <redo-outlined :class="{ 'spin-icon': record.status === 'pending' }" />
                <span class="btn-text">Resubmit</span>
              </a-button> -->

              <!-- Download Receipt Button -->
              <!-- <a-button
                size="small"
                v-if="canDownloadReceipt(record)"
                @click="handleDownloadReceipt(record)"
                class="action-btn download-btn"
              >
                <download-outlined />
                <span class="btn-text">Download</span>
              </a-button> -->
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

    <!-- Delete Confirmation Modal -->
    <a-modal
      v-model:open="deleteModalVisible"
      title="Confirm Delete"
      @ok="confirmDelete"
      @cancel="cancelDelete"
      :confirm-loading="deleteLoading"
    >
      <p>Are you sure you want to delete transfer <strong>{{ selectedTransfer?.TRANSACTION_REF }}</strong>?</p>
      <p class="delete-warning">This action cannot be undone.</p>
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
      <div class="reject-modal-content">
        <p>Are you sure you want to reject transfer <strong>{{ selectedTransfer?.TRANSACTION_REF }}</strong>?</p>
        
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
    >
      <div class="error-modal-content">
        <div class="error-icon">
          <close-circle-outlined />
        </div>
        
        <div class="error-message">
          <p class="error-title">{{ errorModalData.message }}</p>
          <p class="error-code">Error Code: {{ errorModalData.details?.response_code || 'N/A' }}</p>
          
          <div v-if="errorModalData.details" class="error-details">
            <a-collapse>
              <a-collapse-panel key="1" header="View Details">
                <div class="details-content">
                  <div class="detail-item">
                    <span class="detail-label">Transaction Ref:</span>
                    <span class="detail-value">{{ errorModalData.transactionRef }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response Code:</span>
                    <span class="detail-value">{{ errorModalData.details.response_code }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response Time:</span>
                    <span class="detail-value">{{ formatDateTime(errorModalData.details.response_time) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response ID:</span>
                    <span class="detail-value">{{ errorModalData.details.response_id }}</span>
                  </div>
                  <div v-if="errorModalData.details.response_message" class="detail-item">
                    <span class="detail-label">Message:</span>
                    <span class="detail-value">{{ errorModalData.details.response_message }}</span>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </div>
        </div>
        
        <div class="error-actions">
          <a-button 
            type="primary" 
            @click="errorModalVisible = false"
            class="close-error-btn"
          >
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
    >
      <div class="success-modal-content">
        <div class="success-icon">
          <check-circle-outlined />
        </div>
        
        <div class="success-message">
          <p class="success-title">{{ successModalData.message }}</p>
          <p class="success-code">Success Code: {{ successModalData.details?.response_code || '000' }}</p>
          
          <div v-if="successModalData.details || successModalData.bankResponse" class="success-details">
            <a-collapse>
              <a-collapse-panel key="1" header="Transaction Details">
                <div class="details-content">
                  <div class="detail-item">
                    <span class="detail-label">Transaction Ref:</span>
                    <span class="detail-value">{{ successModalData.transactionRef }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response Code:</span>
                    <span class="detail-value">{{ successModalData.details?.response_code || successModalData.bankResponse?.response_code || '000' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response Time:</span>
                    <span class="detail-value">{{ formatDateTime(successModalData.details?.response_time || successModalData.bankResponse?.response_time) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Response ID:</span>
                    <span class="detail-value">{{ successModalData.details?.response_id || successModalData.bankResponse?.response_id || 'N/A' }}</span>
                  </div>
                  <div v-if="successModalData.details?.response_message || successModalData.bankResponse?.response_message" class="detail-item">
                    <span class="detail-label">Message:</span>
                    <span class="detail-value">{{ successModalData.details?.response_message || successModalData.bankResponse?.response_message }}</span>
                  </div>
                  <div v-if="successModalData.details?.status" class="detail-item">
                    <span class="detail-label">Status:</span>
                    <a-tag color="green" class="status-tag">{{ successModalData.details.status }}</a-tag>
                  </div>
                  <div v-if="successModalData.details?.TRANSACTION_REF" class="detail-item">
                    <span class="detail-label">Transaction Reference:</span>
                    <span class="detail-value">{{ successModalData.details.TRANSACTION_REF }}</span>
                  </div>
                  <div v-if="successModalData.details?.current_step" class="detail-item">
                    <span class="detail-label">Current Step:</span>
                    <span class="detail-value">{{ successModalData.details.current_step }}</span>
                  </div>
                  <div v-if="successModalData.details?.authorized_by" class="detail-item">
                    <span class="detail-label">Authorized By:</span>
                    <span class="detail-value">{{ successModalData.details.authorized_by }}</span>
                  </div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </div>
        </div>
        
        <div class="success-actions">
          <a-button 
            type="primary" 
            @click="closeSuccessModal"
            class="close-success-btn"
          >
            Close
          </a-button>
          <a-button 
            @click="refreshAfterSuccess"
            class="refresh-success-btn"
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
  RedoOutlined,
  ReloadOutlined,
  ExportOutlined,
  FileTextOutlined,
  EuroOutlined,
  DownloadOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SafetyOutlined,
  SafetyCertificateOutlined,
  SyncOutlined,
  StopOutlined,
  DeleteOutlined,
  SearchOutlined,
  CopyOutlined,
  PhoneOutlined,
  LineChartOutlined,
  EditOutlined
} from '@ant-design/icons-vue'
import { useBankStore } from '../../stores/bank'
import TransferDetails from './TransferDetails.vue'
import { useTransferStore } from '../../stores/transfer'
import { exportTransfersToExcel } from '../../utils/excelExport'

const transferStore = useTransferStore()
const exportLoading = ref(false)

const approveLoading = ref({
  level1: {},  // { 'TRANSACTION_REF': true/false }
  level2: {},  // { 'TRANSACTION_REF': true/false }
  reject: {}   // { 'TRANSACTION_REF': true/false }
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
  },
  authorizationLevel: {
    type: Number,
    default: 0
  }
})

// กำหนด emits ให้ถูกต้อง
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
const showDebug = ref(true)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total, range) => 
    `Showing ${range[0]}-${range[1]} of ${total} transfers`
})

const errorModalVisible = ref(false)
const errorModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: ''
})
const errorModalLoading = ref(false)

const successModalVisible = ref(false)
const successModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  bankResponse: null
})


// Utility functions สำหรับจัดการ loading state แบบแยกแถว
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
    console.log('🔍 User object:', user)
    
    const role = user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
    console.log('🔍 Final role:', role)
    
    return role
  } catch (error) {
    console.error('Error parsing user data:', error)
    return 'maker'
  }
})

const isChecker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  console.log('🔍 isChecker check:', role)
  return role === 'checker'
})

const isMaker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  console.log('🔍 isMaker check:', role)
  return role === 'maker'
})

function showApproveL1(record) {
  const shouldShow = isChecker.value && record.status === 'pending'
  console.log(`🔍 showApproveL1: isChecker=${isChecker.value}, status=${record.status}, shouldShow=${shouldShow}`)
  return shouldShow
}

function isApproveL1Disabled(record) {
  return record.status === 'authorized_level1'
}

function showApproveL2(record) {
  const shouldShow = isChecker.value && record.status === 'authorized_level1'
  console.log(`🔍 showApproveL2: isChecker=${isChecker.value}, status=${record.status}, shouldShow=${shouldShow}`)
  return shouldShow
}

function isApproveL2Disabled(record) {
  return record.status === 'authorized_level2'
}

function showRejectButton(record) {
  const shouldShow = isChecker.value && (record.status === 'pending' || record.status === 'authorized_level1')
  console.log(`🔍 showRejectButton: isChecker=${isChecker.value}, status=${record.status}, shouldShow=${shouldShow}`)
  return shouldShow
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
  
  console.log('🔍 Current user:', currentUsername)
  console.log('🔍 Current branch:', currentBranch)
  console.log('🔍 Current dep_code:', currentDepCode)
  console.log('🔍 Current role:', currentUserRole.value)
  
  if (isMaker.value) {
    // Maker เห็นเฉพาะข้อมูลของตัวเองที่สร้างใน branch เดียวกัน
    return props.data.filter(item => {
      const createdBy = item.CREATE_BY || ''
      const match = createdBy.includes(currentUsername) && createdBy.includes(currentBranch)
      console.log(`🔍 Maker Checking: "${createdBy}" => match: ${match}`)
      return match
    })
  } else if (isChecker.value) {
    // Checker: กรณีพิเศษ - ถ้า dep_code = lvb010016 ให้เห็นทั้งหมด
    if (currentDepCode === specialDepCode) {
      return props.data
    }
    
    // Checker ปกติ: เห็นข้อมูลทั้งหมด แต่เฉพาะของ branch ตัวเอง
    console.log(`🔍 Normal Checker: Filtering by branch ${currentBranch}`)
    return props.data.filter(item => {
      // วิธีที่ 1: เช็คจาก CREATE_BY ที่มี branch code
      const createdBy = item.CREATE_BY || ''
      const hasBranchInCreatedBy = createdBy.includes(currentBranch)
      
      // วิธีที่ 2: เช็คจากฟิลด์ BRN_CODE ในข้อมูล (ถ้ามี)
      const itemBranch = item.BRN_CODE || item.branch_code || ''
      const hasBranchField = itemBranch === currentBranch
      
      // วิธีที่ 3: เช็คจากฟิลด์ที่เกี่ยวข้องกับ branch อื่นๆ
      const makerBranch = item.MAKER_BRN_CODE || item.maker_branch || ''
      const hasMakerBranch = makerBranch === currentBranch
      
      const match = hasBranchInCreatedBy || hasBranchField || hasMakerBranch
      
      console.log(`🔍 Checker Checking item:`, {
        TRANSACTION_REF: item.TRANSACTION_REF,
        CREATE_BY: createdBy,
        itemBranch,
        makerBranch,
        match
      })
      
      return match
    })
  }
  
  return []
})

// Helper functions for header
function getStepNumber() {
  const steps = {
    'pending': '1',
    'authorized_level1': '2', 
    'authorized_level2': '3',
    'processing': '4',
    'success': '✓',
    'failed': '!',
    'rejected': '✗'
  }
  return steps[props.status] || '1'
}

function getStepText() {
  const texts = {
    'PENDING': 'Pending Transfers',
    'AUTHORIZED': 'Authorized Transfers',
    'REJECTED': 'Rejected Transfers',
    'DELETED': 'Deleted Transfers',
    'processing': 'Processing',
    'success': 'Completed',
    'failed': 'Failed',
    'rejected': 'Rejected'
  }
  return texts[props.status] || 'Transfers'
}

function getPageTitle() {
  const titles = {
    'PENDING': 'Review pending transfer requests',
    'AUTHORIZED': 'Review authorized transfer',
    'REJECTED': 'Review rejected transfer',
    'DELETED': 'Review deleted transfer',
    'success': 'Completed Transfers',
    'failed': 'Failed Transfers',
    'rejected': 'Rejected Transfers'
  }
  return titles[props.status] || 'Transfer Management'
}

// function getPageSubtitle() {
//   const subtitles = {
//     'PENDING': 'Review and authorize pending transfer requests',
//     'AUTHORIZED': 'Transfers authorized',
//     'authorized_level2': 'Transfers approved by Level 2 authority',
//     'processing': 'Transfers currently being processed',
//     'success': 'Successfully completed transfers',
//     'failed': 'Transfers that failed during processing',
//     'rejected': 'Transfers that were rejected during approval'
//   }
//   return subtitles[props.status] || 'Manage your transfer transactions'
// }

// Computed properties
const showSummary = computed(() => props.data.length >= 0)
const showExport = computed(() => props.data.length >= 0)

const totalAmount = computed(() => {
  return visibleData.value.reduce((sum, item) => sum + parseFloat(item.SENDING_AMOUNT || 0), 0)
})

const averageAmount = computed(() => {
  return visibleData.value.length > 0 ? totalAmount.value / visibleData.value.length : 0
})

const lastUpdated = computed(() => {
  return new Date().toLocaleTimeString()
})

const emptyDescription = computed(() => {
  const descriptions = {
    'pending': 'No pending transfers found',
    'authorized_level1': 'No level 1 authorized transfers found',
    'authorized_level2': 'No level 2 authorized transfers found',
    'processing': 'No processing transfers found',
    'success': 'No completed transfers found',
    'failed': 'No failed transfers found',
    'rejected': 'No rejected transfers found',
    'deleted': 'No deleted transfers found'
  }
  return descriptions[props.status] || 'No transfers found'
})

const emptyStateIcon = computed(() => {
  const icons = {
    'pending': ClockCircleOutlined,
    'authorized_level1': SafetyOutlined,
    'authorized_level2': SafetyCertificateOutlined,
    'processing': SyncOutlined,
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'rejected': StopOutlined,
    'deleted': DeleteOutlined
  }
  return icons[props.status] || FileTextOutlined
})

const emptyActionText = computed(() => {
  return 'Create New Transfer'
})

// Columns definition
const columns = [
  {
    title: 'No.',
    key: 'index',
    width: 80,
    fixed: 'left',
    align: 'center'
  },
  {
    title: 'Sender Info',
    key: 'sender_info',
    width: 220,
  },
  {
    title: 'Beneficiary Info',
    key: 'beneficiary_info',
    width: 260,
  },
  {
    title: 'Amount Info',
    key: 'amount_info',
    width: 180,
    sorter: (a, b) => a.SENDING_AMOUNT - b.SENDING_AMOUNT
  },
  {
    title: 'Status',
    key: 'status',
    dataIndex: 'status',
    width: 150,
    filters: [
      { text: 'Pending', value: 'pending' },
      { text: 'Authorized L1', value: 'authorized_level1' },
      { text: 'Authorized L2', value: 'authorized_level2' },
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
    width: 450,
    fixed: 'right'
  }
];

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

// เพิ่ม computed property สำหรับข้อมูลที่มีเลขลำดับ
const filteredDataWithIndex = computed(() => {
  const startIndex = (pagination.value.current - 1) * pagination.value.pageSize + 1
  const result = filteredData.value.map((item, index) => ({
    ...item,
    index: startIndex + index
  }))
  
  console.log('🔍 Table data with statuses:', result.map(r => ({ ref: r.TRANSACTION_REF, status: r.status })))
  
  return result
})

// Authorization and Action Logic เดิม (เก็บไว้สำหรับความเข้ากันได้)
function canAuthorizeLevel1(record) {
  return showApproveL1(record) && !isApproveL1Disabled(record)
}

function canAuthorizeLevel2(record) {
  return showApproveL2(record) && !isApproveL2Disabled(record)
}

function canCancel(record) {
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  const currentUsername = currentUser.EMPNAME || currentUser.USERAD || 'TELLER'
  return (record.status === 'pending' || record.status === 'authorized_level1') && 
         record.CREATE_BY === currentUsername
}

function canResubmit(record) {
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  const currentUsername = currentUser.EMPNAME || currentUser.USERAD || 'TELLER'
  return (record.status === 'rejected' || record.status === 'failed') && 
         record.CREATE_BY === currentUsername
}

function canDownloadReceipt(record) {
  return record.status === 'success'
}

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
    'pending': 'orange',
    'authorized_level1': 'blue',
    'authorized_level2': 'geekblue',
    'processing': 'purple',
    'success': 'green',
    'failed': 'red',
    'rejected': 'red',
    'deleted': 'red'
  }
  return colors[status] || 'default'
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

function getStatusIcon(status) {
  const icons = {
    'pending': ClockCircleOutlined,
    'authorized_level1': CheckCircleOutlined,
    'authorized_level2': SafetyCertificateOutlined,
    'processing': SyncOutlined,
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'rejected': StopOutlined,
    'deleted': DeleteOutlined
  }
  return icons[status] || FileTextOutlined
}

// Event handlers
function handleRefresh() {
  emit('refresh')
}

async function handleExport() {
  try {
    exportLoading.value = true
    
    // ตรวจสอบว่ามีข้อมูลหรือไม่
    if (!visibleData.value || visibleData.value.length === 0) {
      message.warning('No data available for export')
      return
    }
    
    console.log(`📊 Exporting ${visibleData.value.length} transfers...`)
    
    // สร้างชื่อไฟล์ตามสถานะ
    const fileName = `transfer_${props.status.toLowerCase()}`
    
    // เรียกใช้ฟังก์ชัน export
    const success = exportTransfersToExcel(visibleData.value, fileName)
    
    if (success) {
      message.success(`Exported ${visibleData.value.length} transfers successfully`)
    } else {
      message.error('Failed to export. Please try again.')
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
}

function handleEdit(record) {
  router.push(`/transfer/edit/${record.TRANSACTION_REF || record.id}`)
  emit('edit', record)
  message.info(`Editing transfer: ${record.TRANSACTION_REF}`)
}

async function handleApproveLevel1(record) {
  try {
    startLoading(record, 'level1')
    console.log('🟢 Approving Level 1:', record.TRANSACTION_REF)
    
    // เรียก API จริงผ่าน store
    const response = await transferStore.approveLevel1(record.TRANSACTION_REF)
    
    console.log('✅ Approve Level 1 response:', response)
    
    // ตรวจสอบว่า response มี bank_response หรือไม่
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      // ตรวจสอบว่าเป็น success หรือไม่ (error code '000')
      if (bankResponse.response_code === '000') {
        // แสดง success modal
        showSuccessModal(
          'Approval Successful',
          `Transfer ${record.TRANSACTION_REF} has been authorized successfully`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved successfully`)
      }
    } else {
      message.success(`Transfer ${record.TRANSACTION_REF} approved successfully`)
    }
    
    // Emit event เพื่อแจ้ง parent component ให้ refresh ข้อมูล
    emit('refresh')
    
  } catch (error) {
    console.error('❌ Approve Level 1 failed:', error)
    
    // Debug ข้อมูล error object ทั้งหมด
    console.log('🔴 [COMPONENT] Full error structure:')
    
    // ตรวจสอบ property ทุกอย่างใน error object
    if (error) {
      for (const key in error) {
        console.log(`- error.${key}:`, error[key])
      }
    }
    
    // ตรวจสอบว่าเป็น custom error ที่เราสร้างหรือไม่
    if (error.apiResponse) {
      console.log('🔴 [COMPONENT] Found apiResponse in error:', error.apiResponse)
      
      // ส่ง error ที่มีข้อมูล API response ไปยัง modal
      const customError = {
        message: error.message,
        data: error.apiResponse // ส่งทั้ง apiResponse
      }
      
      showErrorModal(
        'Approval Failed',
        `Failed to approve transfer: ${record.TRANSACTION_REF}`,
        customError,
        record.TRANSACTION_REF
      )
    } else {
      // กรณีปกติ
      showErrorModal(
        'Approval Failed',
        `Failed to approve transfer: ${record.TRANSACTION_REF}`,
        error,
        record.TRANSACTION_REF
      )
    }
    
  } finally {
    stopLoading(record, 'level1')
  }
}

async function handleApproveLevel2(record) {
  try {
    startLoading(record, 'level2')
    console.log('🟢 Approving Level 2:', record.TRANSACTION_REF)
    
    // เรียก API จริงผ่าน store
    const response = await transferStore.approveLevel2(record.TRANSACTION_REF)
    
    console.log('✅ Approve Level 2 response:', response)
    
    // ตรวจสอบว่า response มี bank_response หรือไม่
    if (response && (response.bank_response || response.data?.bank_response)) {
      const bankResponse = response.bank_response || response.data?.bank_response
      
      // ตรวจสอบว่าเป็น success หรือไม่ (error code '000')
      if (bankResponse.response_code === '000') {
        // แสดง success modal
        showSuccessModal(
          'Approval Successful',
          `Transfer ${record.TRANSACTION_REF} has been approved successfully`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved successfully`)
      }
    } else {
      message.success(`Transfer ${record.TRANSACTION_REF} approved successfully`)
    }
    
    // Emit event เพื่อแจ้ง parent component ให้ refresh ข้อมูล
    emit('refresh')
    
  } catch (error) {
    console.error('❌ Approve Level 2 failed:', error)
    
    // Debug ข้อมูล error object ทั้งหมด
    console.log('🔴 [COMPONENT] Full error structure:')
    
    // ตรวจสอบ property ทุกอย่างใน error object
    if (error) {
      for (const key in error) {
        console.log(`- error.${key}:`, error[key])
      }
    }
    
    // ตรวจสอบว่าเป็น custom error ที่เราสร้างหรือไม่
    if (error.apiResponse) {
      console.log('🔴 [COMPONENT] Found apiResponse in error:', error.apiResponse)
      
      // ส่ง error ที่มีข้อมูล API response ไปยัง modal
      const customError = {
        message: error.message,
        data: error.apiResponse // ส่งทั้ง apiResponse
      }
      
      showErrorModal(
        'Approval Failed',
        `Failed to approve transfer: ${record.TRANSACTION_REF}`,
        customError,
        record.TRANSACTION_REF
      )
    } else {
      // กรณีปกติ
      showErrorModal(
        'Approval Failed',
        `Failed to approve transfer: ${record.TRANSACTION_REF}`,
        error,
        record.TRANSACTION_REF
      )
    }
    
  } finally {
    stopLoading(record, 'level2')
  }
}

// ฟังก์ชันสำหรับแสดง success modal
function showSuccessModal(title, message, details = null, transactionRef = '', bankResponse = null) {
  console.log('🎉 [SUCCESS MODAL] Showing success modal')
  console.log('📋 Details:', details)
  console.log('📋 Bank Response:', bankResponse)
  
  successModalData.value = {
    title: title || 'Success',
    message: message || 'Operation completed successfully',
    details: details,
    transactionRef: transactionRef,
    bankResponse: bankResponse
  }
  
  successModalVisible.value = true
}

// ฟังก์ชันปิด success modal
function closeSuccessModal() {
  successModalVisible.value = false
}

// ฟังก์ชัน refresh หลัง success
function refreshAfterSuccess() {
  successModalVisible.value = false
  emit('refresh')
}

function showErrorModal(title, message, error, transactionRef) {
  console.log('📋 [ERROR MODAL] Error object:', error)
  console.log('📋 Error type:', typeof error)
  console.log('📋 Error keys:', Object.keys(error))
  
  // ตรวจสอบว่าข้อมูลมาพร้อมกับโครงสร้างแบบไหน
  let apiResponse = null
  let errorMessage = message
  
  if (error.apiResponse) {
    apiResponse = error.apiResponse
    console.log('✅ Found apiResponse in error object:', apiResponse)
  }
  else if (error.statusCode === 400) {
    apiResponse = error
    console.log('✅ Error is API response itself:', apiResponse)
  }
  else if (error.response?.data) {
    apiResponse = error.response.data
    console.log('✅ Found error.response.data:', apiResponse)
  }
  else if (error.data?.statusCode === 400) {
    apiResponse = error.data
    console.log('✅ Found error.data:', apiResponse)
  }
  
  if (apiResponse) {
    console.log('🔍 Processing API Response:')
    console.log('- statusCode:', apiResponse.statusCode)
    console.log('- error:', apiResponse.error)
    console.log('- message:', apiResponse.message)
    console.log('- data:', apiResponse.data)
    console.log('- data.bank_response:', apiResponse.data?.bank_response)
  }
  
  let errorCode = 'UNKNOWN'
  let bankResponse = null
  
  if (apiResponse) {
    errorCode = apiResponse.error || 'UNKNOWN'
    console.log(`✅ Setting error code to: ${errorCode}`)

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
    console.log('✅ Merged bank_response into error details')
  }

  const finalTransactionRef = transactionRef || apiResponse?.data?.TRANSACTION_REF
  
  console.log('📋 Final error details:', errorDetails)
  console.log(`📋 Error code should be: ${errorCode}`)
  
  errorModalData.value = {
    title: title || 'Error',
    message: errorMessage,
    details: errorDetails,
    transactionRef: finalTransactionRef
  }
  
  // แสดง modal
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
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return dateTimeString
  }
}

// Reject functions
async function handleReject(record) {
  try {
    selectedTransfer.value = record
    rejectReason.value = '' // รีเซ็ตเหตุผล
    rejectModalVisible.value = true // เปิด modal
  } catch (error) {
    console.error('❌ Error opening reject modal:', error)
  }
}

async function confirmReject() {
  if (!selectedTransfer.value || !rejectReason.value.trim()) {
    message.warning('Please provide a rejection reason')
    return
  }

  // ใช้ rejectLoading สำหรับ modal แทน
  rejectLoading.value = true

  try {
    const transactionRef = getTransactionRef(selectedTransfer.value)

    if (!transactionRef) {
      throw new Error('Transaction reference not found')
    }

    console.log('🔴 Component: Rejecting transfer:', transactionRef, 'Reason:', rejectReason.value)

    // เรียก API reject ผ่าน store
    await transferStore.rejectTransfer(transactionRef, rejectReason.value.trim())
    
    message.success(`Transfer ${transactionRef} rejected successfully`)
    
    // ปิด modal และรีเซ็ตค่า
    rejectModalVisible.value = false
    selectedTransfer.value = null
    rejectReason.value = ''
    
    // Emit event เพื่อแจ้ง parent component ให้ refresh ข้อมูล
    emit('refresh')
    
  } catch (error) {
    console.error('❌ Reject failed:', error)
    message.error(`Reject failed: ${error.message}`)
  } finally {
    rejectLoading.value = false
  }
}

function cancelReject() {
  console.log('❌ Component: Reject cancelled by user')
  rejectModalVisible.value = false
  selectedTransfer.value = null
  rejectReason.value = ''
}

function handleCancel(record) {
  emit('cancel', record)
}

function handleResubmit(record) {
  emit('resubmit', record)
}

function handleDownloadReceipt(record) {
  message.info(`Download receipt for: ${record.TRANSACTION_REF}`)
}

// Delete functions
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

    console.log('🗑️ Component: Deleting transfer:', transactionRef)

    await transferStore.deleteTransfers(transactionRef)

    message.success(`Transfer ${transactionRef} deleted successfully`)

    deleteModalVisible.value = false
    selectedTransfer.value = null

    emit('delete', { transactionRef })
    emit('refresh')

  } catch (err) {
    console.error('❌ Component: Delete failed:', err)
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

  console.log('🗑️ Component: Opening delete confirmation for:', transactionRef)
  
  selectedTransfer.value = record
  deleteModalVisible.value = true
}

function cancelDelete() {
  console.log('❌ Component: Delete cancelled by user')
  deleteModalVisible.value = false
  selectedTransfer.value = null
}

function handleEmptyAction() {
  router.push('/')
}

onMounted(() => {
  pagination.value.total = visibleData.value.length
  console.log('✅ Component mounted, current user role:', currentUserRole.value)
  console.log('✅ isChecker:', isChecker.value)
  console.log('✅ isMaker:', isMaker.value)
})
</script>

<style scoped>
/* Success Modal Styles */
.success-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  border: 2px solid #d1fae5;
}

.success-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border-bottom: 2px solid #10b981;
  border-radius: 12px 12px 0 0;
}

.success-modal :deep(.ant-modal-title) {
  color: #059669;
  font-weight: 700;
}

.success-modal-content {
  text-align: center;
  padding: 16px 0;
}

.success-icon {
  font-size: 48px;
  color: #10b981;
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
}

.success-icon :deep(.anticon) {
  font-size: 48px;
}

.success-message {
  margin-bottom: 24px;
}

.success-title {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.success-code {
  font-size: 14px;
  color: #059669;
  font-weight: 600;
  background: #d1fae5;
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
  margin-bottom: 16px;
}

.success-details {
  margin: 20px 0;
  text-align: left;
}

.success-details :deep(.ant-collapse) {
  background: #f9fafb;
  border: 1px solid #d1fae5;
  border-radius: 8px;
}

.success-details :deep(.ant-collapse-header) {
  font-weight: 600;
  color: #059669;
}

.success-details :deep(.ant-collapse-content) {
  background: #ffffff;
}

.success-details .detail-item {
  display: flex;
  margin-bottom: 8px;
  padding: 4px 0;
  border-bottom: 1px solid #f3f4f6;
}

.success-details .detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.success-details .detail-label {
  font-weight: 600;
  color: #6b7280;
  min-width: 160px;
  font-size: 13px;
}

.success-details .detail-value {
  color: #374151;
  flex: 1;
  font-size: 13px;
  word-break: break-all;
}

.success-details .status-tag {
  font-size: 12px;
  padding: 2px 8px;
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.close-success-btn {
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  border: none;
  border-radius: 8px;
  padding: 0 24px;
  height: 36px;
  font-weight: 600;
  color: white;
}

.close-success-btn:hover {
  background: linear-gradient(135deg, #047857 0%, #0da271 100%);
  transform: translateY(-1px);
  color: white;
}

.refresh-success-btn {
  background: transparent;
  border: 2px solid #059669;
  border-radius: 8px;
  padding: 0 16px;
  height: 36px;
  font-weight: 600;
  color: #059669;
  display: flex;
  align-items: center;
  gap: 6px;
}

.refresh-success-btn:hover {
  background: #059669;
  color: white;
  border-color: #059669;
}

/* Responsive for Success Modal */
@media (max-width: 768px) {
  .success-modal :deep(.ant-modal) {
    max-width: 90vw;
  }
  
  .success-details .detail-item {
    flex-direction: column;
    gap: 4px;
  }
  
  .success-details .detail-label {
    min-width: auto;
  }
  
  .success-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .close-success-btn,
  .refresh-success-btn {
    width: 100%;
    justify-content: center;
  }
}
/* Error Modal Styles */
.error-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  border: 2px solid #fde8e8;
}

.error-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border-bottom: 2px solid #f87171;
  border-radius: 12px 12px 0 0;
}

.error-modal :deep(.ant-modal-title) {
  color: #dc2626;
  font-weight: 700;
}

.error-modal-content {
  text-align: center;
  padding: 16px 0;
}

.error-icon {
  font-size: 48px;
  color: #ef4444;
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
}

.error-icon :deep(.anticon) {
  font-size: 48px;
}

.error-message {
  margin-bottom: 24px;
}

.error-title {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.error-code {
  font-size: 14px;
  color: #dc2626;
  font-weight: 600;
  background: #fee2e2;
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
  margin-bottom: 16px;
}

.error-details {
  margin: 20px 0;
  text-align: left;
}

.error-details :deep(.ant-collapse) {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.error-details :deep(.ant-collapse-header) {
  font-weight: 600;
  color: #4b5563;
}

.error-details :deep(.ant-collapse-content) {
  background: #ffffff;
}

.details-content {
  padding: 8px 0;
}

.detail-item {
  display: flex;
  margin-bottom: 8px;
  padding: 4px 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.detail-label {
  font-weight: 600;
  color: #6b7280;
  min-width: 140px;
  font-size: 13px;
}

.detail-value {
  color: #374151;
  flex: 1;
  font-size: 13px;
  word-break: break-all;
}

.error-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.close-error-btn {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border: none;
  border-radius: 8px;
  padding: 0 24px;
  height: 36px;
  font-weight: 600;
}

.close-error-btn:hover {
  background: linear-gradient(135deg, #c22121 0%, #e03c3c 100%);
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 768px) {
  .error-modal :deep(.ant-modal) {
    max-width: 90vw;
  }
  
  .detail-item {
    flex-direction: column;
    gap: 4px;
  }
  
  .detail-label {
    min-width: auto;
  }
}
/* Modal Styles Enhancement */
:deep(.ant-modal) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.ant-modal-content) {
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(10, 20, 110, 0.2);
  border: 1px solid rgba(10, 20, 110, 0.1);
}

:deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-bottom: 2px solid #e8ecf7;
  padding: 20px 24px;
  border-radius: 12px 12px 0 0;
}

:deep(.ant-modal-title) {
  color: #0A146E;
  font-weight: 700;
  font-size: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.ant-modal-body) {
  padding: 24px;
}

:deep(.ant-modal-footer) {
  border-top: 1px solid #e8ecf7;
  padding: 16px 24px;
  background: #f9fafb;
  border-radius: 0 0 12px 12px;
}

/* Delete Modal Specific Styles */
:deep(.ant-modal-content .ant-modal-header) {
  position: relative;
}

:deep(.ant-modal-content .ant-modal-header)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(to bottom, #dc2626, #ef4444);
}

:deep(.ant-modal-content[class*="delete"] .ant-modal-title) {
  color: #dc2626;
}

/* Reject Modal Specific Styles */
:deep(.ant-modal-content[class*="reject"] .ant-modal-header)::before {
  background: linear-gradient(to bottom, #f59e0b, #fbbf24);
}

:deep(.ant-modal-content[class*="reject"] .ant-modal-title) {
  color: #f59e0b;
}

/* Modal Content Enhancement */
.delete-confirmation-content {
  text-align: center;
  padding: 8px 0;
}

.delete-confirmation-content p {
  margin-bottom: 16px;
  font-size: 15px;
  color: #4b5563;
  line-height: 1.6;
}

.delete-confirmation-content strong {
  color: #0A146E;
  font-weight: 700;
  background: linear-gradient(135deg, #f0f5ff 0%, #e8ecf7 100%);
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid rgba(10, 20, 110, 0.1);
}

.delete-warning {
  color: #dc2626;
  font-weight: 600;
  font-size: 14px;
  padding: 12px;
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.05) 0%, rgba(239, 68, 68, 0.05) 100%);
  border-radius: 8px;
  border-left: 4px solid #dc2626;
  margin: 16px 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-warning::before {
  content: '⚠';
  font-size: 16px;
}

/* Reject Modal Content */
.reject-modal-content {
  padding: 8px 0;
}

.reject-modal-content p {
  margin-bottom: 20px;
  font-size: 15px;
  color: #4b5563;
  line-height: 1.6;
}

.reject-reason-section {
  margin: 24px 0;
  background: white;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid #f3f4f6;
  transition: all 0.3s ease;
}

.reject-reason-section:hover {
  border-color: #0A146E;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.08);
}

.reason-label {
  display: block;
  margin-bottom: 12px;
  font-weight: 700;
  color: #0A146E;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.reject-reason-input {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  font-size: 14px;
  transition: all 0.3s ease;
  padding: 12px;
}

.reject-reason-input:hover {
  border-color: #0A146E;
}

.reject-reason-input:focus {
  border-color: #0A146E;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1);
}

:deep(.reject-reason-input .ant-input) {
  font-size: 14px;
  line-height: 1.5;
}

:deep(.reject-reason-input .ant-input-data-count) {
  color: #6b7280;
  font-size: 12px;
}

.reject-warning {
  color: #dc2626;
  font-weight: 600;
  font-size: 14px;
  padding: 12px;
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.05) 0%, rgba(239, 68, 68, 0.05) 100%);
  border-radius: 8px;
  border-left: 4px solid #dc2626;
  margin: 20px 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.reject-warning::before {
  content: '⚠';
  font-size: 16px;
}

/* Modal Buttons Enhancement */
:deep(.ant-modal-footer .ant-btn) {
  border-radius: 8px;
  font-weight: 600;
  padding: 8px 24px;
  height: 40px;
  transition: all 0.3s ease;
}

:deep(.ant-modal-footer .ant-btn-default) {
  border: 2px solid #e8e8e8;
  color: #4b5563;
}

:deep(.ant-modal-footer .ant-btn-default:hover) {
  border-color: #0A146E;
  color: #0A146E;
  background: transparent;
}

:deep(.ant-modal-footer .ant-btn-primary) {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
}

:deep(.ant-modal-footer .ant-btn-primary:hover) {
  background: linear-gradient(135deg, #c22121 0%, #e03c3c 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
}

:deep(.ant-modal-footer .ant-btn-primary:active) {
  transform: translateY(0);
}

:deep(.ant-modal-footer .ant-btn-primary[disabled]) {
  background: #d1d5db;
  box-shadow: none;
  transform: none;
}

/* Reject Modal Specific Button */
:deep(.ant-modal-footer .ant-btn-dangerous) {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}

:deep(.ant-modal-footer .ant-btn-dangerous:hover) {
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

/* Loading State */
:deep(.ant-modal-confirm-loading .ant-btn) {
  position: relative;
  overflow: hidden;
}

:deep(.ant-modal-confirm-loading .ant-btn::after) {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  100% {
    left: 100%;
  }
}

/* Responsive Modal */
@media (max-width: 768px) {
  :deep(.ant-modal) {
    max-width: calc(100vw - 32px);
    margin: 16px auto;
  }
  
  :deep(.ant-modal-content) {
    margin: 0 12px;
  }
  
  :deep(.ant-modal-body) {
    padding: 20px 16px;
  }
  
  .reject-reason-section {
    padding: 16px;
  }
  
  :deep(.ant-modal-footer .ant-btn) {
    padding: 8px 16px;
    font-size: 14px;
  }
}

/* Animation for Modal Appearance */
:deep(.ant-modal-zoom-enter),
:deep(.ant-modal-zoom-appear) {
  animation: modalZoomIn 0.3s cubic-bezier(0.215, 0.61, 0.355, 1);
}

:deep(.ant-modal-zoom-leave) {
  animation: modalZoomOut 0.3s cubic-bezier(0.215, 0.61, 0.355, 1);
}

@keyframes modalZoomIn {
  0% {
    transform: scale(0.8);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes modalZoomOut {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(0.8);
    opacity: 0;
  }
}

.action-buttons-horizontal {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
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
  flex-shrink: 0;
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

/* เพิ่ม animation spin สำหรับ icon redo */
.spin-icon {
  animation: spin 1.5s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* สไตล์สำหรับปุ่มต่างๆ */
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

.edit-btn {
  color: #1890ff;
  border-color: #1890ff;
  background: transparent;
}

.edit-btn:hover:not(:disabled) {
  background-color: #1890ff;
  color: white;
  border-color: #1890ff;
}

.delete-btn {
  background: linear-gradient(135deg, #ee3f3f 0%, #a80808 100%);
  border: none;
  color: white;
}

.delete-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #c22121 0%, #e03c3c 100%);
  color: white;
}

.approve-l1-btn, .approve-l2-btn {
  background: linear-gradient(135deg, #23c747 0%, #02771e 100%);
  border: none;
  color: white;
}

.approve-l1-btn:hover:not(:disabled), .approve-l2-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #00a823 0%, #00d432 100%);
  color: white;
}

.reject-btn, .cancel-btn {
  background: linear-gradient(135deg, #ee3f3f 0%, #a80808 100%);
  border: none;
  color: white;
}

.reject-btn:hover:not(:disabled), .cancel-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #c22121 0%, #e03c3c 100%);
  color: white;
}

.resubmit-btn {
  color: #f59e0b;
  border-color: #f59e0b;
  background: transparent;
}

.resubmit-btn:hover:not(:disabled) {
  background-color: #f59e0b;
  color: white;
  border-color: #f59e0b;
}

.download-btn {
  color: #0A146E;
  border-color: #0A146E;
  background: transparent;
}

.download-btn:hover:not(:disabled) {
  background-color: #0A146E;
  color: white;
  border-color: #0A146E;
}

/* Modal Styles */
.delete-warning {
  color: #dc2626;
  font-weight: 500;
  margin-top: 8px;
}

.reject-modal-content {
  padding: 8px 0;
}

.reject-reason-section {
  margin: 16px 0;
}

.reason-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #0A146E;
}

.reject-reason-input {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
}

.reject-reason-input:focus {
  border-color: #0A146E;
}

.reject-warning {
  color: #dc2626;
  font-weight: 500;
  margin-top: 12px;
  font-size: 12px;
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
  /* border: 1px solid #e8e8e8; */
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

/* Custom cell styles - เพิ่มสีสันให้กับข้อความในตาราง */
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
  
  .action-buttons-horizontal {
    gap: 4px;
  }
  
  .action-btn {
    padding: 0 4px;
    font-size: 11px;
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
  
  .action-buttons-horizontal {
    flex-direction: column;
    gap: 4px;
  }
  
  .action-btn {
    width: 100%;
    justify-content: flex-start;
    padding: 0 12px;
  }
  
  .btn-text {
    display: inline;
  }
}
</style>