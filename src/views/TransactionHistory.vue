<template>
  <div class="transaction-history-container">
    <!-- Banking Header -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="purple">HISTORY</a-tag>
          <h1 class="main-title">Transaction History</h1>
          <p class="sub-title">View and manage past remittance transactions</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Transactions">
            <div class="quick-stat">
              <history-outlined class="stat-icon" />
              <span class="stat-number">{{ transactionsCount }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Export Button -->
          <a-button 
            type="primary"
            size="small"
            @click="handleExport"
            :loading="exportLoading"
            class="export-btn"
          >
            <template #icon>
              <export-outlined />
            </template>
            Export
          </a-button>
          
          <!-- Refresh Button -->
          <a-button 
            type="text" 
            size="small"
            @click="handleRefresh" 
            :loading="loading"
            class="refresh-btn"
          >
            <template #icon>
              <reload-outlined />
            </template>
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success" @click="handleStatClick('executed')">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.executed }}</div>
            <div class="metric-label">Executed</div>
            <div class="metric-trend">
              {{ executedRate }}% success rate
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card warning" @click="handleStatClick('pending')">
          <div class="metric-icon">
            <clock-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.pending }}</div>
            <div class="metric-label">Pending</div>
            <div class="metric-trend">
              {{ pendingRate }}% pending rate
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card danger" @click="handleStatClick('rejected')">
          <div class="metric-icon">
            <close-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.rejected }}</div>
            <div class="metric-label">Rejected</div>
            <div class="metric-trend">
              {{ rejectedRate }}% rejection rate
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total" @click="handleStatClick('amount')">
          <div class="metric-icon">
            <dollar-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrencyCompact(stats.totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ formatCurrencyCompact(avgAmount) }} avg/trx</div>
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
            v-model:value="filters.searchText"
            placeholder="Search transaction ID, sender, beneficiary..."
            style="width: 200px"
            @search="handleFilter"
            allow-clear
            size="small"
            class="search-input"
          >
            <template #prefix>
              <search-outlined />
            </template>
          </a-input-search>
          
          <a-range-picker
            v-model:value="filters.dateRange"
            @change="handleDateChange"
            size="small"
            format="DD/MM/YY"
            :placeholder="['Start Date', 'End Date']"
            class="date-picker"
          />
          
          <a-select
            v-model:value="filters.status"
            placeholder="Status"
            style="width: 120px"
            size="small"
            @change="handleFilter"
            allow-clear
          >
            <a-select-option value="EXECUTED">
              <a-tag color="green" size="small">Executed</a-tag>
            </a-select-option>
            <a-select-option value="PENDING">
              <a-tag color="orange" size="small">Pending</a-tag>
            </a-select-option>
            <a-select-option value="REJECTED">
              <a-tag color="red" size="small">Rejected</a-tag>
            </a-select-option>
            <a-select-option value="APPROVED">
              <a-tag color="blue" size="small">Approved</a-tag>
            </a-select-option>
            <a-select-option value="CANCELLED">
              <a-tag color="grey" size="small">Cancelled</a-tag>
            </a-select-option>
          </a-select>
          
          <a-select
            v-model:value="filters.currency"
            placeholder="Currency"
            style="width: 100px"
            size="small"
            @change="handleFilter"
            allow-clear
          >
            <a-select-option value="EUR">EUR</a-select-option>
            <a-select-option value="USD">USD</a-select-option>
            <a-select-option value="THB">THB</a-select-option>
            <a-select-option value="LAK">LAK</a-select-option>
            <a-select-option value="VND">VND</a-select-option>
          </a-select>
          
          <a-select
            v-model:value="filters.bankCode"
            placeholder="Bank"
            style="width: 140px"
            size="small"
            @change="handleFilter"
            allow-clear
            :loading="banksLoading"
          >
            <a-select-option 
              v-for="bank in banks" 
              :key="bank.code"
              :value="bank.code"
            >
              {{ bank.name }}
            </a-select-option>
          </a-select>
          
          <a-button 
            type="text" 
            size="small"
            @click="handleReset"
            :loading="loading"
            class="reset-btn"
          >
            <clear-outlined />
            Reset
          </a-button>
        </div>
      </div>

      <!-- Transactions Table/Card View -->
      <div class="transactions-section">
        <!-- View Toggle -->
        <div class="view-toggle">
          <a-radio-group v-model:value="viewMode" size="small">
            <a-radio-button value="table">
              <table-outlined />
              Table View
            </a-radio-button>
            <a-radio-button value="card">
              <appstore-outlined />
              Card View
            </a-radio-button>
          </a-radio-group>
          
          <div class="view-info">
            <a-tag color="blue">{{ filteredTransactions.length }} records</a-tag>
          </div>
        </div>

        <!-- Table View -->
        <div v-if="viewMode === 'table'" class="table-container">
          <a-table
            :data-source="paginatedTransactions"
            :columns="columns"
            :loading="loading"
            :pagination="tablePagination"
            @change="handleTableChange"
            size="small"
            :scroll="{ x: 1400 }"
            class="banking-table"
          >
            <!-- Transaction Ref -->
            <template #bodyCell="{ column, record }">
              <!-- Transaction Ref -->
              <template v-if="column.key === 'transactionRef'">
                <div class="trans-ref-cell">
                  <div class="trans-ref-code">{{ record.TRANSACTION_REF || 'N/A' }}</div>
                  <div class="trans-meta">
                    <span class="create-date">{{ formatDateShort(record.created_at?.$date || record.createdAt) }}</span>
                    <span class="create-by">{{ record.CREATE_BY }}</span>
                  </div>
                </div>
              </template>

              <!-- Status -->
              <template v-if="column.key === 'status'">
                <div class="status-cell">
                  <a-tag :color="getStatusColor(record.status)" class="status-tag" size="small">
                    <component :is="getStatusIcon(record.status)" />
                    {{ record.status }}
                  </a-tag>
                </div>
              </template>

              <!-- Sender Info -->
              <template v-if="column.key === 'senderInfo'">
                <div class="sender-cell">
                  <div class="sender-name">{{ truncateText(record.SENDER_NAME, 20) }}</div>
                  <div class="sender-id">{{ record.SENDER_REF || 'N/A' }}</div>
                </div>
              </template>

              <!-- Beneficiary Info -->
              <template v-if="column.key === 'beneficiaryInfo'">
                <div class="beneficiary-cell">
                  <div class="beneficiary-name">{{ truncateText(record.ACCOUNT_NAME, 20) }}</div>
                  <div class="beneficiary-details">
                    <span class="account-no">{{ record.ACCOUNT_NO }}</span>
                    <span class="bank-code">{{ record.BANK_CODE }}</span>
                  </div>
                </div>
              </template>

              <!-- Amount -->
              <template v-if="column.key === 'amount'">
                <div class="amount-cell">
                  <div class="amount-main">{{ formatCurrency(record.SENDING_AMOUNT) }}</div>
                  <div class="amount-details">
                    <span class="currency">{{ record.SENDING_CURRENCY }}</span>
                    <span class="fx-rate">→ {{ record.PAYOUT_CURRENCY }}</span>
                  </div>
                </div>
              </template>

              <!-- Payout Amount -->
              <template v-if="column.key === 'payoutAmount'">
                <div class="payout-cell">
                  <div class="amount-main">{{ formatCurrency(record.PAYOUT_AMOUNT) }}</div>
                  <div class="currency">{{ record.PAYOUT_CURRENCY }}</div>
                </div>
              </template>

              <!-- FX Rate -->
              <template v-if="column.key === 'fxRate'">
                <div class="fx-cell">
                  <div class="fx-value">{{ record.FX_RATE || 'N/A' }}</div>
                  <div class="fx-label">{{ record.SENDING_CURRENCY }}/{{ record.PAYOUT_CURRENCY }}</div>
                </div>
              </template>

              <!-- Actions -->
              <template v-if="column.key === 'actions'">
                <div class="action-buttons">
                  <a-tooltip title="View Details">
                    <a-button 
                      size="small" 
                      type="link"
                      @click="handleViewDetail(record)"
                      class="action-btn view"
                    >
                      <eye-outlined />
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
                  <h3>No transactions found</h3>
                  <p v-if="filters.status || filters.searchText || filters.currency || filters.bankCode">
                    Try adjusting your filters or search terms
                  </p>
                  <p v-else>
                    No transaction history available
                  </p>
                </div>
              </div>
            </template>
          </a-table>
        </div>

        <!-- Card View -->
        <div v-else class="card-view">
          <a-row :gutter="[12, 12]">
            <a-col 
              v-for="transaction in paginatedTransactions" 
              :key="transaction.TRANSACTION_REF || transaction._id"
              :xs="24" :sm="12" :lg="8" :xl="6"
            >
              <TransactionCard 
                :transaction="transaction"
                @view="handleViewDetail"
                :get-status-color="getStatusColor"
                :get-status-icon="getStatusIcon"
                :format-currency="formatCurrency"
                :format-date="formatDateShort"
              />
            </a-col>
          </a-row>

          <!-- Pagination for Card View -->
          <div class="pagination-container" v-if="filteredTransactions.length > 0">
            <a-pagination
              v-model:current="pagination.current"
              v-model:pageSize="pagination.pageSize"
              :total="filteredTransactions.length"
              show-size-changer
              show-quick-jumper
              :page-size-options="['12', '24', '48', '96']"
              size="small"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction Detail Modal -->
    <TransactionDetailModal
      :open="showDetailModal"
      :transaction="selectedTransaction"
      :agent-reference="selectedTransaction?.AGENT_REFERENCE || ''"
      :transaction-code="selectedTransaction?.TRANSACTION_CODE || ''"
      @update:open="showDetailModal = $event"
      @close="handleCloseDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import {
  ExportOutlined,
  ReloadOutlined,
  SearchOutlined,
  HistoryOutlined,
  TableOutlined,
  AppstoreOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  ClearOutlined,
  FileSearchOutlined
} from '@ant-design/icons-vue'

// Import stores with safety checks
let bankStore = null
let transactionStore = null

try {
  bankStore = useBankStore?.()
  transactionStore = useTransactionStore?.()
} catch (error) {
  console.warn('Store initialization failed:', error)
}

// Components
import TransactionCard from '../components/transaction/TransactionCard.vue'
import TransactionDetailModal from '../components/transaction/TransactionDetailModal.vue'

// State
const loading = ref(false)
const exportLoading = ref(false)
const banksLoading = ref(false)
const viewMode = ref('table')
const showDetailModal = ref(false)
const selectedTransaction = ref(null)

// Filters
const filters = ref({
  dateRange: [],
  status: undefined,
  currency: undefined,
  bankCode: undefined,
  minAmount: undefined,
  maxAmount: undefined,
  createdBy: undefined,
  searchText: ''
})

// Pagination
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

// Banks data
const banks = ref([
  { code: 'BANK001', name: 'Bank of Asia' },
  { code: 'BANK002', name: 'European Bank' },
  { code: 'BANK003', name: 'American Express' }
])

// Computed properties with safety checks
const allTransactions = computed(() => {
  if (transactionStore && transactionStore.transactions) {
    return transactionStore.transactions || []
  }
  return []
})

const transactionsCount = computed(() => {
  return allTransactions.value?.length || 0
})

const filteredTransactions = computed(() => {
  let filtered = [...(allTransactions.value || [])]

  // Filter by date range
  if (filters.value.dateRange && filters.value.dateRange.length === 2) {
    const [start, end] = filters.value.dateRange
    filtered = filtered.filter(t => {
      const createDate = dayjs(t.created_at?.$date || t.createdAt || t.CREATED_AT)
      return createDate.isAfter(start) && createDate.isBefore(end)
    })
  }

  // Filter by status
  if (filters.value.status) {
    filtered = filtered.filter(t => t.status === filters.value.status)
  }

  // Filter by currency
  if (filters.value.currency) {
    filtered = filtered.filter(t => t.SENDING_CURRENCY === filters.value.currency)
  }

  // Filter by bank code
  if (filters.value.bankCode) {
    filtered = filtered.filter(t => t.BANK_CODE === filters.value.bankCode)
  }

  // Filter by amount range
  if (filters.value.minAmount !== undefined) {
    filtered = filtered.filter(t => parseFloat(t.SENDING_AMOUNT || 0) >= filters.value.minAmount)
  }
  if (filters.value.maxAmount !== undefined) {
    filtered = filtered.filter(t => parseFloat(t.SENDING_AMOUNT || 0) <= filters.value.maxAmount)
  }

  // Filter by created by
  if (filters.value.createdBy) {
    filtered = filtered.filter(t => t.CREATE_BY?.includes(filters.value.createdBy))
  }

  // Filter by search text
  if (filters.value.searchText) {
    const search = filters.value.searchText.toLowerCase()
    filtered = filtered.filter(t => {
      return (
        (t.TRANSACTION_REF && t.TRANSACTION_REF.toLowerCase().includes(search)) ||
        (t.SENDER_NAME && t.SENDER_NAME.toLowerCase().includes(search)) ||
        (t.ACCOUNT_NAME && t.ACCOUNT_NAME.toLowerCase().includes(search)) ||
        (t.ACCOUNT_NO && t.ACCOUNT_NO.toString().includes(search)) ||
        (t.SENDER_REF && t.SENDER_REF.toLowerCase().includes(search))
      )
    })
  }

  // Sort by date (newest first)
  return filtered.sort((a, b) => {
    const dateA = new Date(a.created_at?.$date || a.createdAt || a.CREATED_AT || 0)
    const dateB = new Date(b.created_at?.$date || b.createdAt || b.CREATED_AT || 0)
    return dateB - dateA
  })
})

const paginatedTransactions = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredTransactions.value.slice(start, end)
})

// Statistics with safety checks
const stats = computed(() => {
  const data = allTransactions.value || []
  const total = data.length
  const executed = data.filter(t => t.status === 'EXECUTED').length
  const pending = data.filter(t => t.status === 'PENDING').length
  const rejected = data.filter(t => t.status === 'REJECTED').length
  const totalAmount = data.reduce((sum, t) => sum + parseFloat(t.SENDING_AMOUNT || 0), 0)
  
  return { total, executed, pending, rejected, totalAmount }
})

const executedRate = computed(() => {
  const total = allTransactions.value?.length || 0
  const executed = stats.value.executed || 0
  if (total === 0) return 0
  return Math.round((executed / total) * 100)
})

const pendingRate = computed(() => {
  const total = allTransactions.value?.length || 0
  const pending = stats.value.pending || 0
  if (total === 0) return 0
  return Math.round((pending / total) * 100)
})

const rejectedRate = computed(() => {
  const total = allTransactions.value?.length || 0
  const rejected = stats.value.rejected || 0
  if (total === 0) return 0
  return Math.round((rejected / total) * 100)
})

const avgAmount = computed(() => {
  const data = allTransactions.value || []
  if (data.length === 0) return 0
  const total = data.reduce((sum, t) => sum + parseFloat(t.SENDING_AMOUNT || 0), 0)
  return total / data.length
})

// Table columns
const columns = ref([
  {
    title: 'Transaction ID',
    key: 'transactionRef',
    width: 180,
    fixed: 'left'
  },
  {
    title: 'Status',
    key: 'status',
    width: 100
  },
  {
    title: 'Sender',
    key: 'senderInfo',
    width: 160,
    ellipsis: true
  },
  {
    title: 'Beneficiary',
    key: 'beneficiaryInfo',
    width: 180,
    ellipsis: true
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120
  },
  {
    title: 'Payout',
    key: 'payoutAmount',
    width: 120
  },
  {
    title: 'FX Rate',
    key: 'fxRate',
    width: 100
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 80,
    fixed: 'right'
  }
])

// Table pagination
const tablePagination = computed(() => ({
  current: pagination.value.current,
  pageSize: pagination.value.pageSize,
  total: filteredTransactions.value.length,
  showSizeChanger: true,
  showQuickJumper: true,
  size: 'small',
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`
}))

// Methods
const getStatusColor = (status) => {
  const colors = {
    'EXECUTED': 'green',
    'PENDING': 'orange',
    'REJECTED': 'red',
    'APPROVED': 'blue',
    'CANCELLED': 'grey'
  }
  return colors[status] || 'default'
}

const getStatusIcon = (status) => {
  const icons = {
    'EXECUTED': CheckCircleOutlined,
    'PENDING': ClockCircleOutlined,
    'REJECTED': CloseCircleOutlined,
    'APPROVED': CheckCircleOutlined,
    'CANCELLED': CloseCircleOutlined
  }
  return icons[status] || ClockCircleOutlined
}

const formatCurrency = (amount) => {
  if (!amount) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return amount
  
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

const formatCurrencyCompact = (amount) => {
  if (!amount) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return amount
  
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(0) + 'K'
  }
  
  return num.toFixed(0)
}

const formatDateShort = (dateString) => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch (error) {
    return dateString
  }
}

const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const handleFilter = () => {
  pagination.value.current = 1
}

const handleDateChange = (dates) => {
  filters.value.dateRange = dates
  handleFilter()
}

const handleReset = () => {
  filters.value = {
    dateRange: [],
    status: undefined,
    currency: undefined,
    bankCode: undefined,
    minAmount: undefined,
    maxAmount: undefined,
    createdBy: undefined,
    searchText: ''
  }
  pagination.value.current = 1
}

const handleRefresh = async () => {
  await loadTransactions()
}

const handleExport = async () => {
  try {
    exportLoading.value = true
    // Simulate export
    await new Promise(resolve => setTimeout(resolve, 1000))
    message.success(`Exported ${filteredTransactions.value.length} transactions`)
  } catch (error) {
    message.error('Failed to export transactions')
  } finally {
    exportLoading.value = false
  }
}

const handleStatClick = (statType) => {
  switch(statType) {
    case 'executed':
      filters.value.status = 'EXECUTED'
      break
    case 'pending':
      filters.value.status = 'PENDING'
      break
    case 'rejected':
      filters.value.status = 'REJECTED'
      break
    default:
      filters.value.status = undefined
  }
  handleFilter()
}

const handleTableChange = (pag) => {
  pagination.value = {
    ...pagination.value,
    current: pag.current,
    pageSize: pag.pageSize
  }
}

const handleViewDetail = (transaction) => {
  selectedTransaction.value = transaction
  showDetailModal.value = true
}

const handleCloseDetail = () => {
  showDetailModal.value = false
  selectedTransaction.value = null
}

const loadTransactions = async () => {
  try {
    loading.value = true
    if (transactionStore && transactionStore.fetchAllTransactions) {
      await transactionStore.fetchAllTransactions()
    }
    pagination.value.total = filteredTransactions.value.length
  } catch (error) {
    console.error('Error loading transactions:', error)
    message.error('Failed to load transactions')
  } finally {
    loading.value = false
  }
}

const loadBanks = async () => {
  try {
    banksLoading.value = true
    if (bankStore && bankStore.fetchBanks) {
      await bankStore.fetchBanks()
      banks.value = bankStore.banks || banks.value
    }
  } catch (error) {
    console.error('Error loading banks:', error)
  } finally {
    banksLoading.value = false
  }
}

onMounted(async () => {
  console.log('🚀 Transaction History Component mounted')
  await loadTransactions()
  await loadBanks()
})

// Watch for filter changes to update pagination
watch(
  () => filteredTransactions.value.length,
  (newLength) => {
    if (newLength < (pagination.value.current - 1) * pagination.value.pageSize) {
      pagination.value.current = 1
    }
  }
)

// Watch view mode change
watch(
  () => viewMode.value,
  (newMode) => {
    pagination.value.current = 1
    pagination.value.pageSize = newMode === 'table' ? 10 : 12
  }
)
</script>

<style scoped>
.transaction-history-container {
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
  box-shadow: 0 4px 20px rgba(109, 40, 217, 0.15);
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

.export-btn {
  background: white;
  color: #6d28d9;
  border: 1px solid white;
  font-weight: 600;
  padding: 4px 12px;
  height: 28px;
}

.export-btn:hover {
  background: #f8fafc;
  color: #6d28d9;
  border-color: white;
}

.refresh-btn {
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.refresh-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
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
  cursor: pointer;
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

.metric-card.danger .metric-icon {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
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
  color: #f59e0b;
}

.metric-card.danger .metric-trend {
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

.search-input {
  font-size: 12px;
}

.date-picker {
  width: 220px;
}

.reset-btn {
  color: #64748b;
}

.reset-btn:hover {
  color: #6d28d9;
}

/* Transactions Section */
.transactions-section {
  margin-top: 20px;
}

.view-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.view-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Table Container */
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
  transition: background-color 0.2s ease;
}

:deep(.banking-table .ant-table-tbody > tr:hover > td) {
  background: #f8fafc !important;
}

/* Cell Styles */
.trans-ref-cell {
  line-height: 1.2;
}

.trans-ref-code {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #6d28d9;
  margin-bottom: 2px;
}

.trans-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.create-date {
  font-size: 10px;
  color: #475569;
  font-weight: 500;
}

.create-by {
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

.sender-cell,
.beneficiary-cell {
  line-height: 1.2;
}

.sender-name,
.beneficiary-name {
  font-size: 11px;
  color: #1e293b;
  font-weight: 600;
  margin-bottom: 2px;
}

.sender-id,
.beneficiary-details {
  font-size: 10px;
  color: #64748b;
}

.beneficiary-details {
  display: flex;
  justify-content: space-between;
}

.account-no,
.bank-code {
  font-family: 'Monaco', 'Menlo', monospace;
}

.amount-cell,
.payout-cell {
  line-height: 1.2;
}

.amount-main {
  font-size: 13px;
  font-weight: 700;
  color: #6d28d9;
  margin-bottom: 2px;
}

.amount-details,
.currency {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #64748b;
}

.currency {
  font-weight: 600;
}

.fx-cell {
  text-align: center;
}

.fx-value {
  font-size: 11px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 2px;
}

.fx-label {
  font-size: 9px;
  color: #64748b;
  text-transform: uppercase;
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

/* Card View */
.card-view {
  min-height: 300px;
}

.pagination-container {
  margin-top: 24px;
  text-align: center;
}

:deep(.ant-pagination) {
  margin-top: 24px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .filter-section {
    flex-wrap: wrap;
  }
  
  .date-picker {
    width: 200px;
  }
}

@media (max-width: 768px) {
  .transaction-history-container {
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
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input,
  .date-picker {
    width: 100% !important;
  }
  
  .view-toggle {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .view-info {
    justify-content: flex-start;
  }
}

@media (max-width: 480px) {
  .transaction-history-container {
    padding: 8px;
  }
  
  .main-title {
    font-size: 18px;
  }
  
  .metric-value {
    font-size: 18px;
  }
  
  .amount-main {
    font-size: 12px;
  }
  
  :deep(.ant-pagination) {
    font-size: 12px;
  }
}
</style>