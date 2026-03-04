<template>
  <div class="transaction-logs-container">
    <!-- Banking Header -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="green">MONITORING</a-tag>
          <h1 class="main-title">Transaction Upload Contact Logs</h1>
          <p class="sub-title">Monitor international remittance transactions in real-time</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Transactions">
            <div class="quick-stat">
              <FileTextOutlined class="stat-icon" />
              <span class="stat-number">{{ logsCount }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Status Filter -->
          <a-select
            v-model:value="statusFilter"
            placeholder="Status"
            style="width: 140px"
            size="small"
            allow-clear
            @change="handleFilterChange"
          >
            <a-select-option value="success">
              <a-tag color="green" size="small">Success</a-tag>
            </a-select-option>
            <a-select-option value="failed">
              <a-tag color="red" size="small">Failed</a-tag>
            </a-select-option>
            <a-select-option value="processing">
              <a-tag color="blue" size="small">Processing</a-tag>
            </a-select-option>
          </a-select>
          
          <!-- Export Button -->
          <a-button 
            type="primary"
            size="small"
            @click="handleExport"
            :loading="exportLoading"
            class="export-btn"
          >
            <template #icon>
              <DownloadOutlined />
            </template>
            Export
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <CheckCircleOutlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.success }}</div>
            <div class="metric-label">Successful</div>
            <div class="metric-trend">
              {{ successRate }}% success rate
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card warning">
          <div class="metric-icon">
            <CloseCircleOutlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.failed }}</div>
            <div class="metric-label">Failed</div>
            <div class="metric-trend">
              {{ failureRate }}% failure rate
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <SyncOutlined :spin="true" />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.processing }}</div>
            <div class="metric-label">Processing</div>
            <div class="metric-sub">In progress</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <DollarOutlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrencyCompact(totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ avgAmount }} avg/trx</div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- Main Content Area -->
    <div class="main-content">
      <!-- Filter Bar -->
      <div class="quick-actions-bar">
        <div class="filter-section">
          <a-input-search
            v-model:value="searchText"
            placeholder="Search transaction ID, name..."
            style="width: 220px"
            @search="handleSearch"
            allow-clear
            size="small"
            class="search-input"
          >
            <template #prefix>
              <SearchOutlined />
            </template>
          </a-input-search>
          
          <a-range-picker
            v-model:value="dateRange"
            @change="handleDateChange"
            size="small"
            format="DD/MM/YY"
            :placeholder="['Start Date', 'End Date']"
            class="date-picker"
          />
          
          <a-select
            v-model:value="errorCodeFilter"
            placeholder="Error Code"
            style="width: 130px"
            size="small"
            @change="handleFilterChange"
            allow-clear
          >
            <a-select-option value="00">00 - Success</a-select-option>
            <a-select-option value="000">000 - Success</a-select-option>
            <a-select-option value="TIMEOUT">TIMEOUT</a-select-option>
          </a-select>
          
          <a-select
            v-model:value="originFilter"
            placeholder="Origin"
            style="width: 120px"
            size="small"
            @change="handleFilterChange"
            allow-clear
          >
            <a-select-option value="COUNTER">Counter</a-select-option>
            <a-select-option value="ONLINE">Online</a-select-option>
          </a-select>
          
          <a-button 
            type="text" 
            size="small"
            @click="handleReset"
            :loading="loading"
            class="reset-btn"
          >
            <ClearOutlined />
            Reset
          </a-button>
        </div>
      </div>

      <!-- Transactions Table -->
      <div class="table-container">
        <a-table
          :data-source="paginatedLogs"
          :columns="columns"
          :loading="loading"
          :pagination="tablePagination"
          @change="handleTableChange"
          size="small"
          :scroll="{ x: 2200 }"
          class="banking-table"
          :row-key="record => record.id"
        >
          <!-- Custom Cell Rendering -->
          <template #bodyCell="{ column, record }">
            <!-- Create Date -->
            <template v-if="column.key === 'createDate'">
              <span class="date-text">{{ formatDateTime(record.createDate) }}</span>
            </template>

            <!-- MSG Code -->
            <template v-else-if="column.key === 'msgCode'">
              <a-tag v-if="record.msgCode" color="blue" size="small">
                {{ record.msgCode }}
              </a-tag>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Error Code -->
            <template v-else-if="column.key === 'errorCode'">
              <a-tag 
                v-if="record.errorCode" 
                :color="getErrorTagColor(record.errorCode)" 
                size="small"
              >
                {{ record.errorCode }}
              </a-tag>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Send Amount -->
            <template v-else-if="column.key === 'sendAmount'">
              <span v-if="record.sendAmount" class="amount-text">
                {{ formatCurrency(record.sendAmount) }}
              </span>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Payout Amount -->
            <template v-else-if="column.key === 'payoutAmount'">
              <span v-if="record.payoutAmount" class="amount-text payout">
                {{ formatCurrency(record.payoutAmount) }}
              </span>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Origin -->
            <template v-else-if="column.key === 'origin'">
              <a-tag 
                v-if="record.origin" 
                :color="record.origin === 'COUNTER' ? 'blue' : 'purple'" 
                size="small"
              >
                {{ record.origin }}
              </a-tag>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Process Step -->
            <template v-else-if="column.key === 'processStep'">
              <a-tag 
                v-if="record.processStep" 
                :color="getProcessStepColor(record)" 
                size="small"
              >
                {{ record.processStep }}
              </a-tag>
              <span v-else class="text-muted">-</span>
            </template>

            <!-- Actions -->
            <template v-else-if="column.key === 'actions'">
              <div class="action-buttons">
                <a-tooltip title="View Raw Data">
                  <a-button 
                    size="small" 
                    type="link"
                    @click="showDetailModal(record)"
                    class="action-btn view"
                  >
                    <EyeOutlined />
                  </a-button>
                </a-tooltip>
              </div>
            </template>

            <!-- Default text with null check -->
            <template v-else>
              <span v-if="record[column.dataIndex]">{{ record[column.dataIndex] }}</span>
              <span v-else class="text-muted">-</span>
            </template>
          </template>

          <!-- Empty State -->
          <template #emptyText>
            <div class="empty-state">
              <FileSearchOutlined class="empty-icon" />
              <div class="empty-text">
                <h3>No transaction logs found</h3>
                <p v-if="statusFilter || searchText || errorCodeFilter || originFilter">
                  Try adjusting your filters or search terms
                </p>
                <p v-else>
                  No transaction data available
                </p>
              </div>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Raw Data Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="`Transaction Raw Data - ${selectedLog?.reqId || 'N/A'}`"
      width="95%"
      :footer="null"
      class="detail-modal"
      centered
      @cancel="modalVisible = false"
    >
      <div v-if="selectedLog" class="detail-content">
        <!-- Transaction Summary -->
        <a-descriptions 
          title="Transaction Summary" 
          bordered 
          size="small"
          :column="2"
          class="summary-desc"
        >
          <a-descriptions-item label="Request ID">
            <a-tag color="blue">{{ selectedLog.reqId || 'N/A' }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="Trans Seq">
            {{ selectedLog.transSeq || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Create Date">
            {{ formatDateTime(selectedLog.createDate) }}
          </a-descriptions-item>
          <a-descriptions-item label="Process Step">
            <a-tag :color="getProcessStepColor(selectedLog)">
                {{ selectedLog.processStep || 'N/A' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="Payer ID">
            {{ selectedLog.payerId || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Payer Name">
            {{ selectedLog.payerName || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Receive Account">
            {{ selectedLog.receiveAccount || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Receive Name">
            {{ selectedLog.receiveName || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Send Amount">
            <span class="amount-text">{{ formatCurrency(selectedLog.sendAmount) }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="Payout Amount">
            <span class="amount-text payout">{{ formatCurrency(selectedLog.payoutAmount) }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="Error Code">
            <a-tag v-if="selectedLog.errorCode" :color="getErrorTagColor(selectedLog.errorCode)">
              {{ selectedLog.errorCode }}
            </a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="Error Description">
            {{ selectedLog.errorDesc || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Origin">
            <a-tag v-if="selectedLog.origin" :color="selectedLog.origin === 'COUNTER' ? 'blue' : 'purple'">
              {{ selectedLog.origin }}
            </a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="MSG Code">
            <a-tag v-if="selectedLog.msgCode" color="blue">
              {{ selectedLog.msgCode }}
            </a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
        </a-descriptions>

        <!-- Raw Data Section -->
        <div class="raw-data-section">
          <a-tabs v-model:activeKey="activeTab" size="small">
            <a-tab-pane key="request" tab="Request Body">
              <div class="json-container">
                <pre v-if="selectedLog._raw?.requestBody" class="json-view">{{ JSON.stringify(selectedLog._raw.requestBody, null, 2) }}</pre>
                <div v-else class="no-data">
                  <InboxOutlined style="font-size: 32px; color: #d9d9d9;" />
                  <p>No request body data available</p>
                </div>
              </div>
            </a-tab-pane>
            
            <a-tab-pane key="response" tab="Response Body">
              <div class="json-container">
                <pre v-if="selectedLog._raw?.responseBody" class="json-view">{{ JSON.stringify(selectedLog._raw.responseBody, null, 2) }}</pre>
                <div v-else class="no-data">
                  <InboxOutlined style="font-size: 32px; color: #d9d9d9;" />
                  <p>No response body data available</p>
                </div>
              </div>
            </a-tab-pane>
          </a-tabs>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import {
  SearchOutlined,
  ClearOutlined,
  EyeOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DownloadOutlined,
  FileSearchOutlined,
  DollarOutlined,
  InboxOutlined
} from '@ant-design/icons-vue'

import { useTransferStore } from '../stores/transferLogs'

// Store
const transferStore = useTransferStore()

// State
const searchText = ref('')
const statusFilter = ref('')
const errorCodeFilter = ref('')
const originFilter = ref('')
const dateRange = ref([])
const modalVisible = ref(false)
const activeTab = ref('request')

// Computed properties from store
const loading = computed(() => transferStore.loading)
const exportLoading = computed(() => transferStore.exportLoading)
const selectedLog = computed(() => transferStore.selectedLog)
const paginatedLogs = computed(() => transferStore.paginatedLogs)
const stats = computed(() => transferStore.stats)
const allLogs = computed(() => transferStore.allLogs)

// Local computed
const logsCount = computed(() => allLogs.value?.length || 0)

const successRate = computed(() => {
  const total = stats.value.total || 0
  const success = stats.value.success || 0
  if (total === 0) return 0
  return Math.round((success / total) * 100)
})

const failureRate = computed(() => {
  const total = stats.value.total || 0
  const failed = stats.value.failed || 0
  if (total === 0) return 0
  return Math.round((failed / total) * 100)
})

const totalAmount = computed(() => {
  if (!allLogs.value) return 0
  return allLogs.value.reduce((total, log) => {
    const amount = parseFloat(log.sendAmount) || 0
    return total + amount
  }, 0)
})

const avgAmount = computed(() => {
  if (!allLogs.value || allLogs.value.length === 0) return '0'
  const processed = allLogs.value.filter(log => {
    const step = log.processStep?.toLowerCase() || ''
    return step.includes('success') || step.includes('transfer')
  })
  if (processed.length === 0) return '0'
  const total = processed.reduce((sum, log) => {
    const amount = parseFloat(log.sendAmount) || 0
    return sum + amount
  }, 0)
  const avg = total / processed.length
  return formatCurrencyCompact(avg)
})

const tablePagination = computed(() => ({
  ...transferStore.pagination,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`
}))

// Table columns
const columns = ref([
  {
    title: 'REQ ID',
    key: 'reqId',
    dataIndex: 'reqId',
    width: 200,
    fixed: 'left',
    ellipsis: true
  },
  {
    title: 'TRANS SEQ',
    key: 'transSeq',
    dataIndex: 'transSeq',
    width: 160,
    ellipsis: true
  },
  {
    title: 'CREATE DATE',
    key: 'createDate',
    dataIndex: 'createDate',
    width: 160
  },
  {
    title: 'MSG CODE',
    key: 'msgCode',
    dataIndex: 'msgCode',
    width: 100
  },
  {
    title: 'ERROR',
    key: 'errorCode',
    dataIndex: 'errorCode',
    width: 100
  },
  {
    title: 'ERROR DESC',
    key: 'errorDesc',
    dataIndex: 'errorDesc',
    width: 220,
    ellipsis: true
  },
  {
    title: 'PAYER ID',
    key: 'payerId',
    dataIndex: 'payerId',
    width: 140
  },
  {
    title: 'PAYER NAME',
    key: 'payerName',
    dataIndex: 'payerName',
    width: 180,
    ellipsis: true
  },
  {
    title: 'RECEIVE ACCOUNT',
    key: 'receiveAccount',
    dataIndex: 'receiveAccount',
    width: 160
  },
  {
    title: 'RECEIVE NAME',
    key: 'receiveName',
    dataIndex: 'receiveName',
    width: 180,
    ellipsis: true
  },
  {
    title: 'SEND AMOUNT',
    key: 'sendAmount',
    dataIndex: 'sendAmount',
    width: 140,
    align: 'right'
  },
  {
    title: 'PAYOUT AMOUNT',
    key: 'payoutAmount',
    dataIndex: 'payoutAmount',
    width: 150,
    align: 'right'
  },
  {
    title: 'ORIGIN',
    key: 'origin',
    dataIndex: 'origin',
    width: 100
  },
  {
    title: 'PROCESS STEP',
    key: 'processStep',
    dataIndex: 'processStep',
    width: 160
  },
  {
    title: 'ACTIONS',
    key: 'actions',
    width: 90,
    fixed: 'right',
    align: 'center'
  }
])

// Methods
const getErrorTagColor = (errorCode) => {
  if (!errorCode) return 'default'
  if (errorCode === '000' || errorCode === '00') return 'green'
  if (errorCode === 'TIMEOUT') return 'red'
  return 'red'
}

const getProcessStepColor = (record) => {
  if (!record) return 'default'

  const errorCode = record.errorCode
  const step = record.processStep?.toLowerCase() || ''

  if (
    errorCode === '000' &&
    step.includes('success') &&
    step.includes('transfer')
    ) {
    return 'green'
    }

  return 'red'
}


const formatCurrency = (amount) => {
  if (!amount || amount === 0) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return amount
  
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

const formatCurrencyCompact = (amount) => {
  if (!amount || amount === 0) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return amount
  
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(0) + 'K'
  }
  
  return num.toFixed(0)
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateString
  }
}

// Event handlers
const handleSearch = () => {
  transferStore.setFilters({ search: searchText.value })
}

const handleFilterChange = () => {
  transferStore.setFilters({ 
    status: statusFilter.value,
    errorCode: errorCodeFilter.value,
    origin: originFilter.value
  })
}

const handleDateChange = (dates, dateStrings) => {
  if (dates && dates.length === 2) {
    transferStore.setFilters({
      startDate: dateStrings[0],
      endDate: dateStrings[1]
    })
    dateRange.value = dates
  } else {
    transferStore.setFilters({
      startDate: '',
      endDate: ''
    })
    dateRange.value = []
  }
}

const handleReset = async () => {
  searchText.value = ''
  statusFilter.value = ''
  errorCodeFilter.value = ''
  originFilter.value = ''
  dateRange.value = []
  
  transferStore.resetFilters()
  
  message.success('Filters have been reset')
}

const handleTableChange = (pag, filters, sorter) => {
  // Update pagination
  transferStore.setPagination({
    current: pag.current,
    pageSize: pag.pageSize
  })
  
  // Handle sorting
  if (sorter.field) {
    const sortOrder = sorter.order === 'ascend' ? 'asc' : 'desc'
    transferStore.setFilters({ 
      sortBy: sorter.field, 
      sortOrder 
    })
  }
}

const showDetailModal = async (log) => {
  try {
    await transferStore.fetchTransferLogDetail(log.id)
    modalVisible.value = true
    activeTab.value = 'request'
  } catch (error) {
    console.error('Error loading log details:', error)
    message.error('Failed to load transaction details')
  }
}

const handleExport = async () => {
  try {
    await transferStore.exportLogs()
    message.success('Export started successfully')
  } catch (error) {
    console.error('Error exporting logs:', error)
    message.error('Failed to export logs')
  }
}

onMounted(async () => {
  console.log('🚀 Transaction Logs Component mounted')
  
  try {
    console.log('📞 Calling fetchAllTransferUploadLogs...')
    await transferStore.fetchAllTransferUploadLogs()
    console.log('✅ Data loaded. Total:', transferStore.allLogs?.length)
    console.log('📊 Stats:', transferStore.stats)
    console.log('📄 Paginated logs:', transferStore.paginatedLogs?.length)
  } catch (error) {
    console.error('❌ Error in onMounted:', error)
    message.error('Failed to load transaction logs')
  }
})
</script>

<style scoped>
/* Keep all previous CSS styles */
.transaction-logs-container {
  padding: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif;
}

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

.export-btn {
  background: white;
  color: #0A146E;
  border: 1px solid white;
  font-weight: 600;
  padding: 4px 12px;
  height: 28px;
}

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
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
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
}

.metric-card.warning .metric-trend {
  color: #ef4444;
}

.metric-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

.main-content {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
}

.quick-actions-bar {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.date-picker {
  width: 220px;
}

.reset-btn {
  color: #64748b;
}

.table-container {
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
  font-size: 12px;
}

:deep(.banking-table .ant-table-tbody > tr:hover > td) {
  background: #f8fafc !important;
}

.text-muted {
  color: #94a3b8;
}

.date-text {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  color: #64748b;
}

.amount-text {
  font-weight: 600;
  color: #0A146E;
}

.amount-text.payout {
  color: #10b981;
}

.action-buttons {
  display: flex;
  justify-content: center;
}

.action-btn {
  padding: 4px;
  height: 24px;
  width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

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

/* Modal Styles */
.detail-modal :deep(.ant-modal-content) {
  border-radius: 12px;
}

.detail-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
}

.detail-content {
  padding: 8px 0;
}

.summary-desc {
  margin-bottom: 20px;
}

.raw-data-section {
  margin-top: 20px;
}

.json-container {
  min-height: 200px;
}

.json-view {
  background: #1e293b;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 8px;
  overflow: auto;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  line-height: 1.5;
  max-height: 400px;
  margin: 0;
}

.no-data {
  text-align: center;
  padding: 40px 20px;
  color: #94a3b8;
}

.no-data p {
  margin-top: 12px;
  font-size: 13px;
}

/* Responsive */
@media (max-width: 768px) {
  .transaction-logs-container {
    padding: 12px;
  }
  
  .banking-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input,
  .date-picker {
    width: 100% !important;
  }
}
</style>