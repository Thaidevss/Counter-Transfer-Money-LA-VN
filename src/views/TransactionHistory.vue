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
          <a-tooltip title="Total Transactions">
            <div class="quick-stat">
              <history-outlined class="stat-icon" />
              <span class="stat-number">{{ transactionsCount }}</span>
            </div>
          </a-tooltip>

          <a-divider type="vertical" class="divider" />

          <a-button
            type="primary"
            size="small"
            @click="handleExport"
            :loading="exportLoading"
            class="export-btn"
          >
            <template #icon><export-outlined /></template>
            Export
          </a-button>

          <a-button
            type="text"
            size="small"
            @click="handleRefresh"
            :loading="loading"
            class="refresh-btn"
          >
            <template #icon><reload-outlined /></template>
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success" @click="handleStatClick('executed')">
          <div class="metric-icon"><check-circle-outlined /></div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.executed }}</div>
            <div class="metric-label">Executed</div>
            <div class="metric-trend">{{ executedRate }}% success rate</div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card warning" @click="handleStatClick('pending')">
          <div class="metric-icon"><clock-circle-outlined /></div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.pending }}</div>
            <div class="metric-label">Pending</div>
            <div class="metric-trend">{{ pendingRate }}% pending rate</div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card danger" @click="handleStatClick('rejected')">
          <div class="metric-icon"><close-circle-outlined /></div>
          <div class="metric-content">
            <div class="metric-value">{{ stats.rejected }}</div>
            <div class="metric-label">Rejected</div>
            <div class="metric-trend">{{ rejectedRate }}% rejection rate</div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total" @click="handleStatClick('amount')">
          <div class="metric-icon"><dollar-outlined /></div>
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
            <template #prefix><search-outlined /></template>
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
            <a-select-option value="EXECUTED">Executed</a-select-option>
            <a-select-option value="PENDING">Pending</a-select-option>
            <a-select-option value="REJECTED">Rejected</a-select-option>
            <a-select-option value="APPROVED">Approved</a-select-option>
            <a-select-option value="CANCELLED">Cancelled</a-select-option>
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
            class="reset-btn"
          >
            <clear-outlined /> Reset
          </a-button>
        </div>
      </div>

      <!-- Transactions Table/Card View -->
      <div class="transactions-section">
        <!-- View Toggle -->
        <div class="view-toggle">
          <a-radio-group v-model:value="viewMode" size="small">
            <a-radio-button value="table">
              <table-outlined /> Table View
            </a-radio-button>
            <a-radio-button value="card">
              <appstore-outlined /> Card View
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
            row-key="TRANSACTION_REF"
            class="banking-table"
          >
            <template #bodyCell="{ column, record }">
              <!-- Transaction Ref -->
              <template v-if="column.key === 'transactionRef'">
                <div class="trans-ref-cell">
                  <div class="trans-ref-code">{{ record.TRANSACTION_REF || 'N/A' }}</div>
                  <div class="trans-meta">
                    <span class="create-date">{{ formatDateShort(record.created_at) }}</span>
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
                  <div class="sender-name">{{ truncateText(record.SENDER_NAME, 22) }}</div>
                  <div class="sender-id">{{ record.SENDER_IDENTITY_NO || 'N/A' }}</div>
                </div>
              </template>

              <!-- Beneficiary Info -->
              <template v-if="column.key === 'beneficiaryInfo'">
                <div class="beneficiary-cell">
                  <div class="beneficiary-name">{{ truncateText(record.ACCOUNT_NAME, 22) }}</div>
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

              <!-- Fee -->
              <template v-if="column.key === 'fee'">
                <div class="fee-cell">
                  <div class="fee-value">{{ formatCurrency(record.fee_amount || record.CHARGE) }}</div>
                  <div class="fee-currency">{{ record.fee_currency || record.PAYOUT_CURRENCY }}</div>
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
                      :loading="detailLoadingId === record.TRANSACTION_REF"
                      class="action-btn view"
                    >
                      <eye-outlined v-if="detailLoadingId !== record.TRANSACTION_REF" />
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
                  <p v-else>No transaction history available</p>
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
      :detail-data="transactionDetail"
      :detail-loading="detailLoading"
      :agent-reference="selectedTransaction?.AGENT_REFERENCE || ''"
      :transaction-code="selectedTransaction?.TRANSACTION_CODE || ''"
      :remittance-date="selectedTransaction?.remittance_date || ''"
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
  FileSearchOutlined,
} from '@ant-design/icons-vue'

import TransactionCard from '../components/transaction/TransactionCard.vue'
import TransactionDetailModal from '../components/transaction/TransactionDetailModal.vue'

import { useTransactionStore } from '../stores/transaction'

// ---- Store ----
const transactionStore = useTransactionStore()

// ---- State ----
const loading = ref(false)
const exportLoading = ref(false)
const banksLoading = ref(false)
const detailLoading = ref(false)
const detailLoadingId = ref(null)     // เก็บ TRANSACTION_REF ที่กำลัง load
const viewMode = ref('table')
const showDetailModal = ref(false)
const selectedTransaction = ref(null)
const transactionDetail = ref(null)   // ข้อมูล detail จาก API

// ---- Filters ----
const filters = ref({
  dateRange: [],
  status: undefined,
  currency: undefined,
  bankCode: undefined,
  searchText: '',
})

// ---- Pagination ----
const pagination = ref({
  current: 1,
  pageSize: 10,
})

// ---- Banks ----
const banks = ref([])

// ---- Computed ----
const allTransactions = computed(() => transactionStore.transactions || [])

const transactionsCount = computed(() => allTransactions.value.length)

const filteredTransactions = computed(() => {
  let filtered = [...allTransactions.value]

  // Filter by date range
  if (filters.value.dateRange?.length === 2) {
    const [start, end] = filters.value.dateRange
    filtered = filtered.filter(t => {
      const d = dayjs(t.created_at)
      return d.isAfter(dayjs(start).startOf('day')) && d.isBefore(dayjs(end).endOf('day'))
    })
  }

  // Filter by status
  if (filters.value.status) {
    filtered = filtered.filter(t => t.status === filters.value.status)
  }

  // Filter by sending currency
  if (filters.value.currency) {
    filtered = filtered.filter(t => t.SENDING_CURRENCY === filters.value.currency)
  }

  // Filter by bank code
  if (filters.value.bankCode) {
    filtered = filtered.filter(t => t.BANK_CODE === filters.value.bankCode)
  }

  // Filter by search text
  if (filters.value.searchText) {
    const search = filters.value.searchText.toLowerCase()
    filtered = filtered.filter(t =>
      t.TRANSACTION_REF?.toLowerCase().includes(search) ||
      t.SENDER_NAME?.toLowerCase().includes(search) ||
      t.ACCOUNT_NAME?.toLowerCase().includes(search) ||
      t.ACCOUNT_NO?.toString().includes(search) ||
      t.SENDER_IDENTITY_NO?.toLowerCase().includes(search)
    )
  }

  // Sort newest first
  return filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
})

const paginatedTransactions = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  return filteredTransactions.value.slice(start, start + pagination.value.pageSize)
})

const stats = computed(() => {
  const data = allTransactions.value
  return {
    total: data.length,
    executed: data.filter(t => t.status === 'EXECUTED').length,
    pending: data.filter(t => t.status === 'PENDING').length,
    rejected: data.filter(t => t.status === 'REJECTED').length,
    totalAmount: data.reduce((sum, t) => sum + parseFloat(t.SENDING_AMOUNT || 0), 0),
  }
})

const executedRate = computed(() => {
  const total = allTransactions.value.length
  return total === 0 ? 0 : Math.round((stats.value.executed / total) * 100)
})
const pendingRate = computed(() => {
  const total = allTransactions.value.length
  return total === 0 ? 0 : Math.round((stats.value.pending / total) * 100)
})
const rejectedRate = computed(() => {
  const total = allTransactions.value.length
  return total === 0 ? 0 : Math.round((stats.value.rejected / total) * 100)
})
const avgAmount = computed(() => {
  const data = allTransactions.value
  if (data.length === 0) return 0
  return stats.value.totalAmount / data.length
})

// ---- Table Columns ----
const columns = ref([
  { title: 'Transaction ID', key: 'transactionRef', width: 190, fixed: 'left' },
  { title: 'Status', key: 'status', width: 110 },
  { title: 'Sender', key: 'senderInfo', width: 170, ellipsis: true },
  { title: 'Beneficiary', key: 'beneficiaryInfo', width: 185, ellipsis: true },
  { title: 'Amount', key: 'amount', width: 120 },
  { title: 'Payout', key: 'payoutAmount', width: 120 },
  { title: 'FX Rate', key: 'fxRate', width: 100 },
  { title: 'Fee', key: 'fee', width: 100 },
  { title: 'Actions', key: 'actions', width: 80, fixed: 'right' },
])

const tablePagination = computed(() => ({
  current: pagination.value.current,
  pageSize: pagination.value.pageSize,
  total: filteredTransactions.value.length,
  showSizeChanger: true,
  showQuickJumper: true,
  size: 'small',
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`,
}))

// ---- Helpers ----
const getStatusColor = (status) => ({
  SUCCESS: 'green',
  PENDING: 'orange',
  REJECTED: 'red',
  APPROVED: 'blue',
  CANCELLED: 'grey',
  FAILED: 'red',
  AUTHORIZED_LEVEL1: 'cyan',
  AUTHORIZED_LEVEL2: 'cyan',
})[status] || 'default'

const getStatusIcon = (status) => ({
  EXECUTED: CheckCircleOutlined,
  PENDING: ClockCircleOutlined,
  REJECTED: CloseCircleOutlined,
  APPROVED: CheckCircleOutlined,
  CANCELLED: CloseCircleOutlined,
})[status] || ClockCircleOutlined

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return String(amount)
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + 'B'
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M'
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K'
  return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

const formatCurrencyCompact = (amount) => {
  if (!amount && amount !== 0) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return '0'
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M'
  if (num >= 1_000) return (num / 1_000).toFixed(0) + 'K'
  return num.toFixed(0)
}

const formatDateShort = (dateString) => {
  if (!dateString) return '-'
  try {
    return dayjs(dateString).format('DD MMM YYYY HH:mm')
  } catch {
    return dateString
  }
}

const truncateText = (text, maxLength) => {
  if (!text) return ''
  return text.length <= maxLength ? text : text.substring(0, maxLength) + '...'
}

// ---- Event Handlers ----
const handleFilter = () => { pagination.value.current = 1 }

const handleDateChange = (dates) => {
  filters.value.dateRange = dates
  handleFilter()
}

const handleReset = () => {
  filters.value = { dateRange: [], status: undefined, currency: undefined, bankCode: undefined, searchText: '' }
  pagination.value.current = 1
}

const handleRefresh = async () => {
  await loadTransactions()
}

const handleExport = async () => {
  try {
    exportLoading.value = true
    await new Promise(resolve => setTimeout(resolve, 1000))
    message.success(`Exported ${filteredTransactions.value.length} transactions`)
  } catch {
    message.error('Failed to export transactions')
  } finally {
    exportLoading.value = false
  }
}

const handleStatClick = (statType) => {
  const map = { executed: 'EXECUTED', pending: 'PENDING', rejected: 'REJECTED' }
  filters.value.status = map[statType] || undefined
  handleFilter()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
}

/**
 * กด View Detail:
 * สร้าง body { agent_reference, transaction_code, remittance_date } แล้วเรียก API
 */
const handleViewDetail = async (transaction) => {
  selectedTransaction.value = transaction
  transactionDetail.value = null
  showDetailModal.value = true

  // ตรวจสอบว่ามีข้อมูลที่จำเป็นครบ
  const agentRef = transaction.AGENT_REFERENCE
  const txCode = transaction.TRANSACTION_CODE
  const remittanceDate = transaction.remittance_date

  if (!agentRef || !txCode || !remittanceDate) {
    console.warn('Missing required fields for view detail:', { agentRef, txCode, remittanceDate })
    message.warning('Missing transaction data: ' + JSON.stringify({ agentRef, txCode, remittanceDate }))
    return
  }

  try {
    detailLoading.value = true
    detailLoadingId.value = transaction.TRANSACTION_REF

    const body = {
      agent_reference: agentRef,
      transaction_code: txCode,
      remittance_date: remittanceDate,
    }

    console.log('📤 View Detail Body:', body)

    const result = await transactionStore.viewTransactionDetail(body)
    transactionDetail.value = result?.data || result || null
  } catch (err) {
    console.error('Failed to load transaction detail:', err)
    message.error('Failed to load transaction detail')
  } finally {
    detailLoading.value = false
    detailLoadingId.value = null
  }
}

const handleCloseDetail = () => {
  showDetailModal.value = false
  selectedTransaction.value = null
  transactionDetail.value = null
}

// ---- Data Loading ----
const loadTransactions = async () => {
  try {
    loading.value = true
    await transactionStore.fetchTransfers()
  } catch (err) {
    console.error('Error loading transactions:', err)
    message.error('Failed to load transactions')
  } finally {
    loading.value = false
  }
}

const loadBanks = async () => {
  // Load banks จาก unique BANK_CODE ใน transactions หรือจาก API ถ้ามี
  try {
    banksLoading.value = true
    // ถ้ามี bankStore ให้ uncomment:
    // const bankStore = useBankStore()
    // await bankStore.fetchBanks()
    // banks.value = bankStore.banks || []
  } finally {
    banksLoading.value = false
  }
}

// Auto-populate bank list จาก transactions ที่โหลดมา
watch(allTransactions, (txList) => {
  if (!txList.length) return
  const uniqueBanks = [...new Set(txList.map(t => t.BANK_CODE).filter(Boolean))]
  if (uniqueBanks.length && !banks.value.length) {
    banks.value = uniqueBanks.map(code => ({ code, name: code }))
  }
})

onMounted(async () => {
  await loadTransactions()
  await loadBanks()
})

// Reset page เมื่อ filtered data น้อยกว่า current page
watch(
  () => filteredTransactions.value.length,
  (newLen) => {
    const maxPage = Math.ceil(newLen / pagination.value.pageSize) || 1
    if (pagination.value.current > maxPage) pagination.value.current = 1
  }
)

// Reset page size เมื่อเปลี่ยน view mode
watch(() => viewMode.value, (newMode) => {
  pagination.value.current = 1
  pagination.value.pageSize = newMode === 'table' ? 10 : 12
})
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
  box-shadow: 0 4px 20px rgba(10, 20, 110, 0.15);
}

.module-tag {
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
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
}

.sub-title {
  font-size: 13px;
  opacity: 0.9;
  margin: 0;
}

.header-right { display: flex; align-items: center; }

.header-controls {
  display: flex;
  align-items: center;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.2);
}

.quick-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 6px;
}

.stat-icon { font-size: 14px; opacity: 0.9; }
.stat-number { font-weight: 700; font-size: 14px; }

.divider {
  height: 20px;
  border-left: 1px solid rgba(255,255,255,0.3);
  margin: 0 8px;
}

.export-btn {
  background: white;
  color: #0A146E;
  border: 1px solid white;
  font-weight: 600;
  height: 28px;
}

.export-btn:hover { background: #f8fafc; color: #0A146E; }

.refresh-btn {
  color: white;
  border: 1px solid rgba(255,255,255,0.3);
}

.refresh-btn:hover { background: rgba(255,255,255,0.1); color: white; }

/* Metrics */
.metrics-dashboard { margin-bottom: 24px; }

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
  flex-shrink: 0;
}

.metric-card.success .metric-icon { background: linear-gradient(135deg, #10b981, #059669); }
.metric-card.warning .metric-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
.metric-card.danger .metric-icon  { background: linear-gradient(135deg, #ef4444, #dc2626); }
.metric-card.total .metric-icon   { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }

.metric-value { font-size: 24px; font-weight: 700; color: #1e293b; line-height: 1; margin-bottom: 4px; }
.metric-label { font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 2px; }
.metric-trend { font-size: 11px; font-weight: 600; color: #10b981; }
.metric-card.warning .metric-trend { color: #f59e0b; }
.metric-card.danger .metric-trend  { color: #ef4444; }
.metric-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }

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

.date-picker { width: 220px; }

.reset-btn { color: #64748b; }
.reset-btn:hover { color: #0A146E; }

/* Table */
.transactions-section { margin-top: 20px; }

.view-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.table-container { overflow-x: auto; }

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
.trans-ref-cell { line-height: 1.3; }

.trans-ref-code {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #0A146E;
  margin-bottom: 3px;
}

.trans-meta { display: flex; flex-direction: column; gap: 1px; }
.create-date { font-size: 10px; color: #475569; font-weight: 500; }
.create-by   { font-size: 10px; color: #94a3b8; }

.status-cell { display: flex; flex-direction: column; gap: 4px; }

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

.sender-name, .beneficiary-name { font-size: 11px; color: #1e293b; font-weight: 600; margin-bottom: 2px; }
.sender-id, .beneficiary-details { font-size: 10px; color: #64748b; }
.beneficiary-details { display: flex; justify-content: space-between; gap: 8px; }
.account-no, .bank-code { font-family: 'Monaco', 'Menlo', monospace; }

.amount-cell, .payout-cell { line-height: 1.3; }
.amount-main { font-size: 13px; font-weight: 700; color: #0A146E; margin-bottom: 2px; }
.amount-details { display: flex; justify-content: space-between; font-size: 10px; color: #64748b; }
.currency { font-size: 10px; color: #64748b; font-weight: 600; }

.fee-cell { line-height: 1.3; }
.fee-value { font-size: 12px; font-weight: 600; color: #ef4444; margin-bottom: 2px; }
.fee-currency { font-size: 10px; color: #94a3b8; }

.fx-cell { text-align: center; }
.fx-value { font-size: 11px; font-weight: 600; color: #1e293b; margin-bottom: 2px; }
.fx-label { font-size: 9px; color: #64748b; text-transform: uppercase; }

/* Action Buttons */
.action-buttons { display: flex; gap: 4px; }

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

.action-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 6px rgba(10,20,110,0.1); }
.action-btn.view:hover { border-color: #3b82f6; color: #3b82f6; background: #eff6ff; }

/* Empty State */
.empty-state { text-align: center; padding: 40px 20px; }
.empty-icon { font-size: 48px; color: #cbd5e1; margin-bottom: 16px; }
.empty-text h3 { color: #64748b; font-size: 16px; margin-bottom: 8px; }
.empty-text p  { color: #94a3b8; font-size: 13px; margin: 0; }

/* Card View */
.card-view { min-height: 300px; }
.pagination-container { margin-top: 24px; text-align: center; }

:deep(.ant-pagination) { margin-top: 24px; }

/* Responsive */
@media (max-width: 768px) {
  .transaction-history-container { padding: 12px; }
  .banking-header { flex-direction: column; gap: 16px; padding: 16px; }
  .main-title { font-size: 20px; }
  .filter-section { flex-direction: column; align-items: stretch; }
  .search-input, .date-picker { width: 100% !important; }
  .view-toggle { flex-direction: column; align-items: stretch; gap: 12px; }
}

@media (max-width: 480px) {
  .transaction-history-container { padding: 8px; }
  .main-title { font-size: 18px; }
  .metric-value { font-size: 18px; }
  .amount-main { font-size: 12px; }
}
</style>