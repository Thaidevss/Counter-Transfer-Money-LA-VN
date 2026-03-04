<template>
  <div class="batch-pending-container">
    <!-- Batch Table สำหรับ pending status -->
    <a-card class="pending-card">
      <BatchTable 
        ref="batchTableRef"
        :batches="pendingBatches"
        :loading="loading"
        status="pending"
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
            <div class="history-stats" v-if="item.stats">
              <a-tag color="green" size="small">
                Success: {{ item.stats.successCount || 0 }}
              </a-tag>
              <a-tag color="red" size="small">
                Failed: {{ item.stats.failedCount || 0 }}
              </a-tag>
              <a-tag color="blue" size="small">
                Total: {{ item.stats.total || 0 }}
              </a-tag>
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

// Refs
const batchTableRef = ref(null)
const loading = ref(false)
const actionHistory = ref([])

// Computed
const currentUser = computed(() => authStore.user || {})

const pendingBatches = computed(() => {
  return batchStore.pendingBatches || []
})

// Methods
async function loadBatches() {
  try {
    loading.value = true
    console.log('🔄 Loading pending batches...')
    
    // เรียก store
    await batchStore.fetchBatchesByStatus('pending')
    
    console.log('📊 Store batches:', batchStore.batches)
    console.log('📊 Pending batches computed:', batchStore.pendingBatches)
    console.log('📊 Pending batches length:', batchStore.pendingBatches.length)
    
  } catch (error) {
    console.error('❌ Load batches error:', error)
    message.error('Failed to load batches')
  } finally {
    loading.value = false
  }
}

/**
 * Handle batch authorization with progress tracking
 */
async function handleAuthorizeBatch(authData) {
  try {
    console.log('🚀 Starting batch authorization:', authData)
    
    // Prepare user data
    const userData = {
      userId: authData.userId || currentUser.value.USERAD || currentUser.value.username || 'system',
      userName: authData.userName || currentUser.value.EMPNAME || currentUser.value.displayName || 'System User',
      authorizedAt: authData.authorizedAt || new Date().toISOString()
    }
    
    console.log('👤 User data:', userData)
    
    // ตั้งค่า options สำหรับ polling
    const pollOptions = {
      interval: 2000, // Poll ทุก 2 วินาที
      maxAttempts: 300, // สูงสุด 10 นาที
      
      onProgress: (progress, attempts) => {
        console.log(`📊 Progress update (attempt ${attempts}):`, progress)
        
        // อัพเดท progress ผ่าน child component ref
        if (batchTableRef.value && batchTableRef.value.updateBatchProgress) {
          batchTableRef.value.updateBatchProgress({
            batchId: authData.batchId,
            status: progress.status || 'processing',
            progress: progress.progress || 0,
            processed: progress.processed || 0,
            total: progress.total || 0,
            successCount: progress.successCount || 0,
            failedCount: progress.failedCount || 0,
            message: progress.message || 'Processing...'
          })
        }
      },
      
      onComplete: (batchDetails, progress) => {
        console.log('✅ Batch processing completed:', batchDetails)
        
        const finalBatch = batchDetails.data || batchDetails
        
        // อัพเดท complete status ใน child component
        if (batchTableRef.value && batchTableRef.value.completeBatchProcessing) {
          batchTableRef.value.completeBatchProcessing(finalBatch)
        }
        
        // Add to action history
        addToHistory(
          authData.batchId, 
          finalBatch.status === 'completed' ? 'approved' : 'processed',
          authData.reason || '',
          {
            successCount: progress.successCount || 0,
            failedCount: progress.failedCount || 0,
            errorCount: progress.errorCount || 0,
            total: progress.total || 0
          }
        )
        
        // Refresh batches to update the list
        loadBatches()
        
        // แสดง success message
        if (finalBatch.status === 'completed') {
          message.success(`Batch ${authData.batchId} processed successfully`)
        } else if (finalBatch.status === 'partially_completed') {
          message.warning(
            `Batch ${authData.batchId} completed with ${progress.successCount} success, ${progress.failedCount} failed`
          )
        }
      },
      
      onError: (error) => {
        console.error('❌ Authorization error:', error)
        
        // อัพเดท error ใน child component
        if (batchTableRef.value && batchTableRef.value.handleBatchProcessingError) {
          batchTableRef.value.handleBatchProcessingError(error)
        }
        
        // Add error to history
        addToHistory(
          authData.batchId,
          'error',
          error.message || 'Authorization failed'
        )
        
        message.error(`Authorization failed: ${error.message}`)
      }
    }
    
    // Call store's authorizeBatch with polling options
    const result = await batchStore.authorizeBatch(
      authData.batchId,
      userData,
      pollOptions
    )
    
    console.log('✅ Authorization initiated:', result)
    
  } catch (error) {
    console.error('❌ Authorization failed:', error)
    
    // อัพเดท error ใน child component
    if (batchTableRef.value && batchTableRef.value.handleBatchProcessingError) {
      batchTableRef.value.handleBatchProcessingError(error)
    }
    
    message.error(error.message || 'Authorization failed. Please try again.')
    
    // Add error to history
    addToHistory(
      authData.batchId,
      'error',
      error.message || 'Authorization failed'
    )
  }
}

/**
 * Handle batch rejection
 */
// ถ้า store รับแบบนี้: rejectBatch(batchId, rejectBy, reason, options)
async function handleRejectBatch(rejectData) {
  try {
    console.log('🚫 Rejecting batch:', rejectData)
    
    loading.value = true
    
    await batchStore.rejectBatch(
      rejectData.batchId, 
      rejectData.userName || rejectData.userId || currentUser.value.EMPNAME || 'system',
      rejectData.reason || 'Batch rejected',  // reason เป็น parameter ที่ 3
      {  // options เป็น parameter ที่ 4
        onSuccess: (response) => {
          console.log('✅ Reject success:', response)
          addToHistory(
            rejectData.batchId,
            'rejected',
            rejectData.reason || 'Batch rejected',
            {
              successCount: 1,
              failedCount: 0,
              total: 1
            }
          )
        },
        onError: (error) => {
          console.error('❌ Reject error:', error)
          addToHistory(
            rejectData.batchId,
            'error',
            error.message || 'Rejection failed'
          )
        }
      }
    )
    
    await loadBatches()
    message.success(`Batch ${rejectData.batchId} rejected successfully`)
    
  } catch (error) {
    console.error('❌ Rejection failed:', error)
    message.error(error.message || 'Rejection failed. Please try again.')
  } finally {
    loading.value = false
  }
}

// แก้ไข handleDeleteBatch
async function handleDeleteBatch(deleteData) {
  try {
    console.log('🗑️ Deleting batch:', deleteData)
    
    loading.value = true
    
    // เรียกใช้ store โดยตรง
    await batchStore.deleteBatch(
      deleteData.batchId,
      deleteData.userName || deleteData.userId || currentUser.value.EMPNAME || 'system',
      {
        onSuccess: (response, deletedBatch) => {
          console.log('✅ Delete success:', response)
          addToHistory(
            deleteData.batchId,
            'deleted',
            'Batch deleted',
            {
              totalRows: deletedBatch?.totalRows || 0,
              totalAmount: deletedBatch?.totalAmount || 0
            }
          )
        },
        onError: (error) => {
          console.error('❌ Delete error:', error)
          addToHistory(
            deleteData.batchId,
            'error',
            error.message || 'Deletion failed'
          )
        }
      }
    )
    
    // Refresh batches after delete
    await loadBatches()
    
    message.success(`Batch ${deleteData.batchId} deleted successfully`)
    
  } catch (error) {
    console.error('❌ Delete failed:', error)
    message.error(error.message || 'Delete failed. Please try again.')
    
    showErrorModal(
      'Delete Failed',
      `Failed to delete batch: ${deleteData.batchId}`,
      error,
      deleteData.batchId
    )
  } finally {
    loading.value = false
  }
}

/**
 * Handle view batch details
 */
function handleViewBatchDetails(batch) {
  console.log('👁️ View batch details:', batch)
  
  // Set selected batch in store
  if (batchStore.selectBatch) {
    batchStore.selectBatch(batch)
  }
  
  // You can add additional logic here like:
  // - Open a detailed modal
  // - Navigate to detail page
  // - Fetch additional batch data
}

/**
 * Add action to history
 */
function addToHistory(batchId, action, reason = '', stats = null) {
  const historyItem = {
    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    batchId: batchId,
    action: action,
    userName: currentUser.value.EMPNAME || currentUser.value.displayName || 'System',
    timestamp: new Date().toISOString(),
    reason: reason,
    stats: stats
  }
  
  console.log('📝 Adding to history:', historyItem)
  
  actionHistory.value.unshift(historyItem)
  
  // Keep only last 20 items
  if (actionHistory.value.length > 20) {
    actionHistory.value = actionHistory.value.slice(0, 20)
  }
  
  // Save to localStorage for persistence (optional)
  try {
    const savedHistory = localStorage.getItem('batch_action_history')
    const history = savedHistory ? JSON.parse(savedHistory) : []
    history.unshift(historyItem)
    
    // Keep only last 50 items in localStorage
    const trimmedHistory = history.slice(0, 50)
    localStorage.setItem('batch_action_history', JSON.stringify(trimmedHistory))
  } catch (error) {
    console.error('❌ Failed to save history to localStorage:', error)
  }
}

/**
 * Load history from localStorage
 */
function loadHistory() {
  try {
    const savedHistory = localStorage.getItem('batch_action_history')
    if (savedHistory) {
      const history = JSON.parse(savedHistory)
      // Show only last 20 items
      actionHistory.value = history.slice(0, 20)
    }
  } catch (error) {
    console.error('❌ Failed to load history from localStorage:', error)
  }
}

/**
 * Get icon component for history action
 */
function getHistoryIcon(action) {
  const icons = {
    'approved': CheckCircleOutlined,
    'processed': CheckCircleOutlined,
    'rejected': CloseCircleOutlined,
    'deleted': DeleteOutlined,
    'pending': ClockCircleOutlined,
    'error': CloseCircleOutlined
  }
  return icons[action] || ClockCircleOutlined
}

/**
 * Get color for history icon
 */
function getHistoryColor(action) {
  const colors = {
    'approved': '#52c41a',
    'processed': '#1890ff',
    'rejected': '#ff4d4f',
    'deleted': '#8c8c8c',
    'pending': '#faad14',
    'error': '#ff4d4f'
  }
  return colors[action] || '#d9d9d9'
}

/**
 * Get tag color for history action
 */
function getHistoryTagColor(action) {
  const colors = {
    'approved': 'green',
    'processed': 'blue',
    'rejected': 'red',
    'deleted': 'default',
    'pending': 'orange',
    'error': 'red'
  }
  return colors[action] || 'default'
}

/**
 * Format date time for display
 */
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

// Lifecycle
onMounted(async () => {
  console.log('🎬 Pending view mounted')
  
  // Load history from localStorage
  loadHistory()
  
  // Load batches
  await loadBatches()
  
  console.log('📊 Pending batches:', pendingBatches.value)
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

:deep(.pending-card .ant-card-body) {
  padding: 0;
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
  font-family: 'Monaco', 'Menlo', monospace;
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
  margin-bottom: 6px;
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

.history-stats {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 6px;
}

.history-stats :deep(.ant-tag) {
  margin: 0;
  font-size: 10px;
  padding: 0 6px;
  line-height: 18px;
}

/* Timeline Styling */
:deep(.ant-timeline-item-tail) {
  border-left-color: #e8ecf7;
  border-left-width: 2px;
}

:deep(.ant-timeline-item-head) {
  width: 20px;
  height: 20px;
  border-width: 2px;
  background: white;
}

:deep(.ant-timeline-item-head-custom) {
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.ant-timeline-item-content) {
  margin-left: 30px;
  font-size: 13px;
}

/* Empty State */
:deep(.ant-timeline) {
  padding-top: 12px;
}

:deep(.ant-empty) {
  padding: 40px 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .batch-pending-container {
    padding: 12px;
  }

  .pending-card,
  .history-card {
    margin-bottom: 16px;
  }

  .history-details {
    flex-wrap: wrap;
    gap: 8px;
  }

  .history-stats {
    gap: 4px;
  }
}

@media (max-width: 480px) {
  .batch-pending-container {
    padding: 8px;
  }

  .history-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .history-details {
    flex-direction: column;
    gap: 4px;
  }

  .batch-id {
    font-size: 11px;
  }
}

/* Animation */
.history-item {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Hover Effect */
.history-item:hover {
  background: #f8fafc;
  border-radius: 6px;
  padding: 8px;
  margin: 0 -8px;
  transition: all 0.2s ease;
}

.history-item:hover .batch-id {
  background: #0A146E;
  color: white;
  transition: all 0.2s ease;
}
</style>