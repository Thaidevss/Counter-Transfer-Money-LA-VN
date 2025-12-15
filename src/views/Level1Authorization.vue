<template>
  <div class="authorization-container">
    <!-- <a-page-header
    title="Level 1 Authorization"
    sub-title="Approve or reject transfer requests as Supervisor"
    class="page-header"
  >
    <template #extra>
      <a-space :size="20" align="center" class="header-actions">
        <div class="stat-card">
          <div class="stat-icon">
            <span v-if="pendingTransfers.length > 0" class="icon-warning">⚠️</span>
            <span v-else class="icon-success">✅</span>
          </div>
          <div class="stat-content">
            <div class="stat-label">Pending Approval</div>
            <div class="stat-value" :class="pendingTransfers.length > 0 ? 'has-pending' : 'no-pending'">
              {{ pendingTransfers.length }}
            </div>
          </div>
        </div>

        <a-divider type="vertical" class="header-divider" />

        <a-button 
          type="primary" 
          size="large"
          @click="handleRefresh" 
          :loading="loading"
          class="refresh-button"
        >
          <template #icon>
            <reload-outlined :spin="loading" />
          </template>
          Refresh
        </a-button>
      </a-space>
    </template>
  </a-page-header> -->

    <a-card class="authorization-card">
      <TransferTable 
        :data="pendingTransfers"
        :loading="loading"
        status="pending"
        :authorization-level="1"
        :show-summary="false"
        :columns="authorizationColumns"
        @refresh="loadTransfers"
        @approve-level1="handleApprove"
        @reject="handleReject"
      />
    </a-card>

    <!-- Authorization Modal -->
    <a-modal
      v-model:open="showAuthModal"
      :title="`${authAction.toUpperCase()} Transfer`"
      @ok="handleAuthConfirm"
      @cancel="handleAuthCancel"
      :confirm-loading="authLoading"
    >
      <div v-if="selectedTransfer">
        <a-alert
          :message="`You are about to ${authAction} this transfer`"
          :description="`Transfer ID: ${selectedTransfer.id || selectedTransfer.referenceNo}`"
          type="info"
          show-icon
          style="margin-bottom: 16px;"
        />

        <a-form layout="vertical" v-if="authAction === 'reject'">
          <a-form-item label="Rejection Reason" required>
            <a-textarea
              v-model:value="rejectReason"
              placeholder="Please provide reason for rejection"
              :rows="4"
              :maxlength="500"
              show-count
            />
          </a-form-item>
        </a-form>

        <div v-else class="transfer-summary">
          <a-descriptions :column="1" size="small" bordered>
            <a-descriptions-item label="Sender">
              {{ selectedTransfer.SENDER_NAME }}
            </a-descriptions-item>
            <a-descriptions-item label="Beneficiary">
              {{ selectedTransfer.ACCOUNT_NAME }} ({{ selectedTransfer.ACCOUNT_NO }})
            </a-descriptions-item>
            <a-descriptions-item label="Amount">
              {{ formatAmount(selectedTransfer.SENDING_AMOUNT) }} {{ selectedTransfer.SENDING_CURRENCY }}
              ≈ {{ formatAmount(selectedTransfer.PAYOUT_AMOUNT) }}
            </a-descriptions-item>
          </a-descriptions>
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
import TransferTable from '../components/transfer/TransferTable.vue'

const router = useRouter()
const transferStore = useTransferStore()

const loading = ref(false)
const showAuthModal = ref(false)
const authLoading = ref(false)
const authAction = ref('') // 'approve' or 'reject'
const selectedTransfer = ref(null)
const rejectReason = ref('')
const Dep_Code = 'LVB010016'

// Authorization specific columns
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
    title: 'Created By',
    key: 'createdBy',
    dataIndex: 'CREATE_BY',
    width: 120
  },
  {
    title: 'Created Date',
    key: 'date',
    dataIndex: 'createdAt',
    width: 150,
    sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 200,
    fixed: 'right'
  }
])

// Filter transfers that need Level 1 authorization
const pendingTransfers = computed(() => {
  return transferStore.transfers.filter(transfer => transfer.status === 'pending'
  )
})

async function loadTransfers() {
  try {
    loading.value = true
    await transferStore.fetchTransfers()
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
      await authorizeLevel1(selectedTransfer.value, 'authorized_level1')
      message.success('Transfer approved successfully')
    } else {
      await authorizeLevel1(selectedTransfer.value, 'rejected', rejectReason.value)
      message.success('Transfer rejected successfully')
    }
    
    showAuthModal.value = false
    selectedTransfer.value = null
    rejectReason.value = ''
    
    // Refresh the list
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

// Mock authorization function
async function authorizeLevel1(transfer, status, reason = '') {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Update transfer status in store
      const index = transferStore.transfers.findIndex(t => t.id === transfer.id)
      if (index !== -1) {
        transferStore.transfers[index] = {
          ...transferStore.transfers[index],
          status: status,
          authorizedLevel1: status === 'authorized_level1',
          authorizedByLevel1: localStorage.getItem('username') || 'Authorized Level1',
          authorizedAtLevel1: new Date().toISOString(),
          ...(reason && { rejectReason: reason })
        }
      }
      resolve()
    }, 1000)
  })
}

function formatAmount(amount) {
  if (!amount) return '0'
  return parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

onMounted(() => {
  loadTransfers()
})
</script>

<style scoped>
/* Page Header Styling */
.page-header {
  background: linear-gradient(135deg, #021050 0%, hsl(239, 68%, 36%) 100%);
  border-radius: 12px;
  padding: 12px 30px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.25);
  border: none;
}

.page-header :deep(.ant-page-header-heading-title) {
  color: #ffffff;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.page-header :deep(.ant-page-header-heading-sub-title) {
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  font-weight: 400;
  margin-top: 4px;
}

/* Header Actions Container */
.header-actions {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Statistics Card */
.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 16px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 20px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-warning {
  animation: pulse 2s ease-in-out infinite;
}

.icon-success {
  filter: drop-shadow(0 2px 4px rgba(82, 196, 26, 0.3));
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 12px;
  font-weight: 500;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  transition: all 0.3s ease;
}

.stat-value.has-pending {
  color: #ff4d4f;
  text-shadow: 0 2px 4px rgba(255, 77, 79, 0.2);
}

.stat-value.no-pending {
  color: #52c41a;
  text-shadow: 0 2px 4px rgba(82, 196, 26, 0.2);
}

/* Divider */
.header-divider {
  height: 40px;
  border-left-color: rgba(255, 255, 255, 0.3);
  margin: 0;
}

/* Refresh Button */
.refresh-button {
  height: 42px;
  padding: 0 24px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  background: #ffffff;
  color: #021258;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.refresh-button:hover {
  background: #f0f2ff;
  color: #020e57;
  border-color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.refresh-button:active {
  transform: translateY(0);
}

.refresh-button :deep(.anticon) {
  font-size: 16px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .page-header {
    padding: 20px;
  }

  .page-header :deep(.ant-page-header-heading-title) {
    font-size: 22px;
  }

  .page-header :deep(.ant-page-header-heading-sub-title) {
    font-size: 13px;
  }

  .header-actions {
    flex-wrap: wrap;
    padding: 10px 12px;
  }

  .stat-card {
    padding: 6px 12px;
  }

  .stat-icon {
    font-size: 24px;
  }

  .stat-value {
    font-size: 20px;
  }

  .refresh-button {
    height: 38px;
    padding: 0 16px;
    font-size: 14px;
  }
}
</style>