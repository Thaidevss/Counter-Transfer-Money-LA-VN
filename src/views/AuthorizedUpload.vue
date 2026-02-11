// Authorization page
<template>
  <div class="batch-authorization-container">
    <!-- Header Section with Banking Style -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="blue">BATCH PROCESSING</a-tag>
          <h1 class="main-title">Batch Authorization Status</h1>
          <p class="sub-title">Monitor and authorize transfer batches with detailed processing results</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Batches">
            <div class="quick-stat">
              <database-outlined class="stat-icon" />
              <span class="stat-number">{{ batches.length }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Status Filter -->
          <a-select
            v-model:value="selectedStatus"
            placeholder="Filter Status"
            style="width: 160px"
            size="small"
            class="status-filter"
            allow-clear
          >
            <a-select-option value="processing">
              <a-tag color="blue" size="small">Processing</a-tag>
            </a-select-option>
            <a-select-option value="partially_completed">
              <a-tag color="purple" size="small">Partial</a-tag>
            </a-select-option>
            <a-select-option value="completed">
              <a-tag color="green" size="small">Completed</a-tag>
            </a-select-option>
            <a-select-option value="failed">
              <a-tag color="red" size="small">Failed</a-tag>
            </a-select-option>
          </a-select>
          
          <!-- Refresh Button -->
          <a-button 
            type="primary" 
            size="small"
            @click="loadBatches" 
            :loading="loading"
            class="refresh-btn"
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
    <a-row :gutter="[12, 12]" class="metrics-dashboard">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalSuccess }}</div>
            <div class="metric-label">Successful Transfers</div>
            <div class="metric-trend" v-if="successRate > 0">
              <arrow-up-outlined /> {{ successRate }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card warning">
          <div class="metric-icon">
            <clock-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalFailed }}</div>
            <div class="metric-label">Failed Transfers</div>
            <div class="metric-trend negative" v-if="failureRate > 0">
              <arrow-up-outlined /> {{ failureRate }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <database-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalTransfers }}</div>
            <div class="metric-label">Total Transfers</div>
            <div class="metric-sub">{{ batches.length }} batches</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <dollar-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrency(totalBatchAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ avgBatchAmount }} avg/batch</div>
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
            class="quick-btn refresh"
            size="small"
            >
            <reload-outlined />
            Refresh Data
            </a-button>
            <a-button 
            @click="exportBatchReport" 
            class="quick-btn export"
            :loading="exportLoading"
            size="small"
            >
            <export-outlined />
            Export Report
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
          
          <a-button 
            type="text" 
            size="small"
            @click="toggleAdvancedFilters"
            class="filter-toggle"
          >
            <filter-outlined />
            Filters
          </a-button>
        </div>
      </div>

      <!-- Batch Table -->
      <div class="batch-table-container">
        <a-table
          :data-source="filteredBatches"
          :columns="columns"
          :loading="loading"
          :pagination="{
            pageSize: 12,
            showSizeChanger: true,
            showQuickJumper: true,
            size: 'small',
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} batches`
          }"
          row-key="batchId"
          size="small"
          :scroll="{ x: '100%' }"
          class="banking-table"
        >
          <!-- Batch ID Column -->
          <template #bodyCell="{ column, record }">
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

            <!-- Status -->
            <template v-if="column.key === 'status'">
              <div class="status-cell">
                <a-tag :color="getStatusColor(record.status)" class="status-tag" size="small">
                  <component :is="getStatusIcon(record.status)" />
                  {{ getStatusText(record.status) }}
                </a-tag>
                <div v-if="record.authorizedAt" class="auth-info">
                  <div class="auth-time">{{ formatTimeShort(record.authorizedAt) }}</div>
                  <div v-if="record.authorizedBy" class="auth-user">{{ record.authorizedBy }}</div>
                </div>
              </div>
            </template>

            <!-- Statistics -->
            <template v-if="column.key === 'statistics'">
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
                    <span class="total-count">/{{ record.totalRows }}</span>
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
                <div class="amount-main">{{ formatCurrency(record.totalAmount) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.debitCurrency || 'VND' }}</span>
                  <span class="transfer-count">{{ record.totalRows }} trx</span>
                </div>
              </div>
            </template>

            <!-- Processed Time -->
            <template v-if="column.key === 'processedAt'">
              <div class="time-cell">
                <div v-if="record.processedAt" class="processed-time">
                  {{ formatDateTimeShort(record.processedAt) }}
                </div>
                <div v-else class="not-processed">-</div>
                <div v-if="record.processingTime" class="duration">
                  {{ record.processingTime }}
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

                <!-- Authorize Button -->
                <a-tooltip 
                  :title="getAuthorizeTooltip(record)"
                  :color="record.status === 'partially_completed' ? 'blue' : 'green'"
                >
                  <a-button
                    size="small"
                    :type="record.status === 'partially_completed' ? 'primary' : 'default'"
                    @click="handleAuthorizeBatch(record)"
                    :disabled="!canAuthorize(record)"
                    :loading="authorizingBatchId === record.batchId"
                    class="action-btn authorize"
                  >
                    <safety-certificate-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Reject Button -->
                <a-tooltip title="Reject Batch" v-if="canReject(record)">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleRejectBatch(record)"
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
                <h3>No batches found</h3>
                <p v-if="selectedStatus">
                  No batches with status "{{ selectedStatus }}"
                </p>
                <p v-else>
                  All batches have been processed or are pending
                </p>
              </div>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Batch Details Modal -->
    <a-modal
      v-model:open="showDetailsModal"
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
              <div class="metric-value">{{ selectedBatch.totalRows }}</div>
              <div class="metric-label">Transfers</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ formatCurrency(selectedBatch.totalAmount) }}</div>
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
                <span class="label">Product:</span>
                <span class="value">{{ selectedBatch.product || 'OS30' }}</span>
              </div>
              <div class="info-item">
                <span class="label">Currency:</span>
                <span class="value">{{ selectedBatch.debitCurrency || 'VND' }}</span>
              </div>
            </a-card>
          </a-col>
          
          <a-col :span="12">
            <a-card size="small" title="Authorization Details">
              <div class="info-item" v-if="selectedBatch.authorizedBy">
                <span class="label">Authorized By:</span>
                <span class="value">{{ selectedBatch.authorizedBy }}</span>
              </div>
              <div class="info-item" v-if="selectedBatch.authorizedAt">
                <span class="label">Authorized At:</span>
                <span class="value">{{ formatFullDateTime(selectedBatch.authorizedAt) }}</span>
              </div>
              <div class="info-item" v-if="selectedBatch.processedAt">
                <span class="label">Processed At:</span>
                <span class="value">{{ formatFullDateTime(selectedBatch.processedAt) }}</span>
              </div>
              <div class="info-item" v-if="selectedBatch.errorMessage">
                <span class="label">Error Message:</span>
                <span class="value error">{{ selectedBatch.errorMessage }}</span>
              </div>
            </a-card>
          </a-col>
        </a-row>

        <!-- Processing Results -->
        <a-card size="small" title="Processing Results" class="results-card">
          <div class="results-summary">
            <a-row :gutter="[16, 16]">
              <a-col :span="6">
                <div class="result-stat success">
                  <div class="stat-icon">
                    <check-circle-outlined />
                  </div>
                  <div class="stat-content">
                    <div class="stat-number">{{ getSuccessCount(selectedBatch) }}</div>
                    <div class="stat-label">Success</div>
                  </div>
                </div>
              </a-col>
              <a-col :span="6">
                <div class="result-stat failed">
                  <div class="stat-icon">
                    <close-circle-outlined />
                  </div>
                  <div class="stat-content">
                    <div class="stat-number">{{ getFailedCount(selectedBatch) }}</div>
                    <div class="stat-label">Failed</div>
                  </div>
                </div>
              </a-col>
              <a-col :span="6">
                <div class="result-stat error">
                  <div class="stat-icon">
                    <exclamation-circle-outlined />
                  </div>
                  <div class="stat-content">
                    <div class="stat-number">{{ getErrorCount(selectedBatch) }}</div>
                    <div class="stat-label">Errors</div>
                  </div>
                </div>
              </a-col>
              <a-col :span="6">
                <div class="result-stat total">
                  <div class="stat-icon">
                    <database-outlined />
                  </div>
                  <div class="stat-content">
                    <div class="stat-number">{{ selectedBatch.totalRows }}</div>
                    <div class="stat-label">Total</div>
                  </div>
                </div>
              </a-col>
            </a-row>
          </div>

          <!-- Results Table -->
          <div class="results-table">
            <a-table
              :data-source="selectedBatch.processingResults || []"
              :columns="resultColumns"
              :pagination="{ pageSize: 8, size: 'small' }"
              row-key="transferKey"
              size="small"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'transferKey'">
                  #{{ record.transferKey + 1 }}
                </template>
                
                <template v-if="column.key === 'status'">
                  <a-tag :color="getResultStatusColor(record.status)" size="small">
                    {{ record.status }}
                  </a-tag>
                </template>
                
                <template v-if="column.key === 'message'">
                  <div class="message-content">
                    {{ record.message }}
                    <div v-if="record.data?.error" class="error-detail">
                      {{ record.data.error }}: {{ record.data.message }}
                    </div>
                  </div>
                </template>
                
                <template v-if="column.key === 'processedAt'">
                  {{ formatDateTimeShort(record.processedAt) }}
                </template>
              </template>
            </a-table>
          </div>
        </a-card>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  ReloadOutlined,
  ExportOutlined,
  SearchOutlined,
  FilterOutlined,
  EyeOutlined,
  SafetyCertificateOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined,
  DollarOutlined
} from '@ant-design/icons-vue'
import { useBatchStore } from '../stores/uploadContact'
import { useAuthStore } from '../stores/auth'

const batchStore = useBatchStore()
const authStore = useAuthStore()

// State
const loading = ref(false)
const authorizingBatchId = ref(null)
const selectedStatus = ref('')
const searchText = ref('')
const showDetailsModal = ref(false)
const selectedBatch = ref(null)
const exportLoading = ref(false)

// Computed
const batches = computed(() => {
  return batchStore.batches || []
})

const filteredBatches = computed(() => {
  let filtered = batches.value

  // Filter out pending batches
  filtered = filtered.filter(batch => batch.status !== 'pending')
  
  // Apply status filter
  if (selectedStatus.value) {
    filtered = filtered.filter(batch => batch.status === selectedStatus.value)
  }
  
  // Apply search filter
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    filtered = filtered.filter(batch =>
      batch.batchId.toLowerCase().includes(search) ||
      (batch.createdBy && batch.createdBy.toLowerCase().includes(search))
    )
  }
  
  // Sort by creation date (newest first)
  return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
})

// Statistics Computed
const totalSuccess = computed(() => {
  return batches.value.reduce((total, batch) => total + getSuccessCount(batch), 0)
})

const totalFailed = computed(() => {
  return batches.value.reduce((total, batch) => total + getFailedCount(batch), 0)
})

const totalError = computed(() => {
  return batches.value.reduce((total, batch) => total + getErrorCount(batch), 0)
})

const totalTransfers = computed(() => {
  return batches.value.reduce((total, batch) => total + batch.totalRows, 0)
})

const totalBatchAmount = computed(() => {
  return batches.value.reduce((total, batch) => total + (batch.totalAmount || 0), 0)
})

const avgBatchAmount = computed(() => {
  const processedBatches = batches.value.filter(b => b.status !== 'pending')
  if (processedBatches.length === 0) return '0'
  const avg = processedBatches.reduce((sum, batch) => sum + (batch.totalAmount || 0), 0) / processedBatches.length
  return formatCurrency(avg)
})

const successRate = computed(() => {
  if (totalTransfers.value === 0) return 0
  return Math.round((totalSuccess.value / totalTransfers.value) * 100)
})

const failureRate = computed(() => {
  if (totalTransfers.value === 0) return 0
  return Math.round((totalFailed.value / totalTransfers.value) * 100)
})

// Methods
function getSuccessCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'success').length
}

function getFailedCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'failed').length
}

function getErrorCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'error').length
}

function getSuccessRate(batch) {
  if (!batch.processingResults || batch.processingResults.length === 0) return 0
  const success = getSuccessCount(batch)
  return Math.round((success / batch.processingResults.length) * 100)
}

async function loadBatches() {
  try {
    loading.value = true
    await batchStore.fetchAllBatches()
    message.success('Batch data refreshed')
  } catch (error) {
    console.error('Failed to load batches:', error)
    message.error('Failed to refresh batch data')
  } finally {
    loading.value = false
  }
}

function handleRefresh() {
  loadBatches()
}

function handleSearch() {
  // Search logic handled in computed property
}

function toggleAdvancedFilters() {
  // Implement advanced filters if needed
  message.info('Advanced filters coming soon')
}

async function exportBatchReport() {
  try {
    exportLoading.value = true
    
    if (!filteredBatches.value.length) {
      message.warning('No data available for export')
      return
    }
    
    // Simulate export
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    message.success(`Exported ${filteredBatches.value.length} batches`)
  } catch (error) {
    message.error('Export failed')
  } finally {
    exportLoading.value = false
  }
}

function handleViewDetails(batch) {
  selectedBatch.value = batch
  showDetailsModal.value = true
}

async function handleAuthorizeBatch(batch) {
  try {
    authorizingBatchId.value = batch.batchId
    
    const userInfo = {
      userId: authStore.user?.USERAD || authStore.user?.username || 'system',
      userName: authStore.user?.EMPNAME || authStore.user?.displayName || 'System User'
    }
    
    const response = await batchStore.authorizeBatchTransfers(
      batch.batchId, 
      userInfo.userId
    )
    
    if (response.error === '0') {
      message.success(`Batch ${batch.batchId} authorized successfully`)
      
      // Show statistics
      const successCount = response.data?.successCount || 0
      const failedCount = response.data?.failedCount || 0
      
      if (successCount > 0) {
        message.info(`Success: ${successCount}, Failed: ${failedCount}`)
      }
    } else {
      message.error(`Authorization failed: ${response.message}`)
    }
    
    await loadBatches()
    
  } catch (error) {
    console.error('Authorization failed:', error)
    message.error(`Authorization failed: ${error.message}`)
  } finally {
    authorizingBatchId.value = null
  }
}

function handleRejectBatch(batch) {
  Modal.confirm({
    title: 'Reject Batch',
    content: `Are you sure you want to reject batch ${batch.batchId}?`,
    okText: 'Reject',
    okType: 'danger',
    cancelText: 'Cancel',
    onOk: async () => {
      try {
        const response = await batchStore.updateBatchStatus(batch.batchId, 'rejected')
        if (response.error === '0') {
          message.success('Batch rejected successfully')
          await loadBatches()
        }
      } catch (error) {
        message.error('Failed to reject batch')
      }
    }
  })
}

function canAuthorize(batch) {
  return batch.status === 'partially_completed' || batch.status === 'processing'
}

function canReject(batch) {
  return batch.status === 'partially_completed' || batch.status === 'processing'
}

function getAuthorizeTooltip(batch) {
  if (batch.status === 'partially_completed') {
    return 'Authorize remaining transfers'
  }
  return 'Authorize batch'
}

function getStatusColor(status) {
  const colors = {
    'processing': 'blue',
    'partially_completed': 'purple',
    'completed': 'green',
    'failed': 'red'
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'processing': 'Processing',
    'partially_completed': 'Partial',
    'completed': 'Completed',
    'failed': 'Failed'
  }
  return texts[status] || status
}

function getStatusIcon(status) {
  const icons = {
    'processing': ClockCircleOutlined,
    'partially_completed': ClockCircleOutlined,
    'completed': CheckCircleOutlined,
    'failed': CloseCircleOutlined
  }
  return icons[status] || ClockCircleOutlined
}

function getResultStatusColor(status) {
  const colors = {
    'success': 'green',
    'failed': 'red',
    'error': 'orange'
  }
  return colors[status] || 'default'
}

// Formatting functions
function formatCurrency(amount) {
  if (!amount) return '0'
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

function formatDateTimeShort(dateString) {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateString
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

// Table Columns
const columns = [
  {
    title: 'Batch ID',
    key: 'batchId',
    width: 180,
    fixed: 'left'
  },
  {
    title: 'Status',
    key: 'status',
    width: 120
  },
  {
    title: 'Statistics',
    key: 'statistics',
    width: 140
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    sorter: (a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)
  },
  {
    title: 'Processed At',
    key: 'processedAt',
    width: 140
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 100,
    fixed: 'right'
  }
]

const resultColumns = [
  {
    title: '#',
    key: 'transferKey',
    width: 60,
    align: 'center'
  },
  {
    title: 'Status',
    key: 'status',
    width: 80
  },
  {
    title: 'Message',
    key: 'message',
    ellipsis: true
  },
  {
    title: 'Attempts',
    key: 'attempts',
    width: 80,
    align: 'center'
  },
  {
    title: 'Processed',
    key: 'processedAt',
    width: 120
  }
]

onMounted(() => {
  loadBatches()
})
</script>

<style scoped>
/* เพิ่มสไตล์ใหม่สำหรับ quick-btn */
.quick-btn {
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

.quick-btn.refresh {
  border-color: #0A146E;
  color: #0A146E;
}

.quick-btn.refresh:hover {
  background: #f0f5ff;
  color: #0A146E;
  border-color: #0A146E;
}

.quick-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.quick-btn.export:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

.quick-btn.export:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
/* Banking Professional Theme */
.batch-authorization-container {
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

.status-filter :deep(.ant-select-selector) {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(10, 20, 110, 0.1) !important;
  border-radius: 6px !important;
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

.metric-card.warning .metric-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.metric-card.info .metric-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.metric-card.total .metric-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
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

.metric-trend.negative {
  color: #ef4444;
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

.filter-toggle {
  color: #64748b;
}

.filter-toggle:hover {
  color: #0A146E;
}

/* Batch Table */
.batch-table-container {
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

.auth-time {
  color: #64748b;
  margin-bottom: 1px;
}

.auth-user {
  color: #0A146E;
  font-weight: 500;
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

.time-cell {
  line-height: 1.2;
}

.processed-time {
  font-size: 11px;
  color: #1e293b;
  font-weight: 500;
  margin-bottom: 2px;
}

.not-processed {
  font-size: 11px;
  color: #94a3b8;
  font-style: italic;
}

.duration {
  font-size: 10px;
  color: #64748b;
  background: #f8fafc;
  padding: 1px 4px;
  border-radius: 2px;
  display: inline-block;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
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

.info-item .value.error {
  color: #dc2626;
  background: #fef2f2;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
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

.results-summary {
  margin-bottom: 20px;
}

.result-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  height: 100%;
}

.result-stat.success {
  border-left: 4px solid #10b981;
}

.result-stat.failed {
  border-left: 4px solid #ef4444;
}

.result-stat.error {
  border-left: 4px solid #f59e0b;
}

.result-stat.total {
  border-left: 4px solid #3b82f6;
}

.stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
}

.result-stat.success .stat-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.result-stat.failed .stat-icon {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.result-stat.error .stat-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.result-stat.total .stat-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
  margin-bottom: 2px;
}

.stat-label {
  font-size: 11px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.results-table {
  margin-top: 16px;
}

.message-content {
  font-size: 11px;
  line-height: 1.4;
}

.error-detail {
  font-size: 10px;
  color: #dc2626;
  background: #fef2f2;
  padding: 4px 6px;
  border-radius: 4px;
  margin-top: 4px;
  font-family: 'Monaco', 'Menlo', monospace;
}

/* Responsive Design */
@media (max-width: 768px) {
  .batch-authorization-container {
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
  .batch-authorization-container {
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