<template>
  <div class="authorization-container">
    <!-- <a-page-header
      title="Level 2 Authorization"
      sub-title="Final approval for international settlement transfers"
      class="page-header"
    >
      <template #extra>
        <a-space>
          <a-statistic 
            title="Pending Final Approval" 
            :value="pendingTransfers.length" 
            class="pending-count"
          />
          <a-button @click="handleRefresh" :loading="loading">
            <reload-outlined />
            Refresh
          </a-button>
        </a-space>
      </template>
    </a-page-header> -->

    <a-card class="authorization-card">
      <TransferTable 
        :data="pendingTransfers"
        :loading="loading"
        status="authorized_level1"
        :authorization-level="2"
        :show-summary="false"
        :columns="authorizationColumns"
        @refresh="loadTransfers"
        @approve-level2="handleApprove"
        @reject="handleReject"
      />
    </a-card>

    <!-- Authorization Modal -->
    <a-modal
      v-model:open="showAuthModal"
      :title="`${authAction.toUpperCase()} Transfer - Final Approval`"
      @ok="handleAuthConfirm"
      @cancel="handleAuthCancel"
      :confirm-loading="authLoading"
      width="600px"
    >
      <div v-if="selectedTransfer">
        <a-alert
          :message="`Final Authorization - ${authAction.toUpperCase()}`"
          :description="`Transfer ID: ${selectedTransfer.id || selectedTransfer.referenceNo}`"
          :type="authAction === 'approve' ? 'warning' : 'info'"
          show-icon
          style="margin-bottom: 16px;"
        />

        <a-form layout="vertical" v-if="authAction === 'reject'">
          <a-form-item label="Rejection Reason" required>
            <a-textarea
              v-model:value="rejectReason"
              placeholder="Please provide detailed reason for rejection"
              :rows="4"
              :maxlength="500"
              show-count
            />
          </a-form-item>
        </a-form>

        <div v-else class="transfer-details">
          <a-descriptions title="Transfer Details" :column="1" bordered>
            <a-descriptions-item label="Transfer ID">
              <a-tag color="blue">{{ selectedTransfer.id || selectedTransfer.referenceNo }}</a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="Sender Information">
              <div>
                <strong>{{ selectedTransfer.SENDER_NAME }}</strong><br>
                ID: {{ selectedTransfer.SENDER_IDENTITY_NO }}<br>
                Nationality: {{ selectedTransfer.SENDER_NATIONALITY }}
              </div>
            </a-descriptions-item>
            <a-descriptions-item label="Beneficiary Information">
              <div>
                <strong>{{ selectedTransfer.ACCOUNT_NAME }}</strong><br>
                Account: {{ selectedTransfer.ACCOUNT_NO }}<br>
                Bank: {{ getBankName(selectedTransfer.BANK_CODE) }}
              </div>
            </a-descriptions-item>
            <a-descriptions-item label="Amount Details">
              <div>
                Sending: <strong>{{ formatAmount(selectedTransfer.SENDING_AMOUNT) }} {{ selectedTransfer.SENDING_CURRENCY }}</strong><br>
                Payout: <strong>{{ formatAmount(selectedTransfer.PAYOUT_AMOUNT) }} VND</strong><br>
                Exchange Rate: {{ selectedTransfer.FX_RATE }}
              </div>
            </a-descriptions-item>
            <a-descriptions-item label="Level 1 Approval">
              <div v-if="selectedTransfer.authorizedByLevel1">
                By: {{ selectedTransfer.authorizedByLevel1 }}<br>
                At: {{ formatDateTime(selectedTransfer.authorizedAtLevel1) }}
              </div>
              <span v-else>-</span>
            </a-descriptions-item>
          </a-descriptions>

          <a-alert
            message="Final Authorization Notice"
            description="This is the final approval step. Once approved, the transfer will be executed and cannot be reversed."
            type="warning"
            show-icon
            style="margin-top: 16px;"
          />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { ReloadOutlined } from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import { useBankStore } from '../stores/bank'
import TransferTable from '../components/transfer/TransferTable.vue'

const router = useRouter()
const transferStore = useTransferStore()
const bankStore = useBankStore()

const loading = ref(false)
const showAuthModal = ref(false)
const authLoading = ref(false)
const authAction = ref('') // 'approve' or 'reject'
const selectedTransfer = ref(null)
const rejectReason = ref('')

// Level 2 Authorization specific columns
const authorizationColumns = computed(() => [
  {
    title: 'Transfer ID',
    key: 'id',
    dataIndex: 'id',
    width: 140,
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
    width: 180
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 150,
    sorter: (a, b) => a.SENDING_AMOUNT - b.SENDING_AMOUNT
  },
  {
    title: 'L1 Approved By',
    key: 'approvedBy',
    dataIndex: 'authorizedByLevel1',
    width: 140
  },
  {
    title: 'L1 Approved At',
    key: 'approvedAt',
    dataIndex: 'authorizedAtLevel1',
    width: 160
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 200,
    fixed: 'right'
  }
])

// Filter transfers that need Level 2 authorization (already approved by Level 1)
const pendingTransfers = computed(() => {
  return transferStore.transfers.filter(transfer => 
    transfer.status === 'authorized_level1'
  )
})

async function loadTransfers() {
  try {
    loading.value = true
    // ในอนาคตจะเรียก API เพื่อดึงข้อมูล
  } catch (error) {
    console.error('Failed to load transfers:', error)
  } finally {
    loading.value = false
  }
}

function handleRefresh() {
  loadTransfers()
}

// Authorization actions
function handleApprove(transfer) {
  selectedTransfer.value = transfer
  authAction.value = 'approve'
  showAuthModal.value = true
}

function handleReject(transfer) {
  selectedTransfer.value = transfer
  authAction.value = 'reject'
  rejectReason.value = ''
  showAuthModal.value = true
}

async function handleAuthConfirm() {
  if (authAction.value === 'reject' && !rejectReason.value.trim()) {
    message.error('Please provide rejection reason')
    return
  }

  try {
    authLoading.value = true
    
    if (authAction.value === 'approve') {
      await authorizeLevel2(selectedTransfer.value, 'processing')
      message.success('Transfer finalized and sent for processing')
    } else {
      await authorizeLevel2(selectedTransfer.value, 'rejected', rejectReason.value)
      message.success('Transfer rejected successfully')
    }
    
    showAuthModal.value = false
    selectedTransfer.value = null
    rejectReason.value = ''
    
    loadTransfers()
    
  } catch (error) {
    message.error(`Authorization failed: ${error.message}`)
  } finally {
    authLoading.value = false
  }
}

function handleAuthCancel() {
  showAuthModal.value = false
  selectedTransfer.value = null
  rejectReason.value = ''
}

// Mock Level 2 authorization function
async function authorizeLevel2(transfer, status, reason = '') {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = transferStore.transfers.findIndex(t => t.id === transfer.id)
      if (index !== -1) {
        transferStore.transfers[index] = {
          ...transferStore.transfers[index],
          status: status,
          authorizedLevel2: status === 'processing',
          authorizedByLevel2: localStorage.getItem('username') || 'HEAD_DEPT',
          authorizedAtLevel2: new Date().toISOString(),
          ...(reason && { rejectReason: reason })
        }
      }
      resolve()
    }, 1500)
  })
}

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
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadTransfers()
})
</script>