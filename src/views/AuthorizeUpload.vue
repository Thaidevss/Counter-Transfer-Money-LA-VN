//Authorized Upload Page
<template>
  <div class="batch-pending-container">
    <!-- Batch Table สำหรับ pending status -->
    <a-card class="pending-card">
      <BatchTable 
        :batches="authorizeBatches"
        :loading="loading"
        status="completed"
        :show-authorization-level="false"
        @refresh="loadBatches"
        @authorize="handleAuthorizeBatch"
        @reject="handleRejectBatch"
        @delete="handleDeleteBatch"
        @view-details="handleViewBatchDetails"
      />
    </a-card>

    <!-- Batch Action History -->
    <a-card class="history-card" v-if="actionHistory.length > 0">
      <template #title>
        <h3 class="history-title">
          <history-outlined />
          Action History
        </h3>
      </template>
      
      <a-timeline>
        <a-timeline-item v-for="item in actionHistory" :key="item.id">
          <template #dot>
            <component :is="getHistoryIcon(item.action)" :style="{ color: getHistoryColor(item.action) }" />
          </template>
          <div class="history-item">
            <div class="history-header">
              <span class="batch-id">{{ item.batchId }}</span>
              <a-tag :color="getHistoryTagColor(item.action)" class="action-tag">
                {{ item.action }}
              </a-tag>
            </div>
            <div class="history-details">
              <span class="user">{{ item.userName }}</span>
              <span class="time">{{ formatDateTime(item.timestamp) }}</span>
              <span v-if="item.reason" class="reason">Reason: {{ item.reason }}</span>
            </div>
          </div>
        </a-timeline-item>
      </a-timeline>
    </a-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { 
  HistoryOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import BatchTable from '../components/transfer/UploadContactTable.vue'
import { useBatchStore } from '../stores/uploadContact'
import { useAuthStore } from '../stores/auth'

const batchStore = useBatchStore()
const authStore = useAuthStore()

// State
const loading = ref(false)
const actionHistory = ref([])

// Computed
const currentUser = computed(() => authStore.user || {})

const authorizeBatches = computed(() => {
  return batchStore.batches.filter(b => ['completed', 'failed'].includes(b.status));
})


// Methods
async function loadBatches() {
  try {
    loading.value = true;
    console.log('🔄 Loading pending batches...');
    
    // เรียก store
    // await batchStore.fetchBatchesByStatus('completed');
    await batchStore.fetchBatchesByStatus(['completed', 'failed']);

    
    console.log('📊 Store batches:', batchStore.batches);
    console.log('📊 Pending batches computed:', batchStore.completedBatches);
    console.log('📊 Pending batches length:', batchStore.completedBatches.length);
    
  } catch (error) {
    console.error('❌ Load batches error:', error);
    message.error('Failed to load batches');
  } finally {
    loading.value = false;
  }
}

async function handleAuthorizeBatch(authData) {
  try {
    // เรียก API สำหรับ approve batch
    await batchStore.approveBatch(authData.batchId, {
      ...authData,
      userId: currentUser.value.USERAD || currentUser.value.username,
      userName: currentUser.value.EMPNAME || currentUser.value.displayName
    })
    
    // Add to history
    addToHistory(authData.batchId, 'approved', authData.reason)
    
    // Refresh batches
    await loadBatches()
    
    message.success(`Batch ${authData.batchId} approved successfully`)
    
  } catch (error) {
    console.error('Approval failed:', error)
    message.error('Approval failed. Please try again.')
  }
}

async function handleRejectBatch(rejectData) {
  try {
    const payload = {
      batchId: rejectData.batchId,
      user: {
        userId: currentUser.value.USERAD || currentUser.value.username,
        userName: currentUser.value.EMPNAME || currentUser.value.displayName,
        ...(rejectData.reason && { reason: rejectData.reason })
      }
    }
    
    // Call API to reject batch
    const response = await batchStore.rejectBatch(payload.batchId, payload)
    
    if (response.success) {
      message.success(`Batch ${payload.batchId} rejected successfully`)
      
      // Add to history
      addToHistory(payload.batchId, 'rejected', payload.user.reason)
      
      // Refresh batches
      await loadBatches()
    } else {
      message.error(response.message || 'Rejection failed')
    }
    
  } catch (error) {
    console.error('Rejection failed:', error)
    message.error(error.message || 'Rejection failed. Please try again.')
  }
}

async function handleDeleteBatch(deleteData) {
  try {
    const payload = {
      batchId: deleteData.batchId,
      user: {
        userId: currentUser.value.USERAD || currentUser.value.username,
        userName: currentUser.value.EMPNAME || currentUser.value.displayName,
        ...(deleteData.reason && { reason: deleteData.reason })
      }
    }
    
    // Call API to delete batch
    const response = await batchStore.deleteBatch(payload.batchId, payload)
    
    if (response.success) {
      message.success(`Batch ${payload.batchId} deleted successfully`)
      
      // Add to history
      addToHistory(payload.batchId, 'deleted', payload.user.reason)
      
      // Refresh batches
      await loadBatches()
    } else {
      message.error(response.message || 'Delete failed')
    }
    
  } catch (error) {
    console.error('Delete failed:', error)
    message.error(error.message || 'Delete failed. Please try again.')
  }
}

function handleViewBatchDetails(batch) {
  // This would typically open a detailed view modal
  console.log('View batch details:', batch)
  // คุณอาจจะต้องการเปิด modal หรือหน้าใหม่สำหรับดูรายละเอียด
}

function addToHistory(batchId, action, reason = '') {
  actionHistory.value.unshift({
    id: Date.now().toString(),
    batchId: batchId,
    action: action,
    userName: currentUser.value.EMPNAME || currentUser.value.displayName || 'System',
    timestamp: new Date().toISOString(),
    reason: reason
  })
}

function getHistoryIcon(action) {
  const icons = {
    'approved': CheckCircleOutlined,
    'rejected': CloseCircleOutlined,
    'deleted': DeleteOutlined,
    'pending': ClockCircleOutlined
  }
  return icons[action] || ClockCircleOutlined
}

function getHistoryColor(action) {
  const colors = {
    'approved': '#52c41a',
    'rejected': '#ff4d4f',
    'deleted': '#8c8c8c',
    'pending': '#faad14'
  }
  return colors[action] || '#d9d9d9'
}

function getHistoryTagColor(action) {
  const colors = {
    'approved': 'green',
    'rejected': 'red',
    'deleted': 'default',
    'pending': 'orange'
  }
  return colors[action] || 'default'
}

function formatDateTime(dateTimeString) {
  if (!dateTimeString) return 'N/A'
  
  try {
    const date = new Date(dateTimeString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateTimeString
  }
}

onMounted(async () => {
  await loadBatches()
  console.log('authorize batches:', authorizeBatches.value)
})

</script>

<style scoped>
.batch-pending-container {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* Pending Card */
.pending-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
  border: 1px solid #e8ecf7;
}

/* History Card */
.history-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8ecf7;
}

.history-title {
  font-size: 16px;
  font-weight: 600;
  color: #0A146E;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.history-title :deep(.anticon) {
  font-size: 16px;
}

/* History Item */
.history-item {
  padding: 8px 0;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.batch-id {
  font-size: 12px;
  font-weight: 600;
  color: #0A146E;
  background: #f0f5ff;
  padding: 2px 8px;
  border-radius: 4px;
}

.action-tag {
  font-size: 10px;
  padding: 0 6px;
  height: 20px;
  line-height: 18px;
  font-weight: 600;
  text-transform: uppercase;
}

.history-details {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #6b7280;
}

.history-details .user {
  font-weight: 600;
  color: #4b5563;
}

.history-details .time {
  color: #059669;
}

.history-details .reason {
  color: #dc2626;
  font-style: italic;
}

/* Timeline Styling */
:deep(.ant-timeline-item-tail) {
  border-left-color: #e8ecf7;
}

:deep(.ant-timeline-item-head) {
  width: 20px;
  height: 20px;
  border-width: 2px;
}

:deep(.ant-timeline-item-content) {
  margin-left: 30px;
  font-size: 13px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .batch-pending-container {
    padding: 12px;
  }

  .history-details {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .history-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>