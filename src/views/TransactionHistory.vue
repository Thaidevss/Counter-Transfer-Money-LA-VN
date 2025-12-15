<template>
  <div class="transaction-history-container">
    <!-- Page Header -->
    <a-page-header
      title="Transaction History"
      sub-title=""
      class="page-header"
    >
      <template #extra>
        <a-space>
          <!-- <a-statistic 
            title="Total Transactions" 
            :value="totalTransactions" 
            class="total-count"
          /> -->
          <a-button type="primary" @click="handleExport">
            <export-outlined />
            Export Report
          </a-button>
        </a-space>
      </template>
    </a-page-header>

    <!-- Filters -->
    <!-- <a-card class="filters-card">
      <template #title>
        <filter-outlined />
        Advanced Filters
      </template>
      
      <a-form layout="vertical" :model="filters" @finish="handleFilter">
        <a-row :gutter="[16, 16]">
          <a-col :xs="24" :sm="12" :lg="6">
            <a-form-item label="Date Range">
              <a-range-picker
                v-model:value="filters.dateRange"
                style="width: 100%"
                :presets="rangePresets"
                format="YYYY-MM-DD"
              />
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="4">
            <a-form-item label="Status">
              <a-select
                v-model:value="filters.status"
                placeholder="All Status"
                allow-clear
              >
                <a-select-option value="PENDING">Pending</a-select-option>
                <a-select-option value="EXECUTED">Executed</a-select-option>
                <a-select-option value="REJECTED">Rejected</a-select-option>
                <a-select-option value="APPROVED">Approved</a-select-option>
                <a-select-option value="CANCELLED">Cancelled</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="4">
            <a-form-item label="Currency">
              <a-select
                v-model:value="filters.currency"
                placeholder="All Currency"
                allow-clear
              >
                <a-select-option value="EUR">EUR</a-select-option>
                <a-select-option value="USD">USD</a-select-option>
                <a-select-option value="THB">THB</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="6">
            <a-form-item label="Destination Bank">
              <a-select
                v-model:value="filters.bankCode"
                placeholder="All Banks"
                allow-clear
                show-search
              >
                <a-select-option 
                  v-for="bank in bankStore.banks" 
                  :key="bank.code"
                  :value="bank.code"
                >
                  {{ bank.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="2">
            <a-form-item label="Min Amount">
              <a-input-number
                v-model:value="filters.minAmount"
                placeholder="Min"
                :min="0"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="2">
            <a-form-item label="Max Amount">
              <a-input-number
                v-model:value="filters.maxAmount"
                placeholder="Max"
                :min="0"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="[16, 16]">
          <a-col :xs="24" :sm="12" :lg="6">
            <a-form-item label="Created By">
              <a-select
                v-model:value="filters.createdBy"
                placeholder="All Tellers"
                allow-clear
                show-search
              >
                <a-select-option value="SOMSY">SOMSY</a-select-option>
                <a-select-option value="JANE">JANE</a-select-option>
                <a-select-option value="JOHN">JOHN</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="12" :lg="12">
            <a-form-item label="Search">
              <a-input-search
                v-model:value="filters.searchText"
                placeholder="Search by Transfer ID, Sender, Beneficiary, Account No..."
                enter-button
                @search="handleFilter"
              />
            </a-form-item>
          </a-col>

          <a-col :xs="24" :sm="24" :lg="6">
            <a-form-item label=" ">
              <a-space style="width: 100%; justify-content: flex-end">
                <a-button @click="handleReset">
                  <reload-outlined />
                  Reset
                </a-button>
                <a-button type="primary" html-type="submit">
                  <search-outlined />
                  Apply Filters
                </a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card> -->

    <!-- Quick Stats -->
    <!-- <a-row :gutter="[16, 16]" class="quick-stats"> -->
      <!-- <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('total')">
          <a-statistic title="Total" :value="stats.total" class="stat-total" />
        </a-card>
      </a-col> -->
      <!-- <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('executed')">
          <a-statistic title="Executed" :value="stats.executed" class="stat-executed" />
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('pending')">
          <a-statistic title="Pending" :value="stats.pending" class="stat-pending" />
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('rejected')">
          <a-statistic title="Rejected" :value="stats.rejected" class="stat-rejected" />
        </a-card>
      </a-col>
      <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('amount')">
          <a-statistic 
            title="Total Amount" 
            :value="stats.totalAmount" 
            :precision="0"
            class="stat-amount"
          >
            <template #suffix>EUR</template>
          </a-statistic>
        </a-card>
      </a-col> -->
      <!-- <a-col :xs="12" :sm="6" :lg="3">
        <a-card class="stat-card" @click="handleStatClick('successRate')">
          <a-statistic 
            title="Success Rate" 
            :value="stats.successRate" 
            :precision="1"
            class="stat-rate"
          >
            <template #suffix>%</template>
          </a-statistic>
        </a-card>
      </a-col> -->
    <!-- </a-row> -->

    <!-- Transactions Table -->
    <a-card class="transactions-card">
      <template #title>
        <history-outlined />
        Transaction History
        <a-tag color="blue" style="margin-left: 8px;">
          {{ filteredTransactions.length }} records
        </a-tag>
      </template>

      <template #extra>
        <a-space>
          <a-button @click="handleRefresh" :loading="loading">
            <reload-outlined />
            Refresh
          </a-button>
          <a-dropdown>
            <template #overlay>
              <a-menu @click="handleViewChange">
                <a-menu-item key="table">
                  <table-outlined />
                  Table View
                </a-menu-item>
                <a-menu-item key="card">
                  <appstore-outlined />
                  Card View
                </a-menu-item>
              </a-menu>
            </template>
            <a-button>
              <setting-outlined />
              View Options
            </a-button>
          </a-dropdown>
        </a-space>
      </template>

      <!-- Table View -->
      <div v-if="viewMode === 'table'">
        <TransactionTable 
          :data="filteredTransactions"
          :loading="loading"
          :pagination="pagination"
          @refresh="loadTransactions"
          @change="handleTableChange"
          @view="handleViewDetail"
          :get-status-color="getStatusColor"
        />
      </div>

      <!-- Card View -->
      <div v-else class="card-view">
        <a-row :gutter="[16, 16]">
          <a-col 
            v-for="transaction in paginatedTransactions" 
            :key="transaction.TRANSACTION_REF"
            :xs="24" :sm="12" :lg="8" :xl="6"
          >
            <TransactionCard 
              :transaction="transaction"
              @view="handleViewDetail"
              :get-status-color="getStatusColor"
            />
          </a-col>
        </a-row>

        <!-- Pagination for Card View -->
        <div class="pagination-container">
          <a-pagination
            v-model:current="pagination.current"
            v-model:pageSize="pagination.pageSize"
            :total="filteredTransactions.length"
            show-size-changer
            show-quick-jumper
            :page-size-options="['12', '24', '48', '96']"
          />
        </div>
      </div>
    </a-card>

    <!-- Transaction Detail Modal -->
    <TransactionDetailModal
      :open="showDetailModal"
      :transaction="selectedTransaction"
      agent-reference=""
      transaction-code=""
      @update:open="showDetailModal = $event"
      @close="handleCloseDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { 
  ExportOutlined,
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
  HistoryOutlined,
  SettingOutlined,
  TableOutlined,
  AppstoreOutlined
} from '@ant-design/icons-vue'

import { useBankStore } from '../stores/bank'
import { useTransactionStore } from '../stores/transaction'
import TransactionTable from '../components/transaction/TransactionTable.vue'
import TransactionCard from '../components/transaction/TransactionCard.vue'
import TransactionDetailModal from '../components/transaction/TransactionDetailModal.vue'

const bankStore = useBankStore()
const transactionStore = useTransactionStore()

const loading = ref(false)
const viewMode = ref('table')
const showDetailModal = ref(false)
const selectedTransaction = ref(null)
const selectedRecord = ref(null)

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

// Date presets
const rangePresets = [
  { label: 'Last 7 Days', value: [dayjs().subtract(7, 'day'), dayjs()] },
  { label: 'Last 30 Days', value: [dayjs().subtract(30, 'day'), dayjs()] },
  { label: 'Last 90 Days', value: [dayjs().subtract(90, 'day'), dayjs()] }
]

// Computed
const allTransactions = computed(() => {
  console.log('Store transactions:', transactionStore.transactions)
  return transactionStore.transactions
})


const filteredTransactions = computed(() => {
  let filtered = allTransactions.value || []

  if (filters.value.dateRange.length === 2) {
    const [start, end] = filters.value.dateRange
    filtered = filtered.filter(t => {
      const createDate = dayjs(t.created_at?.$date || t.createdAt)
      return createDate.isAfter(start) && createDate.isBefore(end)
    })
  }

  if (filters.value.status) filtered = filtered.filter(t => t.status === filters.value.status)
  if (filters.value.currency) filtered = filtered.filter(t => t.SENDING_CURRENCY === filters.value.currency)
  if (filters.value.bankCode) filtered = filtered.filter(t => t.BANK_CODE === filters.value.bankCode)
  if (filters.value.minAmount !== undefined) filtered = filtered.filter(t => parseFloat(t.SENDING_AMOUNT) >= filters.value.minAmount)
  if (filters.value.maxAmount !== undefined) filtered = filtered.filter(t => parseFloat(t.SENDING_AMOUNT) <= filters.value.maxAmount)
  if (filters.value.createdBy) filtered = filtered.filter(t => t.CREATE_BY?.includes(filters.value.createdBy))
  if (filters.value.searchText) {
    const search = filters.value.searchText.toLowerCase()
    filtered = filtered.filter(t =>
      (t.TRANSACTION_REF && t.TRANSACTION_REF.toLowerCase().includes(search)) ||
      (t.SENDER_NAME && t.SENDER_NAME.toLowerCase().includes(search)) ||
      (t.ACCOUNT_NAME && t.ACCOUNT_NAME.toLowerCase().includes(search)) ||
      (t.ACCOUNT_NO && t.ACCOUNT_NO.includes(search))
    )
  }

  return filtered.sort((a,b)=>new Date(b.created_at?.$date||b.createdAt)-new Date(a.created_at?.$date||a.createdAt))
})

const paginatedTransactions = computed(() => {
  const start = (pagination.value.current-1)*pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredTransactions.value.slice(start,end)
})

const totalTransactions = computed(()=>allTransactions.value.length)

const stats = computed(()=>{
  const total = allTransactions.value.length
  const executed = allTransactions.value.filter(t=>t.status==='EXECUTED').length
  const pending = allTransactions.value.filter(t=>t.status==='PENDING').length
  const rejected = allTransactions.value.filter(t=>t.status==='REJECTED').length
  const totalAmount = allTransactions.value.reduce((sum,t)=>sum+parseFloat(t.SENDING_AMOUNT||0),0)
  const successRate = total>0 ? (executed/total*100) : 0
  return { total, executed, pending, rejected, totalAmount, successRate }
})

// Status color
const getStatusColor = (status)=>{
  const colors = { PENDING:'orange', EXECUTED:'green', REJECTED:'red', APPROVED:'blue', CANCELLED:'grey' }
  return colors[status] || 'default'
}

// Methods
// async function loadTransactions() {
//   try {
//     loading.value = true
//     const data = await transactionStore.fetchAllTransactions()
//     console.log('Data Transaction', data.value);
    
//     pagination.value.total = filteredTransactions.value.length
//   } catch(err){
//     message.error('Failed to load transactions')
//   } finally{
//     loading.value=false
//   }
// }

async function loadTransactions() {
  try {
    loading.value = true
    
    const result = await transactionStore.fetchAllTransactions()
    
    if (result.success) {
      console.log('Loaded transactions:', result.data)
      console.log('Total count:', result.count)
      
      pagination.value.total = result.count || transactionStore.transactions.length
      
    } else {
      message.error('Failed to load transactions: ' + result.error)
    }
    
  } catch(err) {
    console.error('Unexpected error:', err)
    message.error('Failed to load transactions: ' + (err.message || 'Unknown error'))
  } finally {
    loading.value = false
  }
}

function handleFilter(){
  pagination.value.current=1
  pagination.value.total = filteredTransactions.value.length
}

function handleReset(){
  filters.value={ dateRange:[], status:undefined, currency:undefined, bankCode:undefined, minAmount:undefined, maxAmount:undefined, createdBy:undefined, searchText:'' }
  pagination.value.current=1
  pagination.value.total = filteredTransactions.value.length
}

function handleRefresh(){ loadTransactions() }
function handleExport(){ message.info('Export functionality will be implemented soon') }

function handleStatClick(statType){
  switch(statType){
    case 'executed': filters.value.status='EXECUTED'; break
    case 'pending': filters.value.status='PENDING'; break
    case 'rejected': filters.value.status='REJECTED'; break
    default: filters.value.status=undefined
  }
  handleFilter()
}

function handleViewChange({key}){ viewMode.value=key; pagination.value.current=1; pagination.value.pageSize=viewMode.value==='table'?10:12 }

function handleTableChange(pag){ pagination.value={ ...pagination.value, ...pag } }
function handleViewDetail(transaction){ selectedTransaction.value=transaction; showDetailModal.value=true }
function handleCloseDetail(){ showDetailModal.value=false; selectedTransaction.value=null }

onMounted(()=>{
  loadTransactions()
})
</script>

<style scoped>
.transaction-history-container {
  padding: 24px;
}

.page-header {
  padding: 0;
  margin-bottom: 24px;
}

.filters-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.filters-card :deep(.ant-card-head) {
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.quick-stats {
  margin-bottom: 24px;
}

.stat-card {
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s ease;
  text-align: center;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-total :deep(.ant-statistic-content) {
  color: #1890ff;
}

.stat-executed :deep(.ant-statistic-content) {
  color: #52c41a;
}

.stat-pending :deep(.ant-statistic-content) {
  color: #fa8c16;
}

.stat-rejected :deep(.ant-statistic-content) {
  color: #ff4d4f;
}

.stat-amount :deep(.ant-statistic-content) {
  color: #722ed1;
}

.stat-rate :deep(.ant-statistic-content) {
  color: #13c2c2;
}

.transactions-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-view {
  min-height: 400px;
}

.pagination-container {
  margin-top: 24px;
  text-align: center;
}

:deep(.ant-pagination) {
  margin-top: 24px;
}

@media (max-width: 768px) {
  .transaction-history-container {
    padding: 16px;
  }
  
  .filters-card {
    margin-bottom: 16px;
  }
  
  .quick-stats {
    margin-bottom: 16px;
  }
}
</style>