<template>
  <div class="batch-table-container">
    <!-- Progress Overlay - Banking Professional Style -->
    <BankingProgressModal
      v-model:visible="progressModalVisible"
      :title="`Batch Processing - ${progressModalData.batchId}`"
      :batchId="progressModalData.batchId"
      :status="progressModalData.status"
      :percentage="progressModalData.percentage"
      :processed="progressModalData.processed"
      :total="progressModalData.total"
      :successCount="progressModalData.successCount"
      :failedCount="progressModalData.failedCount"
      :steps="progressModalData.steps"
      :recentActivities="progressModalData.recentActivities"
      @close="progressModalVisible = false"
    />

    <!-- Success Modal -->
    <BankingSuccessModal
      :modelValue="successModalVisible"
      @update:modelValue="successModalVisible = $event"
      :title="successModalData.title"
      :message="successModalData.message"
      :details="successModalData.details"
      :transaction-ref="successModalData.transactionRef"
      :bank-response="successModalData.bankResponse"
      @confirm="closeSuccessModal"
      @refresh="refreshAfterSuccess"
    />

    <!-- Error Modal -->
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
          <a-tag class="module-tag" color="blue">BATCH MANAGEMENT</a-tag>
          <h1 class="main-title">{{ getPageTitle() }}</h1>
          <p class="sub-title">{{ getStepText() }}</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Batches">
            <div class="quick-stat">
              <database-outlined class="stat-icon" />
              <span class="stat-number">{{ filteredBatches.length }}</span>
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
    <a-row :gutter="[12, 12]" class="metrics-dashboard" v-if="showSummary && selectedBatch">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <file-text-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</div>
            <div class="metric-label">Total Items</div>
            <div class="metric-sub">{{ getStatusText(props.status) }} batch</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <euro-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatAmountInteger(selectedBatch.totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ formatCurrencyShort(selectedBatch.totalAmount / (selectedBatch.totalSelected || selectedBatch.totalRows || 1)) }} avg</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ getSuccessCount(selectedBatch) }}</div>
            <div class="metric-label">Successful</div>
            <div class="metric-trend" v-if="getSuccessRate(selectedBatch) > 0">
              <arrow-up-outlined /> {{ getSuccessRate(selectedBatch) }}%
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
            <div class="metric-value">{{ formatDateShort(selectedBatch.createdAt) }}</div>
            <div class="metric-label">Created Date</div>
            <div class="metric-sub">{{ formatTimeShort(selectedBatch.createdAt) }}</div>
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
          class="quick-action-btn refresh"
          size="small"
        >
          <reload-outlined />
          Refresh Data
        </a-button>

        <a-button 
          @click="handleExport" 
          v-if="showExport && selectedBatch"
          class="quick-action-btn export"
          :loading="exportLoading"
          :disabled="exportLoading"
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
            placeholder="Search batch ID or creator..."
            style="width: 240px"
            @search="handleSearch"
            allow-clear
            size="small"
            class="batch-search"
          >
            <template #prefix>
              <search-outlined />
            </template>
          </a-input-search>
        </div>
      </div>

      <!-- Batch Table -->
      <div class="batch-table-container">
        <a-table
          :data-source="filteredBatchesWithIndex"
          :columns="columns"
          :loading="loading"
          :pagination="batchPagination"
          row-key="batchId"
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

            <!-- Batch ID -->
            <template v-if="column.key === 'batchId'">
              <div class="batch-id-cell">
                <div class="batch-id-code">{{ record.batchId }}</div>
                <div class="batch-meta">
                  <span class="batch-creator">{{ record.createdBy || 'N/A' }}</span>
                  <span class="batch-date">{{ formatDateShort(record.createdAt) }}</span>
                </div>
              </div>
            </template>

            <!-- Transfer Count -->
            <template v-if="column.key === 'transferCount'">
              <div class="stats-cell">
                <div class="stats-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ width: getSuccessRate(record) + '%' }"
                    ></div>
                  </div>
                  <div class="stats-numbers">
                    <span class="success-count">{{ getSuccessCount(record) }}</span>
                    <span class="total-count">/{{ record.totalSelected || record.totalRows || 0 }}</span>
                  </div>
                </div>
                <div class="stats-details">
                  <span class="stat-detail success">✓ {{ getSuccessCount(record) }}</span>
                  <span class="stat-detail failed">✗ {{ getFailedCount(record) }}</span>
                </div>
              </div>
            </template>

            <!-- Amount -->
            <template v-if="column.key === 'amount'">
              <div class="amount-cell">
                <div class="amount-main">{{ formatCurrencyShort(record.totalAmount) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.debitCurrency || 'VND' }}</span>
                  <span class="transfer-count">{{ record.totalSelected || record.totalRows || 0 }} trx</span>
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
                <div class="auth-info">
                  <div class="auth-date">{{ formatDateShort(record.createdAt) }}</div>
                </div>
              </div>
            </template>

            <!-- Actions -->
            <template v-if="column.key === 'actions'">
              <div class="action-buttons">
                <!-- View Details - แสดงทั้ง maker และ checker -->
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

                <!-- Authorize Button - แสดงเฉพาะ checker -->
                <a-tooltip 
                  v-if="isChecker"
                  :title="getAuthorizeTooltip(record)"
                  :color="record.status === 'pending' ? 'blue' : 'green'"
                >
                  <a-button
                    size="small"
                    :type="record.status === 'pending' ? 'primary' : 'default'"
                    @click="handleAuthorizeBatch(record)"
                    :disabled="!canAuthorize(record)"
                    :loading="isAuthorizeLoading(record)"
                    class="action-btn authorize"
                  >
                    <check-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Reject Button - แสดงเฉพาะ checker -->
                <a-tooltip title="Reject Batch" v-if="isChecker && canReject(record)">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleRejectBatch(record)"
                    :disabled="!canReject(record)"
                    :loading="isRejectLoading(record)"
                    class="action-btn reject"
                  >
                    <close-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Delete Button - แสดงเฉพาะ maker -->
                <a-tooltip title="Delete Batch" v-if="!isChecker">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleDeleteBatch(record)"
                    :disabled="record.status !== 'pending'"
                    :loading="isDeleteLoading(record)"
                    class="action-btn delete"
                  >
                    <delete-outlined />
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
                  No batches found matching "{{ searchText }}"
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

    <!-- Batch Details Modal (Banking Professional Style) -->
    <a-modal
      v-model:open="detailsModalVisible"
      :title="`Batch Details - ${selectedBatch?.batchId || ''}`"
      width="900px"
      :footer="null"
      class="batch-details-modal"
      centered
    >
      <div v-if="selectedBatch" class="batch-details-content">
        <!-- Batch Header -->
        <div class="batch-header">
          <div class="batch-info">
            <a-tag :color="getStatusColor(selectedBatch.status)" class="batch-status">
              {{ getStatusText(selectedBatch.status) }}
            </a-tag>
            <div class="batch-id-large">{{ selectedBatch.batchId }}</div>
          </div>
          <div class="batch-metrics">
            <div class="metric-item">
              <div class="metric-value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</div>
              <div class="metric-label">Transfers</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ formatCurrencyShort(selectedBatch.totalAmount) }}</div>
              <div class="metric-label">Total Amount</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ getSuccessRate(selectedBatch) }}%</div>
              <div class="metric-label">Success Rate</div>
            </div>
          </div>
        </div>

        <!-- Batch Details Grid -->
        <a-row :gutter="[16, 16]" class="details-grid">
          <a-col :span="12">
            <a-card size="small" title="Batch Information">
              <div class="info-item">
                <span class="label">Created By:</span>
                <span class="value">{{ selectedBatch.createdBy }}</span>
              </div>
              <div class="info-item">
                <span class="label">Created At:</span>
                <span class="value">{{ formatFullDateTime(selectedBatch.createdAt) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Currency:</span>
                <span class="value">{{ selectedBatch.debitCurrency || 'VND' }}</span>
              </div>
              <div class="info-item">
                <span class="label">Total Items:</span>
                <span class="value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</span>
              </div>
            </a-card>
          </a-col>
          
          <a-col :span="12">
            <a-card size="small" title="Processing Results">
              <div class="info-item">
                <span class="label">Successful:</span>
                <span class="value success">{{ getSuccessCount(selectedBatch) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Failed:</span>
                <span class="value failed">{{ getFailedCount(selectedBatch) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Success Rate:</span>
                <span class="value">{{ getSuccessRate(selectedBatch) }}%</span>
              </div>
              <div class="info-item" v-if="selectedBatch.authorizedBy">
                <span class="label">Authorized By:</span>
                <span class="value">{{ selectedBatch.authorizedBy }}</span>
              </div>
            </a-card>
          </a-col>
        </a-row>

        <!-- Transfers Table -->
        <a-card size="small" title="Transfer Details" class="results-card">
          <div class="results-table">
            <a-table
              :data-source="selectedBatch.transfers || []"
              :columns="transferColumns"
              :pagination="{ pageSize: 8, size: 'small' }"
              :scroll="{ x: 'max-content' }"
              row-key="_id"
              size="small"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'NO'">
                  <div class="transfer-no">
                    #{{ record.NO || record.key || 'N/A' }}
                  </div>
                </template>
                
                <template v-if="column.key === 'sender'">
                  <div class="person-info">
                    <div class="person-name">{{ record.Sender_name }}</div>
                    <div class="person-address">{{ record.Sender_address }}</div>
                  </div>
                </template>
                
                <template v-if="column.key === 'receiver'">
                  <div class="person-info">
                    <div class="person-name">{{ record.Receiver_name }}</div>
                    <div class="person-address">{{ record.Receiver_address }}</div>
                  </div>
                </template>
                
                <template v-if="column.key === 'accountInfo'">
                  <div class="account-info">
                    <div class="account-number">
                      <bank-outlined /> {{ record.Account_no }}
                    </div>
                    <div class="bank-bic">
                      <code-outlined /> {{ record.BIC_Receiver }}
                    </div>
                  </div>
                </template>
                
                <template v-if="column.key === 'amount'">
                  <div class="amount-cell">
                    <div class="amount-main">{{ formatCurrencyShort(record.Transfer_amount) }}</div>
                  </div>
                </template>
              </template>
            </a-table>
          </div>
        </a-card>
      </div>
    </a-modal>

    <!-- Authorize Modal -->
    <a-modal
      v-model:open="authorizeModalVisible"
      :title="`Authorize Batch - ${selectedBatch?.batchId}`"
      @ok="confirmAuthorize"
      @cancel="cancelAuthorize"
      :confirm-loading="authorizeLoading"
      ok-text="Authorize"
      cancel-text="Cancel"
      ok-type="primary"
    >
      <div v-if="selectedBatch" class="authorize-modal-content">
        <a-alert
          message="Batch Authorization"
          description="You are about to authorize this batch for processing."
          type="info"
          show-icon
          style="margin-bottom: 16px;"
        />

        <div class="batch-summary">
          <a-descriptions :column="1" size="small" bordered>
            <a-descriptions-item label="Batch ID">
              {{ selectedBatch.batchId }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Transfers">
              {{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Amount">
              {{ formatCurrencyShort(selectedBatch.totalAmount) }}
            </a-descriptions-item>
            <a-descriptions-item label="Created By">
              {{ selectedBatch.createdBy }}
            </a-descriptions-item>
          </a-descriptions>
        </div>

        <div class="authorization-level" v-if="showAuthorizationLevel">
          <a-form-item label="Authorization Level" class="auth-level-input">
            <a-select v-model:value="authorizationLevel" placeholder="Select level">
              <a-select-option value="level1">Level 1</a-select-option>
              <a-select-option value="level2">Level 2</a-select-option>
            </a-select>
          </a-form-item>
        </div>
      </div>
    </a-modal>

    <!-- Reject Modal -->
    <a-modal
      v-model:open="rejectModalVisible"
      title="Reject Batch"
      @ok="confirmReject"
      @cancel="cancelReject"
      :confirm-loading="rejectLoading"
      ok-text="Reject"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedBatch" class="reject-modal-content">
        <p>Are you sure you want to reject batch <strong>{{ selectedBatch.batchId }}</strong>?</p>
        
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

    <!-- Delete Modal -->
    <a-modal
      v-model:open="deleteModalVisible"
      title="Delete Batch"
      @ok="confirmDelete"
      @cancel="cancelDelete"
      :confirm-loading="deleteLoading"
      ok-text="Delete"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedBatch" class="delete-modal-content">
        <a-alert
          message="Warning"
          description="This action cannot be undone."
          type="warning"
          show-icon
          style="margin-bottom: 16px;"
        />
        
        <p>Are you sure you want to delete batch <strong>{{ selectedBatch.batchId }}</strong>?</p>
        
        <div class="batch-summary">
          <a-descriptions :column="1" size="small" bordered>
            <a-descriptions-item label="Batch ID">
              {{ selectedBatch.batchId }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Transfers">
              {{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}
            </a-descriptions-item>
            <a-descriptions-item label="Created By">
              {{ selectedBatch.createdBy }}
            </a-descriptions-item>
          </a-descriptions>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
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
  SearchOutlined,
  DatabaseOutlined,
  ArrowUpOutlined,
  FileSearchOutlined,
  BankOutlined,
  CodeOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { useBatchStore } from '../../stores/uploadContact'

// Import Component Modals
import BankingProgressModal from '../modals/ProgressModal.vue'
import BankingSuccessModal from '../modals/SuccessModal.vue'
import BankingErrorModal from '../modals/ErrorModal.vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'pending'
  },
  showAuthorizationLevel: {
    type: Boolean,
    default: false
  }
})

const progressTracking = ref({
  isInProgress: false,
  batchId: null,
  progressData: null
})


const emit = defineEmits([
  'refresh',
  'authorize',
  'reject',
  'view-details',
  'export',
  'delete',
  'authorization-complete', // เพิ่มใหม่
  'authorization-error'     // เพิ่มใหม่
])
// ใน script ของ BatchTable.vue
const progressModalVisible = ref(false)
const progressModalData = ref({
  batchId: '',
  status: 'processing',
  percentage: 0,
  processed: 0,
  total: 0,
  successCount: 0,
  failedCount: 0,
  steps: [],
  recentActivities: []
})

// เพิ่ม function สำหรับเริ่มต้น progress tracking
async function startProgressTracking(batchId) {
  try {
    // แสดง progress modal
    progressModalData.value = {
      batchId,
      status: 'processing',
      percentage: 0,
      processed: 0,
      total: 0,
      successCount: 0,
      failedCount: 0,
      steps: [
        { label: 'Starting batch processing', status: 'pending' },
        { label: 'Creating transfer documents', status: 'pending' },
        { label: 'Authorizing transfers', status: 'pending' },
        { label: 'Calling bank API', status: 'pending' },
        { label: 'Updating results', status: 'pending' },
        { label: 'Finalizing batch', status: 'pending' }
      ],
      recentActivities: []
    }
    
    progressModalVisible.value = true
    
    // เริ่ม polling สำหรับ progress
    const pollOptions = {
      interval: 2000, // ทุก 2 วินาที
      maxAttempts: 300, // สูงสุด 10 นาที (300 * 2 = 600 วินาที)
      
      onProgress: (progress, attempt) => {
        console.log(`📊 Progress update (attempt ${attempt}):`, progress)
        
        // อัพเดท progress modal
        progressModalData.value = {
          ...progressModalData.value,
          status: progress.status || progressModalData.value.status,
          percentage: progress.progress || progressModalData.value.percentage,
          processed: progress.processed || progressModalData.value.processed,
          total: progress.total || progressModalData.value.total,
          successCount: progress.successCount || progressModalData.value.successCount,
          failedCount: progress.failedCount || progressModalData.value.failedCount
        }
        
        // อัพเดท steps
        if (progress.status === 'processing') {
          updateProcessingSteps(progress.processed, progress.total)
        }
        
        // เพิ่ม activity log
        addRecentActivity(progress.message || 'Processing...')
      },
      
      onComplete: (batchDetails, progress) => {
        console.log('✅ Batch processing completed:', batchDetails)
        
        // อัพเดทขั้นตอนสุดท้าย
        progressModalData.value.steps[5].status = 'completed'
        
        // เพิ่ม activity สุดท้าย
        addRecentActivity('Batch processing completed successfully')
        
        // อัพเดทข้อมูลใน table
        updateBatchInTable(batchDetails)
        
        // ปิด modal อัตโนมัติหลังจาก 5 วินาที
        setTimeout(() => {
          progressModalVisible.value = false
          message.success(`Batch ${batchId} processing completed`)
        }, 5000)
      },
      
      onError: (error) => {
        console.error('❌ Batch processing error:', error)
        
        progressModalData.value.status = 'failed'
        progressModalData.value.steps.forEach(step => {
          if (step.status === 'processing') step.status = 'failed'
        })
        
        addRecentActivity(`Error: ${error.message}`)
        
        setTimeout(() => {
          progressModalVisible.value = false
          message.error(`Batch ${batchId} processing failed`)
        }, 3000)
      }
    }
    
    // เรียกใช้ polling function จาก store
    await batchStore.pollBatchProgress(batchId, pollOptions)
    
  } catch (error) {
    console.error('❌ Progress tracking error:', error)
    progressModalVisible.value = false
    message.error('Failed to track batch progress')
  }
}

// Helper function สำหรับอัพเดท steps
function updateProcessingSteps(processed, total) {
  const steps = progressModalData.value.steps
  
  // Step 1: Starting (0-10%)
  if (processed === 0) {
    steps[0].status = 'completed'
    steps[1].status = 'processing'
  }
  
  // Step 2: Creating documents (10-30%)
  const progress = (processed / total) * 100
  if (progress > 10 && progress <= 30) {
    steps[1].status = 'completed'
    steps[2].status = 'processing'
  }
  
  // Step 3: Authorizing (30-60%)
  if (progress > 30 && progress <= 60) {
    steps[2].status = 'completed'
    steps[3].status = 'processing'
  }
  
  // Step 4: Bank API (60-90%)
  if (progress > 60 && progress <= 90) {
    steps[3].status = 'completed'
    steps[4].status = 'processing'
  }
  
  // Step 5: Updating results (90-100%)
  if (progress > 90 && progress <= 100) {
    steps[4].status = 'completed'
    steps[5].status = 'processing'
  }
}

// Helper function สำหรับเพิ่ม activity log
function addRecentActivity(message) {
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
  
  progressModalData.value.recentActivities.unshift({
    time,
    message
  })
  
  // จำกัดจำนวน activity ให้ไม่เกิน 10
  if (progressModalData.value.recentActivities.length > 10) {
    progressModalData.value.recentActivities.pop()
  }
}

// แก้ไข confirmAuthorize function
async function confirmAuthorize() {
  if (!selectedBatch.value) return

  try {
    authorizeLoading.value = true
    startAuthorizeLoading(selectedBatch.value)

    // ปิด authorize modal
    authorizeModalVisible.value = false
    
    // แสดง progress modal และเริ่มต้น tracking
    await startProgressTracking(selectedBatch.value.batchId)
    
    // Get current user info
    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const authData = {
      batchId: selectedBatch.value.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      authorizationLevel: authorizationLevel.value,
      authorizedAt: new Date().toISOString()
    }

    // Call parent component to handle authorization
    emit('authorize', authData)
    
    selectedBatch.value = null
    
  } catch (error) {
    console.error('Authorization failed:', error)
    progressModalVisible.value = false
    message.error(`Authorization failed: ${error.message}`)
    
    showErrorModal(
      'Authorization Failed',
      `Failed to authorize batch: ${selectedBatch.value.batchId}`,
      error,
      selectedBatch.value.batchId,
      () => {
        authorizeModalVisible.value = true
      }
    )
    
  } finally {
    authorizeLoading.value = false
    stopAuthorizeLoading(selectedBatch.value)
  }
}

watch(() => progressTracking.value.isInProgress, (newVal) => {
  if (!newVal && showProgress.value) {
    // ถ้าไม่มีการประมวลผลแล้วแต่ progress modal ยังแสดงอยู่
    hideProgress()
  }
})

const router = useRouter()
const batchStore = useBatchStore()

// State
const searchText = ref('')
const detailsModalVisible = ref(false)
const authorizeModalVisible = ref(false)
const rejectModalVisible = ref(false)
const deleteModalVisible = ref(false)
const selectedBatch = ref(null)
const rejectReason = ref('')
const authorizeLoading = ref(false)
const rejectLoading = ref(false)
const deleteLoading = ref(false)
const exportLoading = ref(false)
const authorizationLevel = ref('level1')

// Modal States
const showProgress = ref(false)
const progressData = ref({
  message: '',
  description: '',
  steps: [],
  percentage: 0,
  time: '00:00'
})

const successModalVisible = ref(false)
const successModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  bankResponse: null
})

const errorModalVisible = ref(false)
const errorModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  retryAction: null
})

// Loading states for individual batches
const authorizeLoadingStates = ref({})
const rejectLoadingStates = ref({})
const deleteLoadingStates = ref({})

// Pagination
const batchPagination = ref({
  current: 1,
  pageSize: 12,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} batches`,
  size: 'small'
})

// Computed
const showSummary = computed(() => filteredBatches.value?.length > 0 && selectedBatch.value)
const showExport = computed(() => filteredBatches.value?.length > 0)

const emptyDescription = computed(() => {
  const descriptions = {
    'pending': 'No pending batches',
    'authorized': 'No authorized batches',
    'processing': 'No processing batches',
    'completed': 'No completed batches',
    'rejected': 'No rejected batches'
  }
  return descriptions[props.status] || 'No batches found'
})

const emptyStateIcon = computed(() => FileSearchOutlined)

const emptyActionText = computed(() => {
  return 'Create New Batch'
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
    title: 'Batch ID',
    key: 'batchId',
    width: 180,
  },
  {
    title: 'Statistics',
    key: 'transferCount',
    width: 140
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    sorter: (a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)
  },
  {
    title: 'Status',
    key: 'status',
    width: 120,
    filters: [
      { text: 'Pending', value: 'pending' },
      { text: 'Authorized', value: 'authorized' },
      { text: 'Processing', value: 'processing' },
      { text: 'Completed', value: 'completed' },
      { text: 'Rejected', value: 'rejected' }
    ]
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 120,
    fixed: 'right'
  }
])

// Transfer Columns for Details Modal
const transferColumns = computed(() => [
  {
    title: 'No.',
    key: 'NO',
    width: 60,
    align: 'center'
  },
  {
    title: 'Sender',
    key: 'sender',
    width: 200,
    ellipsis: true
  },
  {
    title: 'Receiver',
    key: 'receiver',
    width: 200,
    ellipsis: true
  },
  {
    title: 'Account Info',
    key: 'accountInfo',
    width: 180,
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    align: 'right'
  }
])

// Filtered batches
const filteredBatches = computed(() => {
  const status = props.status
  
  let batches = []
  switch(status) {
    case 'pending':
      batches = batchStore.pendingBatches
      break
    case 'authorized_level1':
      batches = batchStore.authorizedLevel1Batches
      break
    case 'processing':
      batches = batchStore.processingBatches
      break
    case 'completed':
      batches = batchStore.completedBatches
      break
    case 'failed':
      batches = batchStore.failedBatches
      break
    case 'rejected':
      batches = batchStore.rejectedBatches
      break
    default:
      batches = batchStore.batches
  }

  // Apply search filter
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    return batches.filter(batch =>
      batch.batchId.toLowerCase().includes(search) ||
      (batch.createdBy && batch.createdBy.toLowerCase().includes(search))
    )
  }
  
  return batches
})

const filteredBatchesWithIndex = computed(() => {
  const startIndex = (batchPagination.value.current - 1) * batchPagination.value.pageSize + 1
  return filteredBatches.value.map((batch, index) => ({
    ...batch,
    index: startIndex + index
  }))
})

// Current user role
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
  return role === 'checker' 
})

// Functions
function getPageTitle() {
  const titles = {
    'pending': 'Review Pending Batches',
    'authorized': 'Authorized Batches',
    'processing': 'Processing Batches',
    'completed': 'Completed Batches',
    'rejected': 'Rejected Batches'
  }
  return titles[props.status] || 'Batch Management'
}

function getStepText() {
  const texts = {
    'pending': 'Monitor and authorize transfer batches with detailed processing results',
    'authorized': 'Review authorized batches ready for processing',
    'processing': 'Track batch processing progress and results',
    'completed': 'View completed batch processing history',
    'rejected': 'Review rejected batches and reasons'
  }
  return texts[props.status] || 'Batch processing management'
}

function getStatusColor(status) {
  const colors = {
    'pending': 'orange',
    'authorized': 'blue',
    'processing': 'purple',
    'completed': 'green',
    'rejected': 'red',
    'failed': 'red',
    'deleted': 'red',
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'pending': 'Pending',
    'authorized': 'Authorized',
    'processing': 'Processing',
    'completed': 'Completed',
    'rejected': 'Rejected',
    'failed': 'Failed'
  }
  return texts[status] || status
}

function getStatusIcon(status) {
  const icons = {
    'pending': ClockCircleOutlined,
    'authorized': CheckCircleOutlined,
    'processing': ClockCircleOutlined,
    'completed': CheckCircleOutlined,
    'rejected': CloseCircleOutlined,
    'failed': CloseCircleOutlined
  }
  return icons[status] || ClockCircleOutlined
}

function getSuccessCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) {
    return batch.totalSelected || batch.totalRows || 0
  }
  return batch.processingResults.filter(r => r.status === 'success').length
}

function getFailedCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'failed' || r.status === 'error').length
}

function getSuccessRate(batch) {
  const total = batch.totalSelected || batch.totalRows || 0
  if (total === 0) return 0
  const success = getSuccessCount(batch)
  return Math.round((success / total) * 100)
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

function formatAmountInteger(amount) {
  if (!amount && amount !== 0) return '0'
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return '0'
  
  if (typeof amount === 'string' && amount.includes('M')) {
    const millionValue = parseFloat(amount.replace('M', '')) * 1000000
    return Math.round(millionValue).toLocaleString('en-US')
  }
  
  if (typeof amount === 'string' && amount.includes('K')) {
    const thousandValue = parseFloat(amount.replace('K', '')) * 1000
    return Math.round(thousandValue).toLocaleString('en-US')
  }
  
  return Math.round(numAmount).toLocaleString('en-US')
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

function formatFullDateTime(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return dateString
  }
}

function canAuthorize(batch) {
  return isChecker.value && batch.status === 'pending'
}

function canReject(batch) {
  return isChecker.value && batch.status === 'pending'
}

function getAuthorizeTooltip(batch) {
  if (batch.status === 'pending') {
    return 'Authorize batch for processing'
  }
  return 'Already authorized'
}

function isAuthorizeLoading(batch) {
  return !!authorizeLoadingStates.value[batch.batchId]
}

function isRejectLoading(batch) {
  return !!rejectLoadingStates.value[batch.batchId]
}

function isDeleteLoading(batch) {
  return !!deleteLoadingStates.value[batch.batchId]
}

function startAuthorizeLoading(batch) {
  if (batch.batchId) {
    authorizeLoadingStates.value[batch.batchId] = true
  }
}

function stopAuthorizeLoading(batch) {
  if (batch.batchId) {
    authorizeLoadingStates.value[batch.batchId] = false
  }
}

function startRejectLoading(batch) {
  if (batch.batchId) {
    rejectLoadingStates.value[batch.batchId] = true
  }
}

function stopRejectLoading(batch) {
  if (batch.batchId) {
    rejectLoadingStates.value[batch.batchId] = false
  }
}

function startDeleteLoading(batch) {
  if (batch.batchId) {
    deleteLoadingStates.value[batch.batchId] = true
  }
}

function stopDeleteLoading(batch) {
  if (batch.batchId) {
    deleteLoadingStates.value[batch.batchId] = false
  }
}

// Progress System Functions
function startProgress(message, description = '', steps = []) {
  showProgress.value = true
  progressData.value = {
    message,
    description,
    steps: steps.map(step => ({ ...step, status: step.status || 'pending' })),
    percentage: 0,
    time: '00:00'
  }
}

function updateProgress(percentage, currentStep = null) {
  progressData.value.percentage = percentage
  
  if (currentStep !== null && progressData.value.steps[currentStep]) {
    progressData.value.steps[currentStep].status = 'processing'
    
    // Update step time
    progressData.value.steps[currentStep].time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    
    // Mark previous steps as completed
    if (currentStep > 0) {
      progressData.value.steps[currentStep - 1].status = 'completed'
    }
  }
}

function completeProgress() {
  progressData.value.steps.forEach(step => {
    step.status = 'completed'
  })
  progressData.value.percentage = 100
}

function hideProgress() {
  showProgress.value = false
  progressData.value = {
    message: '',
    description: '',
    steps: [],
    percentage: 0,
    time: '00:00'
  }
}

function errorProgress(errorMessage) {
  hideProgress()
  if (errorMessage) {
    message.error(errorMessage)
  }
}

// Success Modal Functions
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
  successModalData.value = {
    title: '',
    message: '',
    details: null,
    transactionRef: '',
    bankResponse: null
  }
}

function refreshAfterSuccess() {
  closeSuccessModal()
  emit('refresh')
}

// Error Modal Functions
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

  const finalTransactionRef = transactionRef || apiResponse?.data?.batchId
  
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

// Event Handlers
function handleRefresh() {
  emit('refresh')
}

async function handleExport() {
  try {
    exportLoading.value = true
    emit('export', selectedBatch.value)
  } catch (error) {
    console.error('Export error:', error)
    message.error('Export failed. Please try again.')
  } finally {
    exportLoading.value = false
  }
}

function handleSearch() {
  batchPagination.value.current = 1
}

function handleTableChange(pag) {
  batchPagination.value = { ...batchPagination.value, ...pag }
}

function handleViewDetails(batch) {
  selectedBatch.value = batch
  detailsModalVisible.value = true
  console.log('Batch details for modal:', batch)
  console.log('Processing results:', batch.processingResults)
  console.log('Transfers data:', batch.transfers)
  emit('view-details', batch)
}

function handleAuthorizeBatch(batch) {
  selectedBatch.value = batch
  authorizeModalVisible.value = true
}

function handleRejectBatch(batch) {
  selectedBatch.value = batch
  rejectReason.value = ''
  rejectModalVisible.value = true
}

function handleDeleteBatch(batch) {
  selectedBatch.value = batch
  deleteModalVisible.value = true
}



// async function confirmAuthorize() {
//   if (!selectedBatch.value) return

//   try {
//     authorizeLoading.value = true
//     startAuthorizeLoading(selectedBatch.value)

//     // 1. ปิด authorize modal ก่อน
//     authorizeModalVisible.value = false
    
//     // 2. รอให้ modal ปิดสนิทก่อน (animation ประมาณ 300ms)
//     await new Promise(resolve => setTimeout(resolve, 300))
    
//     // 3. แสดง progress
//     startProgress(
//       'Authorizing Batch',
//       'Processing batch authorization request...',
//       [
//         { label: 'Validating batch data', status: 'pending' },
//         { label: 'Checking permissions', status: 'pending' },
//         { label: 'Updating batch status', status: 'pending' },
//         { label: 'Sending to processing queue', status: 'pending' },
//         { label: 'Completing authorization', status: 'pending' }
//       ]
//     )

//     updateProgress(20, 0)
    
//     // Get current user info
//     const currentUser = JSON.parse(localStorage.getItem('user')) || {}
//     const authData = {
//       batchId: selectedBatch.value.batchId,
//       userId: currentUser.USERAD || currentUser.username || 'system',
//       userName: currentUser.EMPNAME || currentUser.displayName || 'System',
//       authorizationLevel: authorizationLevel.value,
//       authorizedAt: new Date().toISOString()
//     }

//     updateProgress(50, 2)
    
//     // ตั้งค่า progress tracking
//     progressTracking.value = {
//       isInProgress: true,
//       batchId: selectedBatch.value.batchId,
//       progressData: null
//     }
    
//     // Call parent component to handle authorization
//     emit('authorize', authData)
    
//     // ⚠️ ไม่ต้องปิด progress ที่นี่ ให้ parent component จัดการผ่าน onComplete callback
//     // Progress จะถูกปิดเมื่อ batch processing เสร็จสมบูรณ์ใน onComplete callback
    
//     selectedBatch.value = null
    
//   } catch (error) {
//     console.error('Authorization failed:', error)
//     errorProgress(`Authorization failed: ${error.message}`)
    
//     // Reset progress tracking
//     progressTracking.value = {
//       isInProgress: false,
//       batchId: null,
//       progressData: null
//     }
    
//     showErrorModal(
//       'Authorization Failed',
//       `Failed to authorize batch: ${selectedBatch.value.batchId}`,
//       error,
//       selectedBatch.value.batchId,
//       () => {
//         // Retry action - เปิด authorize modal ใหม่
//         authorizeModalVisible.value = true
//       }
//     )
    
//   } finally {
//     authorizeLoading.value = false
//     stopAuthorizeLoading(selectedBatch.value)
//   }
// }

function cancelAuthorize() {
  authorizeModalVisible.value = false
  selectedBatch.value = null
  authorizationLevel.value = 'level1'
}

async function confirmReject() {
  if (!selectedBatch.value || !rejectReason.value.trim()) {
    message.warning('Please provide a rejection reason')
    return
  }

  try {
    rejectLoading.value = true
    startRejectLoading(selectedBatch.value)

    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const rejectData = {
      batchId: selectedBatch.value.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      reason: rejectReason.value.trim(),
      rejectedAt: new Date().toISOString()
    }

    emit('reject', rejectData)
    
    rejectModalVisible.value = false
    selectedBatch.value = null
    rejectReason.value = ''
    
    message.success('Batch rejected successfully')
    
  } catch (error) {
    console.error('Rejection failed:', error)
    message.error(`Rejection failed: ${error.message}`)
  } finally {
    rejectLoading.value = false
    stopRejectLoading(selectedBatch.value)
  }
}

function cancelReject() {
  rejectModalVisible.value = false
  selectedBatch.value = null
  rejectReason.value = ''
}

async function confirmDelete() {
  if (!selectedBatch.value) return

  try {
    deleteLoading.value = true
    startDeleteLoading(selectedBatch.value)

    // Start progress
    startProgress(
      'Deleting Batch',
      'Processing batch deletion request...',
      [
        { label: 'Validating deletion request', status: 'pending' },
        { label: 'Backing up batch data', status: 'pending' },
        { label: 'Removing batch records', status: 'pending' },
        { label: 'Cleaning up resources', status: 'pending' },
        { label: 'Completing deletion', status: 'pending' }
      ]
    )

    updateProgress(20, 0)
    
    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const deleteData = {
      batchId: selectedBatch.value.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      deletedAt: new Date().toISOString()
    }

    updateProgress(50, 2)
    
    emit('delete', deleteData)
    
    updateProgress(80, 3)
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    updateProgress(100, 4)
    
    // Complete progress and show success modal
    setTimeout(() => {
      hideProgress()
      showSuccessModal(
        'Batch Deleted Successfully',
        `Batch ${selectedBatch.value.batchId} has been deleted successfully`,
        deleteData,
        selectedBatch.value.batchId
      )
    }, 500)
    
    deleteModalVisible.value = false
    selectedBatch.value = null
    
  } catch (error) {
    console.error('Deletion failed:', error)
    errorProgress(`Deletion failed: ${error.message}`)
    
    showErrorModal(
      'Deletion Failed',
      `Failed to delete batch: ${selectedBatch.value.batchId}`,
      error,
      selectedBatch.value.batchId,
      () => {
        // Retry action
        deleteModalVisible.value = true
      }
    )
    
  } finally {
    deleteLoading.value = false
    stopDeleteLoading(selectedBatch.value)
  }
}

function cancelDelete() {
  deleteModalVisible.value = false
  selectedBatch.value = null
}

function handleEmptyAction() {
  router.push('/batch/create')
}

onMounted(() => {
  batchPagination.value.total = filteredBatches.value?.length || 0
})
</script>

<style scoped>
/* เพิ่มสไตล์สำหรับ quick-action-btn */
.quick-action-btn {
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  height: 30px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  transition: all 0.2s ease;
  width: auto !important;
  min-width: auto !important;
}

.quick-action-btn.refresh {
  border-color: #0A146E;
  color: #0A146E;
}

.quick-action-btn.refresh:hover {
  background: #f0f5ff;
  color: #0A146E;
  border-color: #0A146E;
}

.quick-action-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.quick-action-btn.export:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

.quick-action-btn.export:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
/* Banking Professional Theme */
.batch-table-container {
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

.stat-icon {
  font-size: 14px;
  opacity: 0.9;
}

.stat-number {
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

.metric-card.success .metric-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.metric-card.info .metric-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.metric-card.total .metric-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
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

.batch-search {
  font-size: 12px;
}

/* Batch Table */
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

.auth-date {
  color: #64748b;
  margin-bottom: 1px;
}

.stats-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stats-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.stats-numbers {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.success-count {
  color: #10b981;
}

.total-count {
  color: #64748b;
}

.stats-details {
  display: flex;
  gap: 8px;
  font-size: 10px;
}

.stat-detail {
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
}

.stat-detail.success {
  background: #f0fdf4;
  color: #059669;
}

.stat-detail.failed {
  background: #fef2f2;
  color: #dc2626;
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
  justify-content: space-between;
  font-size: 10px;
  color: #64748b;
}

.currency {
  font-weight: 600;
}

.transfer-count {
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 2px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
  justify-content: center;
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

.action-btn.authorize:hover {
  border-color: #10b981;
  color: #10b981;
  background: #f0fdf4;
}

.action-btn.reject:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: #fef2f2;
}

.action-btn.delete:hover {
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

/* Batch Details Modal */
.batch-details-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.batch-details-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
}

.batch-details-modal :deep(.ant-modal-title) {
  color: #1e293b;
  font-size: 16px;
  font-weight: 600;
}

.batch-details-content {
  padding: 8px 0;
}

.batch-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f5f9;
}

.batch-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-status {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 12px;
}

.batch-id-large {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
}

.batch-metrics {
  display: flex;
  gap: 20px;
}

.metric-item {
  text-align: center;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  margin-bottom: 2px;
}

.metric-label {
  font-size: 11px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

/* Details Grid */
.details-grid {
  margin-bottom: 20px;
}

:deep(.details-grid .ant-card) {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

:deep(.details-grid .ant-card-head) {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 16px;
  min-height: auto;
}

:deep(.details-grid .ant-card-head-title) {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  padding: 0;
}

:deep(.details-grid .ant-card-body) {
  padding: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #f1f5f9;
}

.info-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.info-item .label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  min-width: 100px;
}

.info-item .value {
  font-size: 12px;
  color: #1e293b;
  font-weight: 500;
  text-align: right;
  max-width: 200px;
  word-break: break-word;
}

.info-item .value.success {
  color: #059669;
  font-weight: 600;
}

.info-item .value.failed {
  color: #dc2626;
  font-weight: 600;
}

/* Results Card */
.results-card {
  margin-top: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

:deep(.results-card .ant-card-head) {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 16px;
  min-height: auto;
}

:deep(.results-card .ant-card-head-title) {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

:deep(.results-card .ant-card-body) {
  padding: 16px;
}

.results-table {
  margin-top: 16px;
}

.person-info {
  line-height: 1.4;
}

.person-name {
  font-weight: 600;
  font-size: 13px;
  color: #0A146E;
  margin-bottom: 2px;
}

.person-address {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.3;
}

.account-info {
  line-height: 1.5;
}

.account-info > div {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  margin-bottom: 4px;
}

.account-info .account-number {
  font-weight: 600;
  color: #0A146E;
}

.account-info .bank-bic {
  color: #6b7280;
}

/* Modal Styles */
.authorize-modal-content,
.reject-modal-content,
.delete-modal-content {
  padding: 8px 0;
}

.batch-summary {
  margin-top: 16px;
}

.auth-level-input {
  margin-top: 16px;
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

.reject-warning {
  color: #dc2626;
  font-size: 11px;
  font-weight: 600;
}

/* Responsive Design */
@media (max-width: 768px) {
  .batch-table-container {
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
  
  .batch-search {
    width: 100% !important;
  }
  
  .batch-header {
    flex-direction: column;
    gap: 12px;
  }
  
  .batch-metrics {
    justify-content: space-between;
    width: 100%;
  }
  
  .batch-details-modal :deep(.ant-modal) {
    width: 95% !important;
    max-width: 95%;
  }
}

@media (max-width: 480px) {
  .batch-table-container {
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
    width: 26px;
    height: 26px;
  }
}
</style>