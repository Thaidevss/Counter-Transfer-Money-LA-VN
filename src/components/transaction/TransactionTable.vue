<template>
  <div class="transaction-table-container">
    <a-table
      :columns="columns"
      :data-source="visibleData"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: 1300 }"
      row-key="id"
      class="transaction-table"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <!-- Transfer ID -->
        <template v-if="column.key === 'id'">
          <div class="transfer-id-cell">
            <a-tag color="blue" class="transfer-id">
              {{ record.id || record.referenceNo }}
            </a-tag>
            <small class="reference-no" v-if="record.referenceNo">
              {{ record.referenceNo }}
            </small>
          </div>
        </template>

        <!-- Sender -->
        <template v-else-if="column.key === 'sender'">
          <div class="person-info">
            <strong>{{ record.senderName }}</strong>
            <small>{{ record.senderIdentityNo || '-' }}</small>
          </div>
        </template>

        <!-- Beneficiary -->
        <template v-else-if="column.key === 'beneficiary'">
          <div class="person-info">
            <strong>{{ record.accountName }}</strong>
            <small>{{ record.accountNo || '-' }}</small>
            <small class="bank-name">{{ getBankName(record.bankCode) }}</small>
          </div>
        </template>

        <!-- Amount -->
        <template v-else-if="column.key === 'amount'">
          <div class="amount-info">
            <div class="sending-amount">
              {{ formatAmount(record.sendingAmount) }} {{ record.sendingCurrency }}
            </div>
            <div class="payout-amount" v-if="record.payoutAmount">
              ≈ {{ formatAmount(record.payoutAmount) }} VND
            </div>
            <div class="exchange-rate" v-if="record.fxRate">
              Rate: {{ record.fxRate }}
            </div>
          </div>
        </template>

        <!-- Status -->
        <template v-else-if="column.key === 'status'">
          <a-tag :color="getStatusColor(record.status)" class="status-tag">
            {{ getStatusText(record.status) }}
          </a-tag>
          <div class="status-details" v-if="record.rejectReason">
            <small class="reason">Reason: {{ record.rejectReason }}</small>
          </div>
        </template>

        <!-- Dates -->
        <template v-else-if="column.key === 'dates'">
          <div class="date-info">
            <div class="date-item">
              <strong>Response_Time:</strong> {{ formatDateTime(record.bankResponse?.response_time) }}
            </div>
            <div class="date-item" v-if="record.authorizedAtLevel1">
              <strong>L1 Approved:</strong> {{ formatDateTime(record.authorizedAtLevel1) }}
            </div>
            <div class="date-item" v-if="record.authorizedAtLevel2">
              <strong>L2 Approved:</strong> {{ formatDateTime(record.authorizedAtLevel2) }}
            </div>
            <div class="date-item" v-if="record.executedAt">
              <strong>Executed:</strong> {{ formatDateTime(record.executedAt) }}
            </div>
          </div>
        </template>

        <!-- Authorization -->
        <template v-else-if="column.key === 'authorization'">
          <div class="auth-info">
            <div v-if="record.authorizedByLevel1" class="auth-level">
              <a-tag color="green" size="small">L1</a-tag>
              {{ record.authorizedByLevel1 }}
            </div>
            <div v-if="record.authorizedByLevel2" class="auth-level">
              <a-tag color="blue" size="small">L2</a-tag>
              {{ record.authorizedByLevel2 }}
            </div>
            <div v-if="!record.authorizedByLevel1 && !record.authorizedByLevel2">
              <a-tag color="orange" size="small">Pending Auth</a-tag>
            </div>
          </div>
        </template>

        <!-- Actions -->
        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button 
              size="small" 
              @click="handleView(record)"
              class="action-btn view-btn"
            >
              <EyeOutlined />
              Details
            </a-button>
            
            <a-button 
              v-if="record.status === 'EXECUTED'"
              size="small" 
              @click="handleReprint(record)"
              class="action-btn print-btn"
            >
              <PrinterOutlined />
              Reprint
            </a-button>

            <a-dropdown>
              <template #overlay>
                <a-menu @click="({ key }) => handleMenuClick(key, record)">
                  <a-menu-item key="view" :disabled="!record.receiptNo">
                    <FileTextOutlined />
                    View Receipt
                  </a-menu-item>
                  <a-menu-item key="audit">
                    <AuditOutlined />
                    Audit Trail
                  </a-menu-item>
                  <a-menu-divider />
                  <a-menu-item key="copy">
                    <CopyOutlined />
                    Copy ID
                  </a-menu-item>
                </a-menu>
              </template>
              <a-button size="small">
                <MoreOutlined />
              </a-button>
            </a-dropdown>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup>
import { computed, watchEffect, ref } from 'vue'
import { useBankStore } from '../../stores/bank'
import { message } from 'ant-design-vue'
import {
  EyeOutlined,
  PrinterOutlined,
  MoreOutlined,
  FileTextOutlined,
  AuditOutlined,
  CopyOutlined
} from '@ant-design/icons-vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  pagination: {
    type: Object,
    default: () => ({})
  }
})

watchEffect(() => {
  console.log('TransactionTable received data:', props.data)
})

const emit = defineEmits(['refresh', 'change', 'view', 'reprint'])

const bankStore = useBankStore()
const showDetailModal = ref(false)
const selectedRecord = ref(null)

// 🔥 เพิ่ม computed properties สำหรับ role checking
const currentUserRole = computed(() => {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    console.log('🔍 [TransactionTable] User object:', user)
    
    const role = user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
    console.log('🔍 [TransactionTable] Final role:', role)
    
    return role
  } catch (error) {
    console.error('Error parsing user data:', error)
    return 'maker'
  }
})

const isChecker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  console.log('🔍 [TransactionTable] isChecker check:', role)
  return role === 'checker'
})

const isMaker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  console.log('🔍 [TransactionTable] isMaker check:', role)
  return role === 'maker'
})

// 🔥 เพิ่ม visibleData computed property
const specialDepCode = import.meta.env.VITE_SPECIAL_DEP_CODE

const visibleData = computed(() => {
  const currentUser = JSON.parse(localStorage.getItem('user')) || {}
  const currentUsername = currentUser.EMPNAME || currentUser.USERAD || 'TELLER'
  const currentBranch = currentUser.BRN_CODE
  const currentDepCode = currentUser.DEP_CODE || ''
  
  console.log('🔍 [TransactionTable] Current user:', currentUsername)
  console.log('🔍 [TransactionTable] Current branch:', currentBranch)
  console.log('🔍 [TransactionTable] Current dep_code:', currentDepCode)
  console.log('🔍 [TransactionTable] Current role:', currentUserRole.value)
  
  if (isMaker.value) {
    // Maker เห็นเฉพาะข้อมูลของตัวเองที่สร้างใน branch เดียวกัน
    return props.data.filter(item => {
      const createdBy = item.CREATE_BY || item.createBy || ''
      const match = createdBy.includes(currentUsername) && createdBy.includes(currentBranch)
      console.log(`🔍 [TransactionTable] Maker Checking: "${createdBy}" => match: ${match}`)
      return match
    })
  } else if (isChecker.value) {
    // Checker: กรณีพิเศษ - ถ้า dep_code = lvb010016 ให้เห็นทั้งหมด
    if (currentDepCode === specialDepCode) {
      console.log('🔍 [TransactionTable] Special Checker: Showing all data')
      return props.data
    }
    
    // Checker ปกติ: เห็นข้อมูลทั้งหมด แต่เฉพาะของ branch ตัวเอง
    console.log(`🔍 [TransactionTable] Normal Checker: Filtering by branch ${currentBranch}`)
    return props.data.filter(item => {
      // วิธีที่ 1: เช็คจาก CREATE_BY ที่มี branch code
      const createdBy = item.CREATE_BY || item.createBy || ''
      const hasBranchInCreatedBy = createdBy.includes(currentBranch)
      
      // วิธีที่ 2: เช็คจากฟิลด์ BRN_CODE ในข้อมูล (ถ้ามี)
      const itemBranch = item.BRN_CODE || item.branch_code || ''
      const hasBranchField = itemBranch === currentBranch
      
      // วิธีที่ 3: เช็คจากฟิลด์ที่เกี่ยวข้องกับ branch อื่นๆ
      const makerBranch = item.MAKER_BRN_CODE || item.maker_branch || ''
      const hasMakerBranch = makerBranch === currentBranch
      
      const match = hasBranchInCreatedBy || hasBranchField || hasMakerBranch
      
      console.log(`🔍 [TransactionTable] Checker Checking item:`, {
        id: item.id,
        CREATE_BY: createdBy,
        itemBranch,
        makerBranch,
        match
      })
      
      return match
    })
  }
  
  console.log('🔍 [TransactionTable] No role matched, returning empty array')
  return []
})

const columns = computed(() => [
  {
    title: 'Transfer ID',
    key: 'id',
    dataIndex: 'id',
    width: 160,
    fixed: 'left'
  },
  {
    title: 'Sender',
    key: 'sender',
    dataIndex: 'SENDER_NAME',
    width: 180
  },
  {
    title: 'Beneficiary',
    key: 'beneficiary',
    dataIndex: 'ACCOUNT_NAME',
    width: 200
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 150,
    sorter: (a, b) => a.SENDING_AMOUNT - b.SENDING_AMOUNT
  },
  {
    title: 'Status',
    key: 'status',
    width: 140,
    filters: [
      { text: 'Pending', value: 'PENDING' },
      { text: 'Approved', value: 'APPROVED' },
      { text: 'Executed', value: 'EXECUTED' },
      { text: 'Rejected', value: 'REJECTED' }
    ]
  },
  {
    title: 'Authorization',
    key: 'authorization',
    width: 140
  },
  {
    title: 'Dates & Times',
    key: 'dates',
    width: 200
  },
  {
    title: 'Created By',
    key: 'createBy',
    dataIndex: 'createBy',
    width: 120
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 180,
    fixed: 'right'
  }
])

function getBankName(bankCode) {
  const bank = bankStore.banks.find(b => b.code === bankCode)
  return bank ? bank.name : bankCode
}

function formatAmount(amount) {
  if (!amount) return '0'
  return parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

function formatDateTime(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getStatusColor(status) {
  if (!status) return 'default'
  
  const normalizedStatus = status.toString().toLowerCase()
  
  const colors = {
    'pending': 'orange',
    'success': 'green',
    'failed': 'red',
    'authorized_level1': 'blue',
    'authorized_level2': 'green',
    'approved': 'blue',
    'executed': 'green',
    'rejected': 'red',
    'cancelled': 'gray'
  }
  
  return colors[normalizedStatus] || 'default'
}

function getStatusText(status) {
  if (!status) return 'Unknown'
  
  const normalizedStatus = status.toString().toLowerCase()
  
  const texts = {
    'pending': 'Pending',
    'success': 'Success',
    'failed': 'Failed',
    'approved': 'Approved',
    'executed': 'Executed',
    'rejected': 'Rejected',
    'cancelled': 'Cancelled'
  }
  
  return texts[normalizedStatus] || status
}

function handleTableChange(pag, filters, sorter) {
  emit('change', pag, filters, sorter)
}

function handleView(record) {
  console.log('Viewing record:', record)

  const bankResponse = record.bankResponse || record.bank_response || {}

  const agentReference =
    bankResponse.agent_reference ||
    bankResponse.agentReference ||
    ''

  const transactionCode =
    record.transactionCode ||
    record.TRANSACTION_CODE ||
    ''

  selectedRecord.value = {
    ...record,
    bankResponse,
    agentReference,
    transactionCode
  }

  emit('view', selectedRecord.value)
  showDetailModal.value = true

  console.log('agent_reference:', agentReference)
  console.log('transaction_code:', transactionCode)
}

function handleReprint(record) {
  emit('reprint', record)
}

function handleMenuClick(key, record) {
  switch (key) {
    case 'view':
      message.info(`View receipt: ${record.receiptNo || 'N/A'}`)
      break
    case 'audit':
      message.info(`View audit trail for: ${record.id}`)
      break
    case 'copy':
      navigator.clipboard.writeText(record.id)
      message.success('Transfer ID copied to clipboard')
      break
  }
}
</script>

<style scoped>
.transaction-table-container {
  padding: 0;
}

.transfer-id-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.reference-no {
  color: #8c8c8c;
  font-size: 11px;
  margin-top: 2px;
}

.person-info {
  display: flex;
  flex-direction: column;
}

.person-info small {
  color: #8c8c8c;
  font-size: 11px;
  margin-top: 2px;
}

.bank-name {
  color: #1890ff !important;
  font-style: italic;
}

.amount-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.sending-amount {
  font-weight: 600;
  color: #1890ff;
}

.payout-amount {
  font-size: 11px;
  color: #8c8c8c;
  margin-top: 2px;
}

.exchange-rate {
  font-size: 10px;
  color: #52c41a;
  margin-top: 1px;
}

.status-tag {
  font-weight: 500;
  min-width: 80px;
  text-align: center;
}

.status-details {
  margin-top: 4px;
}

.reason {
  color: #ff4d4f;
  font-size: 10px;
  font-style: italic;
}

.date-info {
  display: flex;
  flex-direction: column;
}

.date-item {
  font-size: 11px;
  line-height: 1.3;
  margin-bottom: 2px;
}

.date-item strong {
  color: #262626;
}

.auth-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.auth-level {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.action-btn {
  font-size: 12px;
  height: 24px;
  padding: 0 8px;
}

:deep(.ant-table-thead > tr > th) {
  background: #fafafa;
  font-weight: 600;
  color: #262626;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background: #f0f8ff !important;
}
</style>