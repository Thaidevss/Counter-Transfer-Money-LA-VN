<template>
  <div class="batch-authorization-container">
    <!-- Batch Table -->
    <a-card class="authorization-card">
      <BatchTable 
        :batches="filteredBatches"
        :loading="loading"
        :status="authorizationLevel === 'level1' ? 'pending' : 'authorized_level1'"
        :show-authorization-level="authorizationLevel === 'level2'"
        @refresh="loadBatches"
        @authorize="handleAuthorizeBatch"
        @reject="handleRejectBatch"
        @view-details="handleViewBatchDetails"
      />
    </a-card>

    <!-- Batch Authorization History -->
    <a-card class="history-card" v-if="authorizationHistory.length > 0">
      <template #title>
        <h3 class="history-title">
          <history-outlined />
          Authorization History
        </h3>
      </template>
      
      <a-timeline>
        <a-timeline-item v-for="item in authorizationHistory" :key="item.id">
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
import { ref, computed, onMounted, watch } from 'vue'
import { message } from 'ant-design-vue'
import { 
  ReloadOutlined, 
  HistoryOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined 
} from '@ant-design/icons-vue'
import BatchTable from '../components/transfer/UploadContactTable.vue'
import { useBatchStore } from '../stores/uploadContact'
import { useAuthStore } from '../stores/auth'

const batchStore = useBatchStore()
const authStore = useAuthStore()

// State
const loading = ref(false)
const authorizationLevel = ref('level1')
const authorizationHistory = ref([])

// Computed
const pendingBatches = computed(() => {
  if (authorizationLevel.value === 'level1') {
    return batchStore.pendingBatches
  } else {
    return batchStore.authorizedLevel1Batches
  }
})

const filteredBatches = computed(() => {
  return pendingBatches.value
})

// Methods
async function loadBatches() {
  try {
    loading.value = true
    
    // Load all batches จาก store ใหม่
    await batchStore.fetchAllBatches()
    
    // Load authorization history
    // await loadAuthorizationHistory()
    
  } catch (error) {
    console.error('Failed to load batches:', error)
    message.error('Failed to load batches')
  } finally {
    loading.value = false
  }
}

async function handleAuthorizeBatch(authData) {
  try {
    // ใช้ store ใหม่สำหรับ authorization
    if (authorizationLevel.value === 'level1') {
      await batchStore.authorizeLevel1(authData.batchId, authData)
    } else {
      await batchStore.authorizeLevel2(authData.batchId, authData)
    }
    
    // Refresh batches
    await loadBatches()
    
  } catch (error) {
    console.error('Authorization failed:', error)
    
    // Show error modal if needed
    if (error.apiResponse) {
      // Handle API error response
      showErrorModal('Authorization Failed', error.message, error.apiResponse, authData.batchId)
    }
  }
}

async function handleRejectBatch(rejectData) {
  try {
    // Add current user info if not provided
    if (!rejectData.userId) {
      rejectData.userId = currentUser.value.USERAD || currentUser.value.username
      rejectData.userName = currentUser.value.EMPNAME || currentUser.value.displayName
    }
    
    // Call API to reject batch
    const response = await batchStore.rejectBatch(rejectData.batchId, rejectData)
    
    if (response.success) {
      message.success(`Batch ${rejectData.batchId} rejected successfully`)
      
      // Add to history
      authorizationHistory.value.unshift({
        id: Date.now().toString(),
        batchId: rejectData.batchId,
        action: 'rejected',
        userName: rejectData.userName,
        timestamp: new Date().toISOString(),
        level: authorizationLevel.value,
        reason: rejectData.reason
      })
      
      // Refresh batches
      loadBatches()
    } else {
      message.error(response.message || 'Rejection failed')
    }
    
  } catch (error) {
    console.error('Rejection failed:', error)
    message.error('Rejection failed. Please try again.')
  }
}

function handleViewBatchDetails(batch) {
  // This would typically open a detailed view modal
  console.log('View batch details:', batch)
}

function handleRefresh() {
  loadBatches()
}

function getHistoryIcon(action) {
  const icons = {
    'authorized': CheckCircleOutlined,
    'rejected': CloseCircleOutlined,
    'pending': ClockCircleOutlined
  }
  return icons[action] || ClockCircleOutlined
}

function getHistoryColor(action) {
  const colors = {
    'authorized': '#52c41a',
    'rejected': '#ff4d4f',
    'pending': '#faad14'
  }
  return colors[action] || '#d9d9d9'
}

function getHistoryTagColor(action) {
  const colors = {
    'authorized': 'green',
    'rejected': 'red',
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

// Watch authorization level changes
watch(authorizationLevel, () => {
  loadBatches()
})

onMounted(() => {
  loadBatches()
})
</script>

<style scoped>
.batch-authorization-container {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}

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

/* Level Selector */
.level-selector {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 2px;
}

.level-selector :deep(.ant-radio-button-wrapper) {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  font-size: 14px;
  height: 36px;
  line-height: 34px;
  padding: 0 20px;
}

.level-selector :deep(.ant-radio-button-wrapper-checked) {
  background: white;
  color: #021050;
  border-radius: 6px;
}

.level-selector :deep(.ant-radio-button-wrapper:not(:first-child)::before) {
  display: none;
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

/* Authorization Card */
.authorization-card {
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
  .batch-authorization-container {
    padding: 12px;
  }

  .page-header {
    padding: 20px;
  }

  .page-header :deep(.ant-page-header-heading-title) {
    font-size: 18px;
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
    font-size: 18px;
  }

  .stat-value {
    font-size: 20px;
  }

  .level-selector :deep(.ant-radio-button-wrapper) {
    font-size: 12px;
    padding: 0 12px;
    height: 32px;
    line-height: 30px;
  }

  .refresh-button {
    height: 38px;
    padding: 0 16px;
    font-size: 14px;
  }

  .history-details {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .page-header :deep(.ant-page-header-heading-extra) {
    width: 100%;
    margin-top: 12px;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .level-selector {
    order: 1;
    width: 100%;
    margin: 8px 0;
  }

  .history-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>