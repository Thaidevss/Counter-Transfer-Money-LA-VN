<template>
  <div class="transfer-authorization-container">

    <!-- ✅ Inline Progress Overlay - ไม่ต้อง import component ภายนอก -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showProgress" class="progress-overlay">
          <div class="progress-box">
            <!-- Header -->
            <div class="progress-header-row">
              <a-tag class="processing-tag">PROCESSING</a-tag>
              <span class="progress-title-text">{{ progressData.message }}</span>
              <span class="progress-timer">⏱ {{ progressData.time }}</span>
            </div>

            <p class="progress-desc">{{ progressData.description }}</p>

            <!-- Steps -->
            <div class="progress-steps">
              <div
                v-for="(step, i) in progressData.steps"
                :key="i"
                :class="['progress-step', step.status]"
              >
                <div class="step-dot">
                  <span v-if="step.status === 'completed'" class="step-check">✓</span>
                  <div v-else-if="step.status === 'processing'" class="spinner"></div>
                  <span v-else class="step-num">{{ i + 1 }}</span>
                </div>
                <div class="step-content">
                  <span class="step-label">{{ step.label }}</span>
                  <span v-if="step.time" class="step-time">{{ step.time }}</span>
                </div>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="progress-bar-wrap">
              <div class="progress-bar-info">
                <span>Processing Progress</span>
                <span class="progress-pct">{{ progressData.percentage }}%</span>
              </div>
              <div class="progress-bar-bg">
                <div
                  class="progress-bar-fill"
                  :style="{ width: progressData.percentage + '%' }"
                ></div>
              </div>
              <div v-if="progressData.percentage < 100" class="progress-eta">
                Please wait, do not close this window...
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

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

          <a-button
            @click="handleRefresh"
            :loading="loading"
            class="refresh-btn"
            size="small"
          >
            <template #icon><reload-outlined /></template>
            Refresh
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics Dashboard -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard" v-if="showSummary">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon"><file-text-outlined /></div>
          <div class="metric-content">
            <div class="metric-value">{{ visibleData.length }}</div>
            <div class="metric-label">Total Transfers</div>
            <div class="metric-sub">{{ getStatusText(props.status) }} status</div>
          </div>
        </div>
      </a-col>

      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon"><euro-outlined /></div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrencyShort(totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ formatCurrencyShort(averageAmount) }} avg</div>
          </div>
        </div>
      </a-col>

      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon"><check-circle-outlined /></div>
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
          <div class="metric-icon"><clock-circle-outlined /></div>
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
            class="action-btn quick-action-btn refresh-btn-bar"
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
            <template #prefix><search-outlined /></template>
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
            <template v-if="column.key === 'index'">
              <div class="sequence-number">{{ record.index }}</div>
            </template>

            <template v-if="column.key === 'transactionRef'">
              <div class="batch-id-cell">
                <div class="batch-id-code">{{ record.TRANSACTION_REF || record.transaction_ref }}</div>
                <div class="batch-meta">
                  <span class="batch-creator">{{ record.CREATE_BY || 'N/A' }}</span>
                  <span class="batch-date">{{ formatDateTime(record.CREATE_DATE || record.createdAt || record.created_at || 'N/A') }}</span>
                </div>
              </div>
            </template>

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

            <template v-if="column.key === 'beneficiary_info'">
              <div class="person-info">
                <div class="person-name beneficiary-name">{{ record.ACCOUNT_NAME || record.Receiver_name }}</div>
                <div class="person-details">
                  <span class="bank-name">{{ getBankName(record.BANK_CODE) }}</span>
                  <span class="account-number">{{ record.ACCOUNT_NO }}</span>
                </div>
              </div>
            </template>

            <template v-if="column.key === 'amount'">
              <div class="amount-cell">
                <div class="amount-main">{{ formatCurrencyShort(record.SENDING_AMOUNT) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.SENDING_CURRENCY || 'VND' }}</span>
                  <span class="exchange">≈ {{ formatCurrencyShort(record.PAYOUT_AMOUNT) }} {{ record.PAYOUT_CURRENCY }}</span>
                </div>
              </div>
            </template>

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

            <template v-if="column.key === 'actions'">
              <div class="action-buttons">
                <a-tooltip title="View Details">
                  <a-button size="small" type="link" @click="handleViewDetails(record)" class="action-btn view">
                    <eye-outlined />
                  </a-button>
                </a-tooltip>

                <a-tooltip title="Edit Transfer">
                  <a-button size="small" type="link" @click="handleEdit(record)" :disabled="isEditDisabled(record)" class="action-btn edit">
                    <edit-outlined />
                  </a-button>
                </a-tooltip>

                <a-tooltip title="Delete Transfer">
                  <a-button size="small" danger type="text" @click="handleDelete(record)" :disabled="isDeleteDisabled(record)" class="action-btn delete">
                    <delete-outlined />
                  </a-button>
                </a-tooltip>

                <!-- ✅ ปุ่ม L1 - ไม่มี :loading -->
                <a-tooltip title="Authorize Level 1" v-if="showApproveL1(record)">
                  <a-button
                    size="small"
                    :type="record.status === 'pending' ? 'primary' : 'default'"
                    @click="handleApproveLevel1(record)"
                    :disabled="isApproveL1Disabled(record) || isLoading(record, 'level1')"
                    class="action-btn authorize"
                  >
                    <check-outlined />
                  </a-button>
                </a-tooltip>

                <!-- ✅ ปุ่ม L2 - ไม่มี :loading -->
                <a-tooltip title="Authorize Level 2" v-if="showApproveL2(record)">
                  <a-button
                    size="small"
                    :type="record.status === 'authorized_level1' ? 'primary' : 'default'"
                    @click="handleApproveLevel2(record)"
                    :disabled="isApproveL2Disabled(record) || isLoading(record, 'level2')"
                    class="action-btn authorize-l2"
                  >
                    <safety-certificate-outlined />
                  </a-button>
                </a-tooltip>

                <a-tooltip title="Reject Transfer" v-if="showRejectButton(record)">
                  <a-button size="small" danger type="text" @click="handleReject(record)" :disabled="isLoading(record, 'reject')" class="action-btn reject">
                    <close-outlined />
                  </a-button>
                </a-tooltip>
              </div>
            </template>
          </template>

          <template #emptyText>
            <div class="empty-state">
              <file-search-outlined class="empty-icon" />
              <div class="empty-text">
                <h3>{{ emptyDescription }}</h3>
                <p v-if="searchText">No transfers found matching "{{ searchText }}"</p>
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
    <a-modal v-model:open="modalVisible" :title="`Transfer Details - ${selectedTransfer?.TRANSACTION_REF || ''}`" width="900px" :footer="null" class="transfer-details-modal" centered>
      <TransferDetails :transfer="selectedTransfer" v-if="selectedTransfer" />
    </a-modal>

    <!-- Delete Modal -->
    <a-modal v-model:open="deleteModalVisible" title="Confirm Delete" @ok="confirmDelete" @cancel="cancelDelete" :confirm-loading="deleteLoading" ok-text="Delete" cancel-text="Cancel" ok-type="danger">
      <div v-if="selectedTransfer" class="delete-modal-content">
        <p>Are you sure you want to delete transfer <strong>{{ selectedTransfer.TRANSACTION_REF }}</strong>?</p>
        <p class="delete-warning">This action cannot be undone.</p>
      </div>
    </a-modal>

    <!-- Reject Modal -->
    <a-modal v-model:open="rejectModalVisible" title="Reject Transfer" @ok="confirmReject" @cancel="cancelReject" :confirm-loading="rejectLoading" ok-text="Reject" cancel-text="Cancel" ok-type="danger">
      <div v-if="selectedTransfer" class="reject-modal-content">
        <p>Are you sure you want to reject transfer <strong>{{ selectedTransfer.TRANSACTION_REF }}</strong>?</p>
        <div class="reject-reason-section">
          <label for="reject-reason" class="reason-label">Rejection Reason:</label>
          <a-textarea id="reject-reason" v-model:value="rejectReason" placeholder="Please provide the reason for rejection..." :rows="4" :maxlength="500" show-count class="reject-reason-input" />
        </div>
        <p class="reject-warning">This action cannot be undone.</p>
      </div>
    </a-modal>

    <!-- Error Modal -->
    <a-modal v-model:open="errorModalVisible" :title="errorModalData.title" width="500px" :footer="null" class="banking-error-modal" centered :closable="true" :mask-closable="false">
      <div class="error-modal-content">
        <div class="error-header">
          <div class="error-icon"><close-circle-outlined /></div>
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
                  <div class="detail-item"><span class="detail-label">Transaction Ref:</span><span class="detail-value">{{ errorModalData.transactionRef }}</span></div>
                  <div class="detail-item"><span class="detail-label">Error Message:</span><span class="detail-value error-message">{{ errorModalData.details.response_message }}</span></div>
                  <div class="detail-item"><span class="detail-label">Error Time:</span><span class="detail-value">{{ formatDateTime(errorModalData.details.response_time) }}</span></div>
                  <div class="detail-item" v-if="errorModalData.details.response_id"><span class="detail-label">Reference ID:</span><span class="detail-value">{{ errorModalData.details.response_id }}</span></div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </a-card>
        </div>
        <div class="error-actions">
          <a-button type="primary" @click="handleErrorClose" class="close-error-btn" size="middle"><close-outlined /> Close</a-button>
          <a-button @click="handleErrorRetry" v-if="errorModalData.retryAction" class="retry-error-btn" size="middle"><reload-outlined /> Retry</a-button>
        </div>
      </div>
    </a-modal>

    <!-- Success Modal -->
    <a-modal v-model:open="successModalVisible" :title="successModalData.title" width="500px" :footer="null" class="banking-success-modal" centered :closable="true" :mask-closable="false">
      <div class="success-modal-content">
        <div class="success-header">
          <div class="success-icon"><check-circle-outlined /></div>
          <div class="success-title-section">
            <h3 class="success-title">{{ successModalData.title }}</h3>
            <p class="success-subtitle">{{ successModalData.message }}</p>
          </div>
        </div>
        <div class="success-details" v-if="successModalData.details || successModalData.bankResponse">
          <a-card class="success-card" size="small">
            <div class="success-code-display">
              <span class="success-code-label">Success Code:</span>
              <a-tag color="green" class="success-code">{{ successModalData.details?.response_code || successModalData.bankResponse?.response_code || '000' }}</a-tag>
            </div>
            <a-collapse :bordered="false" class="success-collapse">
              <a-collapse-panel key="1" header="Transaction Details">
                <div class="details-grid">
                  <div class="detail-item"><span class="detail-label">Transaction Ref:</span><span class="detail-value">{{ successModalData.transactionRef }}</span></div>
                  <div class="detail-item"><span class="detail-label">Status:</span><a-tag color="green" class="status-tag"><check-circle-outlined /> Success</a-tag></div>
                  <div class="detail-item" v-if="successModalData.details?.response_time"><span class="detail-label">Completed At:</span><span class="detail-value">{{ formatDateTime(successModalData.details.response_time) }}</span></div>
                </div>
              </a-collapse-panel>
            </a-collapse>
          </a-card>
        </div>
        <div class="success-actions">
          <a-button type="primary" @click="closeSuccessModal" class="close-success-btn" size="middle"><check-outlined /> Confirm</a-button>
          <a-button @click="refreshAfterSuccess" class="refresh-success-btn" size="middle"><reload-outlined /> Refresh List</a-button>
        </div>
      </div>
    </a-modal>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  EyeOutlined, CloseOutlined, CheckOutlined, ReloadOutlined,
  ExportOutlined, FileTextOutlined, EuroOutlined, ClockCircleOutlined,
  CheckCircleOutlined, CloseCircleOutlined, SafetyCertificateOutlined,
  DeleteOutlined, SearchOutlined, EditOutlined, ArrowUpOutlined, FileSearchOutlined
} from '@ant-design/icons-vue'
import { useBankStore } from '../../stores/bank'
import TransferDetails from './TransferDetails.vue'
import { useTransferStore } from '../../stores/transfer'
import { exportTransfersToExcel } from '../../utils/excelExport'

const transferStore = useTransferStore()
const bankStore = useBankStore()
const router = useRouter()

// ─── Props & Emits ────────────────────────────────────────────────────────
const props = defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  status: { type: String, default: 'pending' }
})
const emit = defineEmits(['refresh', 'approve-level1', 'approve-level2', 'reject', 'cancel', 'resubmit', 'edit', 'delete'])

// ─── State ────────────────────────────────────────────────────────────────
const exportLoading = ref(false)
const searchText = ref('')
const modalVisible = ref(false)
const selectedTransfer = ref(null)
const deleteModalVisible = ref(false)
const deleteLoading = ref(false)
const rejectModalVisible = ref(false)
const rejectReason = ref('')
const rejectLoading = ref(false)
const approveLoading = ref({ level1: {}, level2: {}, reject: {} })

const pagination = ref({
  current: 1, pageSize: 12, total: 0,
  showSizeChanger: true, showQuickJumper: true,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transfers`,
  size: 'small'
})

// ─── Progress State ───────────────────────────────────────────────────────
const showProgress = ref(false)
const progressStartTime = ref(null)
const progressData = ref({ message: '', description: '', steps: [], percentage: 0, time: '00:00' })

// ─── Modal State ──────────────────────────────────────────────────────────
const errorModalVisible = ref(false)
const errorModalData = ref({ title: '', message: '', details: null, transactionRef: '', retryAction: null })
const successModalVisible = ref(false)
const successModalData = ref({ title: '', message: '', details: null, transactionRef: '', bankResponse: null })

// ─── Loading helpers ──────────────────────────────────────────────────────
function getTransactionRef(record) { return record.TRANSACTION_REF || record.transaction_ref || record.id }
function startLoading(record, type) { const id = getTransactionRef(record); if (id) approveLoading.value[type][id] = true }
function stopLoading(record, type) { const id = getTransactionRef(record); if (id) approveLoading.value[type][id] = false }
function isLoading(record, type) { const id = getTransactionRef(record); return !!approveLoading.value[type][id] }

// ─── Role ─────────────────────────────────────────────────────────────────
const currentUserRole = computed(() => {
  try { const user = JSON.parse(localStorage.getItem('user')) || {}; return user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker' }
  catch { return 'maker' }
})
const isChecker = computed(() => ['checker', 'approver'].includes(currentUserRole.value?.toString().toLowerCase()))
const isMaker = computed(() => ['maker', 'operator'].includes(currentUserRole.value?.toString().toLowerCase()))

function showApproveL1(record) { return isChecker.value && record.status === 'pending' }
function isApproveL1Disabled(record) { return record.status === 'authorized_level1' }
function showApproveL2(record) { return isChecker.value && record.status === 'authorized_level1' }
function isApproveL2Disabled(record) { return record.status === 'authorized_level2' }
function showRejectButton(record) { return isChecker.value && ['pending', 'authorized_level1'].includes(record.status) }
function isEditDisabled(record) { return ['authorized_level1', 'authorized_level2'].includes(record.status) }
function isDeleteDisabled(record) { return ['authorized_level1', 'authorized_level2'].includes(record.status) }

// ─── Visible Data ─────────────────────────────────────────────────────────
const specialDepCode = import.meta.env.VITE_SPECIAL_DEP_CODE
const visibleData = computed(() => {
  const u = JSON.parse(localStorage.getItem('user')) || {}
  const name = u.EMPNAME || u.USERAD || ''
  const branch = u.BRN_CODE
  const dep = u.DEP_CODE || ''

  if (isMaker.value) return props.data.filter(item => { const cb = item.CREATE_BY || ''; return cb.includes(name) && cb.includes(branch) })
  if (isChecker.value) {
    if (dep === specialDepCode) return props.data
    return props.data.filter(item => {
      const cb = item.CREATE_BY || ''
      return cb.includes(branch) || (item.BRN_CODE || item.branch_code || '') === branch || (item.MAKER_BRN_CODE || item.maker_branch || '') === branch
    })
  }
  return []
})

// ─── Text helpers ─────────────────────────────────────────────────────────
function getPageTitle() {
  return { pending: 'Review Pending Transfers', authorized_level1: 'Authorized Level 1 Transfers', authorized_level2: 'Authorized Level 2 Transfers', processing: 'Processing Transfers', success: 'Completed Transfers', failed: 'Failed Transfers', rejected: 'Rejected Transfers', deleted: 'Deleted Transfers' }[props.status] || 'Transfer Management'
}
function getStepText() {
  return { pending: 'Monitor and authorize individual transfers with detailed information', authorized_level1: 'Review transfers authorized at level 1', authorized_level2: 'Review transfers authorized at level 2', processing: 'Track transfer processing progress and results', success: 'View completed transfer history', failed: 'Review failed transfers and error details', rejected: 'Review rejected transfers and reasons', deleted: 'View deleted transfer records' }[props.status] || 'Individual transfer management'
}
function getStatusText(status) {
  return { pending: 'Pending', authorized_level1: 'Authorized L1', authorized_level2: 'Authorized L2', processing: 'Processing', success: 'Success', failed: 'Failed', rejected: 'Rejected', deleted: 'Deleted' }[status] || status
}

// ─── Computed ─────────────────────────────────────────────────────────────
const showSummary = computed(() => visibleData.value.length >= 0)
const showExport = computed(() => visibleData.value.length >= 0)
const totalAmount = computed(() => visibleData.value.reduce((s, i) => s + parseFloat(i.SENDING_AMOUNT || 0), 0))
const averageAmount = computed(() => visibleData.value.length > 0 ? totalAmount.value / visibleData.value.length : 0)
const lastUpdated = computed(() => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
const getCurrentDate = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const getSuccessCount = () => visibleData.value.filter(i => i.status === 'success').length
const getSuccessRate = () => visibleData.value.length === 0 ? 0 : Math.round((getSuccessCount() / visibleData.value.length) * 100)
const emptyDescription = computed(() => ({ pending: 'No pending transfers', authorized_level1: 'No level 1 authorized transfers', authorized_level2: 'No level 2 authorized transfers', processing: 'No processing transfers', success: 'No completed transfers', failed: 'No failed transfers', rejected: 'No rejected transfers', deleted: 'No deleted transfers' }[props.status] || 'No transfers found'))
const emptyActionText = computed(() => 'Create New Transfer')

const columns = computed(() => [
  { title: 'No.', key: 'index', width: 60, fixed: 'left', align: 'center' },
  { title: 'Reference', key: 'transactionRef', width: 180 },
  { title: 'Sender', key: 'sender_info', width: 200 },
  { title: 'Beneficiary', key: 'beneficiary_info', width: 200 },
  { title: 'Amount', key: 'amount', width: 140, sorter: (a, b) => (a.SENDING_AMOUNT || 0) - (b.SENDING_AMOUNT || 0) },
  { title: 'Status', key: 'status', width: 120, filters: [{ text: 'Pending', value: 'pending' }, { text: 'Auth L1', value: 'authorized_level1' }, { text: 'Auth L2', value: 'authorized_level2' }, { text: 'Processing', value: 'processing' }, { text: 'Success', value: 'success' }, { text: 'Failed', value: 'failed' }, { text: 'Rejected', value: 'rejected' }, { text: 'Deleted', value: 'Deleted' }] },
  { title: 'Actions', key: 'actions', width: 180, fixed: 'right' }
])

const filteredData = computed(() => {
  if (!searchText.value) return visibleData.value
  const s = searchText.value.toLowerCase()
  return visibleData.value.filter(i => i.TRANSACTION_REF?.toLowerCase().includes(s) || i.SENDER_NAME?.toLowerCase().includes(s) || i.ACCOUNT_NAME?.toLowerCase().includes(s) || i.ACCOUNT_NO?.includes(s) || i.CREATE_BY?.toLowerCase().includes(s))
})

const filteredDataWithIndex = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize + 1
  return filteredData.value.map((item, i) => ({ ...item, index: start + i }))
})

// ─── Format helpers ───────────────────────────────────────────────────────
function getBankName(code) { if (!code) return 'N/A'; const b = bankStore.banks.find(b => b.code === code); return b ? b.name : code }
function formatIdType(t) { return { ID: 'ID', PP: 'Passport', DL: 'License' }[t] || t }
function formatCurrencyShort(amount) {
  if (!amount && amount !== 0) return '0'
  const n = parseFloat(amount); if (isNaN(n)) return '0'
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B'
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M'
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K'
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}
function formatDateShort(d) { if (!d) return '-'; try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) } catch { return d } }
function formatTimeShort(d) { if (!d) return ''; try { return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) } catch { return '' } }
function formatDateTime(d) { if (!d) return 'N/A'; try { return new Date(d).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) } catch { return d } }
function getStatusColor(s) { return { pending: 'orange', authorized_level1: 'blue', authorized_level2: 'purple', processing: 'blue', success: 'green', failed: 'red', rejected: 'red', deleted: 'default' }[s] || 'default' }
function getStatusIcon(s) { return { pending: ClockCircleOutlined, authorized_level1: CheckCircleOutlined, authorized_level2: SafetyCertificateOutlined, processing: ClockCircleOutlined, success: CheckCircleOutlined, failed: CloseCircleOutlined, rejected: CloseCircleOutlined, deleted: DeleteOutlined }[s] || ClockCircleOutlined }

// ─── Progress System ──────────────────────────────────────────────────────
function startProgress(msg, description = '', steps = []) {
  progressData.value = {
    message: msg,
    description,
    steps: steps.map(s => ({ ...s, status: 'pending' })),
    percentage: 0,
    time: '00:00'
  }
  progressStartTime.value = new Date()
  showProgress.value = true
  tickTimer()
}

function tickTimer() {
  if (!showProgress.value || !progressStartTime.value) return
  const diff = new Date() - progressStartTime.value
  const m = Math.floor(diff / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  progressData.value.time = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  if (progressData.value.percentage < 100) setTimeout(tickTimer, 1000)
}

function updateProgress(percentage, currentStep = null) {
  progressData.value.percentage = percentage
  if (currentStep !== null && progressData.value.steps[currentStep]) {
    progressData.value.steps[currentStep].status = 'processing'
    progressData.value.steps[currentStep].time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    if (currentStep > 0) progressData.value.steps[currentStep - 1].status = 'completed'
  }
}

function completeProgress() {
  progressData.value.steps.forEach(s => { s.status = 'completed' })
  progressData.value.percentage = 100
}

function hideProgress() {
  showProgress.value = false
  progressStartTime.value = null
  progressData.value = { message: '', description: '', steps: [], percentage: 0, time: '00:00' }
}

// ─── Modal helpers ────────────────────────────────────────────────────────
function showSuccessModal(title, msg, details = null, transactionRef = '', bankResponse = null) {
  successModalData.value = { title: title || 'Success', message: msg || 'Operation completed successfully', details, transactionRef, bankResponse }
  successModalVisible.value = true
}
function closeSuccessModal() { successModalVisible.value = false }
function refreshAfterSuccess() { successModalVisible.value = false; emit('refresh') }

function showErrorModal(title, msg, error, transactionRef, retryAction = null) {
  let apiResponse = null
  if (error.apiResponse) apiResponse = error.apiResponse
  else if (error.statusCode === 400) apiResponse = error
  else if (error.response?.data) apiResponse = error.response.data
  else if (error.data?.statusCode === 400) apiResponse = error.data

  const errorMessage = apiResponse?.message || error.message || msg
  const errorCode = apiResponse?.error || 'UNKNOWN'
  const bankResponse = apiResponse?.data?.bank_response
  const errorDetails = {
    response_code: errorCode,
    response_time: bankResponse?.response_time || new Date().toISOString(),
    response_id: bankResponse?.response_id || apiResponse?.data?.TRANSACTION_REF || `RES_${Date.now()}`,
    response_message: bankResponse?.response_message || errorMessage
  }
  if (bankResponse) Object.assign(errorDetails, bankResponse)

  errorModalData.value = { title: title || 'Error', message: errorMessage, details: errorDetails, transactionRef: transactionRef || apiResponse?.data?.TRANSACTION_REF, retryAction }
  errorModalVisible.value = true
}

function handleErrorClose() { errorModalVisible.value = false; errorModalData.value = { title: '', message: '', details: null, transactionRef: '', retryAction: null } }
function handleErrorRetry() { if (errorModalData.value.retryAction) { errorModalVisible.value = false; errorModalData.value.retryAction() } }

// ─── Actions ──────────────────────────────────────────────────────────────
function handleRefresh() { emit('refresh') }

async function handleExport() {
  try {
    exportLoading.value = true
    if (!visibleData.value?.length) { message.warning('No data available for export'); return }
    startProgress('Exporting Transfer Data', 'Preparing Excel file with transfer details...', [
      { label: 'Collecting data' }, { label: 'Formatting columns' },
      { label: 'Generating Excel file' }, { label: 'Finalizing export' }
    ])
    updateProgress(25, 0)
    const fileName = `transfers_${props.status.toLowerCase()}_${new Date().toISOString().split('T')[0]}`
    const success = exportTransfersToExcel(visibleData.value, fileName)
    updateProgress(75, 2)
    if (success) {
      completeProgress()
      setTimeout(() => { hideProgress(); message.success(`Successfully exported ${visibleData.value.length} transfers`) }, 800)
    } else { hideProgress(); message.error('Failed to export. Please try again.') }
  } catch (error) { hideProgress(); message.error('Export failed. Please try again.') }
  finally { exportLoading.value = false }
}

function handleSearch() { pagination.value.current = 1 }
function handleTableChange(pag) { pagination.value = { ...pagination.value, ...pag } }
function handleViewDetails(record) { selectedTransfer.value = record; modalVisible.value = true }
function handleEdit(record) { router.push(`/transfer/edit/${record.TRANSACTION_REF || record.id}`); emit('edit', record) }
function handleEmptyAction() { router.push('/transfer/create') }

function isSuccessCode(code) {
  if (code === null || code === undefined) return false
  const str = String(code).trim()
  return str === '0' || str === '000'
}


// // ✅ Approve L1 — progress overlay แสดงแทนปุ่ม loading
// async function handleApproveLevel1(record) {
//   try {
//     startLoading(record, 'level1')
//     startProgress(
//       'Authorizing Transfer - Level 1',
//       'Processing authorization request...',
//       [
//         { label: 'Validating request' },
//         { label: 'Checking permissions' },
//         { label: 'Updating transaction status' },
//         { label: 'Sending to processing' },
//         { label: 'Completing authorization' }
//       ]
//     )
//     updateProgress(10, 0)
//     const response = await transferStore.approveLevel1(record.TRANSACTION_REF)
//     updateProgress(50, 2)
//     const bankResponse = response?.bank_response || response?.data?.bank_response
//     updateProgress(90, 4)
//     completeProgress()
//     setTimeout(() => {
//       hideProgress()
//       if (bankResponse?.response_code === '000') {
//         showSuccessModal('Authorization Successful', `Transfer ${record.TRANSACTION_REF} has been authorized at Level 1`, response, record.TRANSACTION_REF, bankResponse)
//       } else {
//         message.success(`Transfer ${record.TRANSACTION_REF} approved`)
//       }
//     }, 800)
//     emit('refresh')
//   } catch (error) {
//     hideProgress()
//     showErrorModal('Authorization Failed', `Failed to authorize transfer: ${record.TRANSACTION_REF}`, error, record.TRANSACTION_REF, () => handleApproveLevel1(record))
//   } finally {
//     stopLoading(record, 'level1')
//   }
// }

// // ✅ Approve L2 — progress overlay แสดงแทนปุ่ม loading
// async function handleApproveLevel2(record) {
//   try {
//     startLoading(record, 'level2')
//     startProgress(
//       'Final Authorization - Level 2',
//       'Processing final approval and sending to bank...',
//       [
//         { label: 'Validating authorization' },
//         { label: 'Final approval check' },
//         { label: 'Updating system status' },
//         { label: 'Sending to payment system' },
//         { label: 'Awaiting bank confirmation' },
//         { label: 'Completing transaction' }
//       ]
//     )
//     updateProgress(15, 0)
//     const response = await transferStore.approveLevel2(record.TRANSACTION_REF)
//     updateProgress(60, 3)
//     const bankResponse = response?.bank_response || response?.data?.bank_response
//     updateProgress(95, 5)
//     completeProgress()
//     setTimeout(() => {
//       hideProgress()
//       if (bankResponse?.response_code === '000') {
//         showSuccessModal('Approval Successful', `Transfer ${record.TRANSACTION_REF} has been fully authorized and sent to bank`, response, record.TRANSACTION_REF, bankResponse)
//       } else {
//         message.success(`Transfer ${record.TRANSACTION_REF} approved`)
//       }
//     }, 800)
//     emit('refresh')
//   } catch (error) {
//     hideProgress()
//     showErrorModal('Final Approval Failed', `Failed to complete final approval for transfer: ${record.TRANSACTION_REF}`, error, record.TRANSACTION_REF, () => handleApproveLevel2(record))
//   } finally {
//     stopLoading(record, 'level2')
//   }
// }

// ✅ Approve L1
// ใน TransferAuthorization.vue - ปรับปรุง handleApproveLevel1
async function handleApproveLevel1(record) {
  try {
    startLoading(record, 'level1')
    startProgress(
      'Authorizing Transfer - Level 1',
      'Processing authorization request...',
      [
        { label: 'Validating request' },
        { label: 'Checking permissions' },
        { label: 'Updating transaction status' },
        { label: 'Sending to processing' },
        { label: 'Completing authorization' }
      ]
    )
    updateProgress(10, 0)
    
    // เรียก API ด้วย timeout ที่นานขึ้น
    const response = await transferStore.approveLevel1(record.TRANSACTION_REF)
    
    updateProgress(50, 2)

    const bankResponse = response?.bank_response || response?.data?.bank_response
    const responseCode = bankResponse?.response_code ?? response?.response_code ?? response?.data?.response_code

    updateProgress(90, 4)
    completeProgress()

    setTimeout(() => {
      hideProgress()
      if (isSuccessCode(responseCode)) {
        showSuccessModal(
          'Authorization Successful',
          `Transfer ${record.TRANSACTION_REF} has been authorized at Level 1`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved at Level 1`)
      }
    }, 800)

    emit('refresh')
  } catch (error) {
    hideProgress()
    
    // กรณี timeout
    if (error.code === 'ECONNABORTED' || error.timeout) {
      console.log('⏰ Timeout occurred - transaction may still be processing')
      
      // แสดง modal ให้ตรวจสอบด้วยตนเอง
      showErrorModal(
        'Request Timeout',
        `The request took too long to respond. Please check transaction status manually.`,
        { message: 'Transaction may have been processed successfully' },
        record.TRANSACTION_REF,
        () => handleApproveLevel1(record) // retry
      )
      
      // ลอง refresh list เผื่อสถานะเปลี่ยนแล้ว
      setTimeout(() => emit('refresh'), 3000)
      return
    }
    
    // กรณีอื่นๆ
    const apiData = error?.apiData || error?.response?.data || {}
    const errCode = String(apiData?.error ?? '')
    const errMsg = apiData?.message || error?.message || ''

    const isActuallySuccess =
      isSuccessCode(errCode) ||
      errMsg.toLowerCase().includes('authorized by level1') ||
      errMsg.toLowerCase().includes('waiting for level2') ||
      errMsg.toLowerCase().includes('level1 successfully') ||
      errMsg.toLowerCase().includes('level2 approval')

    if (isActuallySuccess) {
      completeProgress()
      setTimeout(() => {
        hideProgress()
        showSuccessModal(
          'Level 1 Authorization Successful',
          'Transfer authorized at Level 1 successfully. Waiting for Level 2 approval.',
          null,
          record.TRANSACTION_REF,
          null
        )
      }, 800)
      emit('refresh')
    } else {
      showErrorModal(
        'Authorization Failed',
        `Failed to authorize transfer: ${record.TRANSACTION_REF}`,
        error,
        record.TRANSACTION_REF,
        () => handleApproveLevel1(record)
      )
    }
  } finally {
    stopLoading(record, 'level1')
  }
}

// ✅ Approve L2
async function handleApproveLevel2(record) {
  try {
    startLoading(record, 'level2')
    startProgress(
      'Final Authorization - Level 2',
      'Processing final approval and sending to bank...',
      [
        { label: 'Validating authorization' },
        { label: 'Final approval check' },
        { label: 'Updating system status' },
        { label: 'Sending to payment system' },
        { label: 'Awaiting bank confirmation' },
        { label: 'Completing transaction' }
      ]
    )
    updateProgress(15, 0)
    const response = await transferStore.approveLevel2(record.TRANSACTION_REF)
    updateProgress(60, 3)

    const bankResponse = response?.bank_response || response?.data?.bank_response
    const responseCode = bankResponse?.response_code ?? response?.response_code ?? response?.data?.response_code

    updateProgress(95, 5)
    completeProgress()

    setTimeout(() => {
      hideProgress()
      if (isSuccessCode(responseCode)) {
        showSuccessModal(
          'Approval Successful',
          `Transfer ${record.TRANSACTION_REF} has been fully authorized and sent to bank`,
          response,
          record.TRANSACTION_REF,
          bankResponse
        )
      } else {
        message.success(`Transfer ${record.TRANSACTION_REF} approved at Level 2`)
      }
    }, 800)

    emit('refresh')
  } catch (error) {
    hideProgress()
    showErrorModal(
      'Final Approval Failed',
      `Failed to complete final approval for transfer: ${record.TRANSACTION_REF}`,
      error,
      record.TRANSACTION_REF,
      () => handleApproveLevel2(record)
    )
  } finally {
    stopLoading(record, 'level2')
  }
}

async function handleReject(record) { selectedTransfer.value = record; rejectReason.value = ''; rejectModalVisible.value = true }

async function confirmReject() {
  if (!selectedTransfer.value || !rejectReason.value.trim()) { message.warning('Please provide a rejection reason'); return }
  rejectLoading.value = true
  try {
    const ref = getTransactionRef(selectedTransfer.value)
    if (!ref) throw new Error('Transaction reference not found')
    await transferStore.rejectTransfer(ref, rejectReason.value.trim())
    message.success(`Transfer ${ref} rejected successfully`)
    rejectModalVisible.value = false; selectedTransfer.value = null; rejectReason.value = ''
    emit('refresh')
  } catch (error) { message.error(`Reject failed: ${error.message}`) }
  finally { rejectLoading.value = false }
}

function cancelReject() { rejectModalVisible.value = false; selectedTransfer.value = null; rejectReason.value = '' }

async function confirmDelete() {
  if (!selectedTransfer.value) { message.error('No transfer selected for deletion'); return }
  deleteLoading.value = true
  try {
    const ref = getTransactionRef(selectedTransfer.value)
    if (!ref) throw new Error('Transaction reference not found')
    await transferStore.deleteTransfers(ref)
    message.success(`Transfer ${ref} deleted successfully`)
    deleteModalVisible.value = false; selectedTransfer.value = null
    emit('delete', { transactionRef: ref }); emit('refresh')
  } catch (err) { message.error(err.message || 'Failed to delete transfer') }
  finally { deleteLoading.value = false }
}

function handleDelete(record) {
  const ref = getTransactionRef(record)
  if (!ref) { message.error('Cannot delete: Transaction reference not found'); return }
  selectedTransfer.value = record; deleteModalVisible.value = true
}
function cancelDelete() { deleteModalVisible.value = false; selectedTransfer.value = null }

onMounted(() => { pagination.value.total = filteredData.value.length })
</script>

<style scoped>
/* ─── Progress Overlay ───────────────────────────────────────────────────── */
.progress-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.progress-box {
  width: 580px;
  max-width: 92%;
  background: white;
  border-radius: 18px;
  padding: 36px;
  box-shadow: 0 24px 64px rgba(10, 20, 110, 0.18);
  border: 1px solid rgba(10, 20, 110, 0.08);
}

.progress-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.processing-tag {
  background: linear-gradient(135deg, #0A146E, #1a2ba5) !important;
  color: white !important;
  border: none !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.5px;
  border-radius: 20px !important;
  padding: 2px 10px !important;
  flex-shrink: 0;
}

.progress-title-text {
  font-size: 17px;
  font-weight: 700;
  color: #0A146E;
  flex: 1;
}

.progress-timer {
  font-family: 'Monaco', monospace;
  font-size: 12px;
  color: #64748b;
  background: #f1f5f9;
  padding: 4px 12px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
}

.progress-desc {
  font-size: 13px;
  color: #64748b;
  margin: 0 0 20px;
  line-height: 1.5;
}

.progress-steps {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
}

.progress-step {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 16px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 4px solid transparent;
  transition: all 0.3s ease;
}

.progress-step.processing {
  background: linear-gradient(135deg, #f0f4ff 0%, #e8ecf7 100%);
  border-left-color: #0A146E;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.08);
}

.progress-step.completed {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-left-color: #10b981;
}

.step-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
  flex-shrink: 0;
  background: #e2e8f0;
  color: #64748b;
  transition: all 0.3s;
}

.progress-step.processing .step-dot { background: linear-gradient(135deg, #0A146E, #1a2ba5); color: white; }
.progress-step.completed .step-dot { background: linear-gradient(135deg, #10b981, #059669); color: white; }

.spinner {
  width: 16px;
  height: 16px;
  border: 2.5px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.step-content { display: flex; flex-direction: column; gap: 2px; }
.step-label { font-size: 13px; font-weight: 600; color: #1e293b; }
.step-time { font-size: 11px; color: #64748b; font-family: 'Monaco', monospace; }

.progress-bar-wrap { margin-top: 4px; }
.progress-bar-info { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 12px; font-weight: 600; color: #475569; }
.progress-pct { font-size: 18px; font-weight: 700; color: #0A146E; font-family: 'Monaco', monospace; }
.progress-bar-bg { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #0A146E 0%, #1a2ba5 100%);
  border-radius: 4px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}
.progress-bar-fill::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
  animation: shimmer 1.5s infinite;
}

.progress-eta { margin-top: 8px; font-size: 11px; color: #94a3b8; text-align: center; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ─── Layout ─────────────────────────────────────────────────────────────── */
.transfer-authorization-container {
  padding: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif;
}

.banking-header {
  background: linear-gradient(135deg, #0A146E 0%, #1a237e 100%);
  border-radius: 12px; padding: 20px 24px; margin-bottom: 20px;
  display: flex; justify-content: space-between; align-items: flex-start;
  color: white; box-shadow: 0 4px 20px rgba(10, 20, 110, 0.15);
}
.header-left { flex: 1; }
.module-tag { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: white; font-size: 11px; font-weight: 600; letter-spacing: 0.5px; margin-bottom: 8px; }
.main-title { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: white; letter-spacing: -0.3px; }
.sub-title { font-size: 13px; opacity: 0.9; margin: 0; }
.header-right { display: flex; align-items: center; }
.header-controls { display: flex; align-items: center; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.2); }
.quick-stat { display: flex; align-items: cen51ter; gap: 6px; padding: 4px 8px; background: rgba(255,255,255,0.2); border-radius: 6px; cursor: default; }
.quick-stat .stat-icon { font-size: 14px; opacity: 0.9; }
.quick-stat .stat-number { font-weight: 700; font-size: 14px; }
.divider { height: 20px; border-left: 1px solid rgba(255,255,255,0.3); margin: 0 8px; }
.refresh-btn { background: white; color: #0A146E; border: 1px solid white; font-weight: 600; padding: 4px 12px; height: 28px; }
.refresh-btn:hover { background: #f8fafc; }

.metrics-dashboard { margin-bottom: 24px; }
.metric-card { background: white; border-radius: 10px; padding: 16px; display: flex; align-items: center; gap: 16px; box-shadow: 0 2px 8px rgba(10,20,110,0.08); border: 1px solid rgba(10,20,110,0.04); transition: all 0.3s; height: 100%; }
.metric-card:hover { transform: translateY(-2px); box-shadow: 0 8px 16px rgba(10,20,110,0.12); }
.metric-icon { width: 48px; height: 48px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: white; }
.metric-card.info .metric-icon { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
.metric-card.total .metric-icon { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
.metric-card.success .metric-icon { background: linear-gradient(135deg, #10b981, #059669); }
.metric-card.updated .metric-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
.metric-content { flex: 1; }
.metric-value { font-size: 24px; font-weight: 700; color: #1e293b; line-height: 1; margin-bottom: 4px; }
.metric-label { font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 2px; }
.metric-trend { font-size: 11px; font-weight: 600; color: #10b981; display: flex; align-items: center; gap: 2px; }
.metric-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }

.main-content { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 12px rgba(10,20,110,0.06); border: 1px solid rgba(10,20,110,0.04); }

.quick-actions-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }

.quick-action-btn { height: 30px !important; padding: 0 62px !important; display: flex !important; align-items: center !important; gap: 6px !important; font-weight: 600; font-size: 12px; border-radius: 6px; border: 1px solid #e2e8f0; }
.quick-action-btn.refresh-btn-bar { background: white; color: #0A146E; border-color: #0A146E; }
.quick-action-btn.export { background: linear-gradient(135deg, #0A146E, #1a2ba5); color: white; border: none; }

.filter-section { display: flex; align-items: center; gap: 12px; }
.transfer-search { font-size: 12px; }
.transfer-table-container { overflow-x: auto; }
.banking-table { font-size: 12px; }

:deep(.banking-table .ant-table-thead > tr > th) { background: linear-gradient(135deg, #f1f5f9, #e2e8f0); color: #1e293b; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0; padding: 10px 12px; white-space: nowrap; }
:deep(.banking-table .ant-table-tbody > tr > td) { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; transition: background-color 0.2s; }
:deep(.banking-table .ant-table-tbody > tr:hover > td) { background: #f8fafc !important; }

.sequence-number { text-align: center; font-weight: 600; color: #64748b; font-size: 12px; background: linear-gradient(135deg, #f0f5ff, #e8ecf7); border-radius: 6px; padding: 4px; border: 1px solid rgba(10,20,110,0.1); min-width: 32px; }
.batch-id-cell { line-height: 1.2; }
.batch-id-code { font-family: 'Monaco', monospace; font-size: 11px; font-weight: 600; color: #0A146E; margin-bottom: 2px; }
.batch-meta { display: flex; flex-direction: column; gap: 2px; }
.batch-creator { font-size: 11px; color: #475569; font-weight: 500; }
.batch-date { font-size: 10px; color: #94a3b8; }

.person-info { line-height: 1.3; }
.person-name { font-weight: 600; font-size: 12px; margin-bottom: 2px; color: #0A146E; }
.person-details { font-size: 10px; color: #64748b; display: flex; flex-direction: column; gap: 2px; }
.sender-id, .bank-name, .account-number { background: #f1f5f9; padding: 1px 4px; border-radius: 2px; display: inline-block; }

.amount-cell { line-height: 1.2; }
.amount-main { font-size: 13px; font-weight: 700; color: #0A146E; margin-bottom: 2px; }
.amount-details { display: flex; flex-direction: column; gap: 2px; font-size: 10px; color: #64748b; }
.currency { font-weight: 600; }
.exchange { color: #059669; font-weight: 500; }

.status-cell { display: flex; flex-direction: column; gap: 4px; }
.status-tag { font-weight: 600; padding: 2px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 4px; width: fit-content; font-size: 10px; }
.auth-info { font-size: 10px; }
.auth-time { color: #64748b; }

.action-buttons { display: flex; gap: 4px; flex-wrap: wrap; }
.action-btn { width: 28px; height: 28px; padding: 0; display: flex; align-items: center; justify-content: center; border-radius: 6px; border: 1px solid #e2e8f0; background: white; color: #64748b; transition: all 0.2s; }
.action-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 6px rgba(10,20,110,0.1); }
.action-btn.view:hover { border-color: #3b82f6; color: #3b82f6; background: #eff6ff; }
.action-btn.edit:hover { border-color: #f59e0b; color: #f59e0b; background: #fef3c7; }
.action-btn.delete:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
.action-btn.authorize:hover { border-color: #10b981; color: #10b981; background: #f0fdf4; }
.action-btn.authorize-l2:hover { border-color: #8b5cf6; color: #8b5cf6; background: #f5f3ff; }
.action-btn.reject:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }

.empty-state { text-align: center; padding: 40px 20px; }
.empty-icon { font-size: 48px; color: #cbd5e1; margin-bottom: 16px; }
.empty-text h3 { color: #64748b; font-size: 16px; margin-bottom: 8px; }
.empty-text p { color: #94a3b8; font-size: 13px; margin: 0; }
.empty-action-btn { margin-top: 16px; background: linear-gradient(135deg, #0A146E, #1a2ba5); border: none; }

.banking-error-modal :deep(.ant-modal-content), .banking-success-modal :deep(.ant-modal-content) { border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 20px 60px rgba(0,0,0,0.1); }
.banking-error-modal :deep(.ant-modal-header) { background: linear-gradient(135deg, #fef2f2, #fee2e2); border-bottom: 1px solid #fecaca; padding: 20px 24px; }
.banking-error-modal :deep(.ant-modal-title) { color: #dc2626; font-size: 18px; font-weight: 700; }
.banking-success-modal :deep(.ant-modal-header) { background: linear-gradient(135deg, #f0fdf4, #dcfce7); border-bottom: 1px solid #bbf7d0; padding: 20px 24px; }
.banking-success-modal :deep(.ant-modal-title) { color: #059669; font-size: 18px; font-weight: 700; }

.error-modal-content, .success-modal-content { padding: 8px 0; }
.error-header, .success-header { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 20px; }
.error-icon, .success-icon { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.error-icon { background: linear-gradient(135deg, #fee2e2, #fecaca); color: #dc2626; }
.success-icon { background: linear-gradient(135deg, #dcfce7, #bbf7d0); color: #059669; }
.error-title-section, .success-title-section { flex: 1; }
.error-title, .success-title { font-size: 18px; font-weight: 700; color: #1e293b; margin: 0 0 4px; }
.error-subtitle, .success-subtitle { font-size: 14px; color: #64748b; margin: 0; line-height: 1.5; }
.error-card, .success-card { border-radius: 10px; margin-bottom: 20px; }
:deep(.error-card .ant-card-body), :deep(.success-card .ant-card-body) { padding: 16px; }
.error-code-display, .success-code-display { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.error-code-label, .success-code-label { font-size: 13px; font-weight: 600; color: #64748b; }
.error-code, .success-code { font-weight: 700; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
.error-collapse, .success-collapse { background: transparent; border: none; }
:deep(.error-collapse .ant-collapse-item), :deep(.success-collapse .ant-collapse-item) { border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 8px; overflow: hidden; }
:deep(.error-collapse .ant-collapse-header) { background: #f8fafc; color: #374151; font-weight: 600; font-size: 13px; padding: 12px 16px; }
:deep(.success-collapse .ant-collapse-header) { background: #f0fdf4; color: #065f46; font-weight: 600; font-size: 13px; padding: 12px 16px; }
.details-grid { display: grid; grid-template-columns: 1fr; gap: 8px; }
.detail-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px dashed #f1f5f9; }
.detail-item:last-child { border-bottom: none; }
.detail-label { font-size: 12px; color: #64748b; font-weight: 500; min-width: 120px; }
.detail-value { font-size: 12px; color: #1e293b; font-weight: 500; text-align: right; word-break: break-word; max-width: 200px; }
.error-message { color: #dc2626; font-weight: 600; }
.error-actions, .success-actions { display: flex; justify-content: center; gap: 12px; margin-top: 24px; }
.close-error-btn, .retry-error-btn, .close-success-btn, .refresh-success-btn { border-radius: 8px; font-weight: 600; padding: 8px 20px; height: auto; display: flex; align-items: center; gap: 8px; }
.close-error-btn { background: linear-gradient(135deg, #0A146E, #1a2ba5); border: none; color: white; }
.retry-error-btn { background: linear-gradient(135deg, #f97316, #ea580c); border: none; color: white; }
.close-success-btn { background: linear-gradient(135deg, #10b981, #059669); border: none; color: white; }
.refresh-success-btn { background: white; border: 1px solid #0A146E; color: #0A146E; }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }

@media (max-width: 768px) {
  .transfer-authorization-container { padding: 12px; }
  .banking-header { flex-direction: column; gap: 16px; padding: 16px; }
  .main-title { font-size: 20px; }
  .quick-actions-bar { flex-direction: column; gap: 12px; align-items: stretch; }
  .filter-section { width: 100%; }
  .transfer-search { width: 100% !important; }
  .progress-box { padding: 24px; }
  .action-btn { width: 26px; height: 26px; }
}

@media (max-width: 480px) {
  .main-title { font-size: 18px; }
  .metric-value { font-size: 18px; }
  .error-actions, .success-actions { flex-direction: column; }
  .close-error-btn, .retry-error-btn, .close-success-btn, .refresh-success-btn { width: 100%; }
  .action-btn { width: 24px; height: 24px; }
}
</style>