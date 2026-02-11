<template>
  <a-modal
    :open="visible"
    :title="title"
    :width="680"
    :footer="null"
    :maskClosable="false"
    :closable="showCloseButton"
    class="banking-progress-modal"
    centered
    @cancel="handleCancel"
  >
    <!-- Progress Header -->
    <div class="progress-header">
      <div class="batch-info">
        <div class="batch-id">
          <span class="label">Batch ID:</span>
          <span class="value">{{ batchId }}</span>
        </div>
        <div class="batch-status">
          <span class="label">Status:</span>
          <a-tag :color="getStatusColor(status)" class="status-tag">
            {{ getStatusText(status) }}
          </a-tag>
        </div>
      </div>
      <div class="elapsed-time">
        <clock-circle-outlined />
        <span class="time-text">{{ elapsedTime }}</span>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="progress-section">
      <div class="progress-info">
        <div class="progress-label">Processing Progress</div>
        <div class="progress-stats">
          <span class="processed">{{ processed }} / {{ total }}</span>
          <span class="percentage">{{ percentage }}%</span>
        </div>
      </div>
      <a-progress
        :percent="percentage"
        :status="getProgressStatus(status)"
        :stroke-color="getProgressColor(status)"
        strokeWidth="6"
        class="custom-progress"
      />
    </div>

    <!-- Statistics -->
    <div class="statistics-section">
      <div class="stat-row">
        <div class="stat-item success">
          <div class="stat-icon">
            <check-circle-outlined />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ successCount }}</div>
            <div class="stat-label">Successful</div>
          </div>
        </div>
        <div class="stat-item failed">
          <div class="stat-icon">
            <close-circle-outlined />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ failedCount }}</div>
            <div class="stat-label">Failed</div>
          </div>
        </div>
        <div class="stat-item pending">
          <div class="stat-icon">
            <clock-circle-outlined />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="stat-item total">
          <div class="stat-icon">
            <database-outlined />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ total }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Processing Steps -->
    <div class="steps-section" v-if="steps.length > 0">
      <div class="section-title">
        <arrow-right-outlined />
        <span>Processing Steps</span>
      </div>
      <div class="steps-list">
        <div
          v-for="(step, index) in steps"
          :key="index"
          class="step-item"
          :class="step.status"
        >
          <div class="step-icon">
            <component 
              :is="getStepIcon(step.status)" 
              :style="{ color: getStepColor(step.status) }"
            />
          </div>
          <div class="step-content">
            <div class="step-label">{{ step.label }}</div>
            <div class="step-details">
              <span v-if="step.message" class="step-message">{{ step.message }}</span>
              <span v-if="step.time" class="step-time">{{ step.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="activity-section" v-if="recentActivities.length > 0">
      <div class="section-title">
        <history-outlined />
        <span>Recent Activity</span>
      </div>
      <div class="activity-list">
        <div
          v-for="(activity, index) in recentActivities"
          :key="index"
          class="activity-item"
        >
          <div class="activity-time">{{ activity.time }}</div>
          <div class="activity-message">{{ activity.message }}</div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="action-section" v-if="showActions">
      <a-space :size="12">
        <a-button
          v-if="showStopButton && status === 'processing'"
          danger
          @click="handleStop"
          :loading="stopping"
          size="small"
        >
          <stop-outlined />
          Stop Processing
        </a-button>
        
        <a-button
          v-if="showRetryButton && (status === 'failed' || status === 'partially_completed')"
          type="primary"
          @click="handleRetry"
          :loading="retrying"
          size="small"
        >
          <reload-outlined />
          Retry Failed Items
        </a-button>
        
        <a-button
          v-if="showViewDetailsButton && isCompleted"
          type="primary"
          @click="handleViewDetails"
          size="small"
        >
          <eye-outlined />
          View Details
        </a-button>
        
        <a-button
          v-if="showCloseButton"
          @click="handleClose"
          size="small"
        >
          Close
        </a-button>
      </a-space>
    </div>

    <!-- Auto-close countdown (เมื่อเสร็จแล้ว) -->
    <div v-if="showAutoClose && isCompleted" class="auto-close-section">
      <div class="auto-close-text">
        <info-circle-outlined />
        <span>Modal will close in {{ autoCloseCountdown }} seconds</span>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DatabaseOutlined,
  ArrowRightOutlined,
  HistoryOutlined,
  StopOutlined,
  ReloadOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  LoadingOutlined
} from '@ant-design/icons-vue'

const emit = defineEmits([
  'complete',
  'hide',
  'stop',
  'retry',
  'view-details',
  'close',
  'update:visible' 
])

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Batch Processing'
  },
  batchId: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'processing'
  },
  percentage: {
    type: Number,
    default: 0
  },
  processed: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },
  successCount: {
    type: Number,
    default: 0
  },
  failedCount: {
    type: Number,
    default: 0
  },
  steps: {
    type: Array,
    default: () => []
  },
  recentActivities: {
    type: Array,
    default: () => []
  },
  // Options
  autoClose: {
    type: Boolean,
    default: true
  },
  autoCloseDelay: {
    type: Number,
    default: 5 // seconds
  },
  showStopButton: {
    type: Boolean,
    default: true
  },
  showRetryButton: {
    type: Boolean,
    default: true
  },
  showViewDetailsButton: {
    type: Boolean,
    default: true
  }
})

// Local state
const stopping = ref(false)
const retrying = ref(false)
const elapsedTime = ref('00:00')
const startTime = ref(null)
const timer = ref(null)
const autoCloseTimer = ref(null)
const autoCloseCountdown = ref(props.autoCloseDelay)

function handleOpenChange(newValue) {
  emit('update:visible', newValue)
}

// Computed properties
const isCompleted = computed(() => {
  return ['completed', 'partially_completed', 'failed'].includes(props.status)
})

const isProcessing = computed(() => {
  return props.status === 'processing'
})

const showCloseButton = computed(() => {
  return !isProcessing.value || props.status === 'failed'
})

const showActions = computed(() => {
  return props.showStopButton || props.showRetryButton || props.showViewDetailsButton
})

const showAutoClose = computed(() => {
  return props.autoClose && isCompleted.value && props.status !== 'failed'
})

const pendingCount = computed(() => {
  return props.total - props.processed
})

// Methods
function getStatusColor(status) {
  const colors = {
    'processing': 'blue',
    'completed': 'green',
    'partially_completed': 'orange',
    'failed': 'red',
    'pending': 'yellow'
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'processing': 'Processing',
    'completed': 'Completed',
    'partially_completed': 'Partially Completed',
    'failed': 'Failed',
    'pending': 'Pending'
  }
  return texts[status] || status
}

function getProgressStatus(status) {
  if (status === 'failed') return 'exception'
  if (status === 'completed') return 'success'
  return 'active'
}

function getProgressColor(status) {
  const colors = {
    'processing': '#1890ff',
    'completed': '#52c41a',
    'partially_completed': '#fa8c16',
    'failed': '#ff4d4f',
    'pending': '#d9d9d9'
  }
  return colors[status]
}

function getStepIcon(status) {
  const icons = {
    'completed': CheckCircleOutlined,
    'processing': LoadingOutlined,
    'pending': ClockCircleOutlined,
    'failed': CloseCircleOutlined
  }
  return icons[status] || ClockCircleOutlined
}

function getStepColor(status) {
  const colors = {
    'completed': '#52c41a',
    'processing': '#1890ff',
    'pending': '#8c8c8c',
    'failed': '#ff4d4f'
  }
  return colors[status] || '#8c8c8c'
}

function formatElapsedTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Event handlers
function handleCancel() {
  if (!isProcessing.value) {
    emit('hide')
  }
}

function handleStop() {
  stopping.value = true
  emit('stop')
  // Reset after 2 seconds
  setTimeout(() => {
    stopping.value = false
  }, 2000)
}

function handleRetry() {
  retrying.value = true
  emit('retry')
  // Reset after 2 seconds
  setTimeout(() => {
    retrying.value = false
  }, 2000)
}

function handleViewDetails() {
  emit('view-details')
}

function handleClose() {
  emit('close')
}

// Timer management
function startElapsedTimer() {
  if (timer.value) clearInterval(timer.value)
  startTime.value = Date.now()
  
  timer.value = setInterval(() => {
    const seconds = Math.floor((Date.now() - startTime.value) / 1000)
    elapsedTime.value = formatElapsedTime(seconds)
  }, 1000)
}

function stopElapsedTimer() {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
}

// Auto-close logic
function startAutoCloseTimer() {
  if (autoCloseTimer.value) clearInterval(autoCloseTimer.value)
  
  autoCloseCountdown.value = props.autoCloseDelay
  autoCloseTimer.value = setInterval(() => {
    autoCloseCountdown.value--
    
    if (autoCloseCountdown.value <= 0) {
      stopAutoCloseTimer()
      emit('close')
    }
  }, 1000)
}

function stopAutoCloseTimer() {
  if (autoCloseTimer.value) {
    clearInterval(autoCloseTimer.value)
    autoCloseTimer.value = null
  }
}

// Watch for changes
watch(() => props.visible, (newVal) => {
  if (newVal) {
    startElapsedTimer()
    if (isCompleted.value && props.autoClose) {
      startAutoCloseTimer()
    }
  } else {
    stopElapsedTimer()
    stopAutoCloseTimer()
  }
})

watch(() => props.status, (newStatus) => {
  if (newStatus && isCompleted.value && props.autoClose && props.visible) {
    startAutoCloseTimer()
  }
})

// Lifecycle
onMounted(() => {
  if (props.visible) {
    startElapsedTimer()
    if (isCompleted.value && props.autoClose) {
      startAutoCloseTimer()
    }
  }
})

onUnmounted(() => {
  stopElapsedTimer()
  stopAutoCloseTimer()
})
</script>

<style scoped>
.banking-progress-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e8ecf7;
}

.banking-progress-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #0A146E 0%, #1a237e 100%);
  border-bottom: none;
  padding: 16px 24px;
}

.banking-progress-modal :deep(.ant-modal-title) {
  color: white;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}

.banking-progress-modal :deep(.ant-modal-close) {
  color: white;
}

.banking-progress-modal :deep(.ant-modal-close:hover) {
  color: rgba(255, 255, 255, 0.8);
}

/* Progress Header */
.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.batch-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.batch-id .label,
.batch-status .label {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
  margin-right: 8px;
}

.batch-id .value {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  background: #f0f5ff;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-tag {
  font-weight: 600;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 12px;
}

.elapsed-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
}

.elapsed-time .anticon {
  font-size: 16px;
}

/* Progress Section */
.progress-section {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-label {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.progress-stats {
  display: flex;
  gap: 12px;
  font-size: 13px;
  font-weight: 500;
}

.progress-stats .processed {
  color: #475569;
}

.progress-stats .percentage {
  color: #0A146E;
  font-weight: 700;
}

.custom-progress :deep(.ant-progress-inner) {
  background-color: #f1f5f9;
}

.custom-progress :deep(.ant-progress-bg) {
  border-radius: 3px;
}

/* Statistics Section */
.statistics-section {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: white;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-item.success {
  border-left: 4px solid #10b981;
}

.stat-item.failed {
  border-left: 4px solid #ef4444;
}

.stat-item.pending {
  border-left: 4px solid #f59e0b;
}

.stat-item.total {
  border-left: 4px solid #0A146E;
}

.stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.stat-item.success .stat-icon {
  background: #f0fdf4;
  color: #10b981;
}

.stat-item.failed .stat-icon {
  background: #fef2f2;
  color: #ef4444;
}

.stat-item.pending .stat-icon {
  background: #fffbeb;
  color: #f59e0b;
}

.stat-item.total .stat-icon {
  background: #f0f5ff;
  color: #0A146E;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-item.success .stat-value {
  color: #10b981;
}

.stat-item.failed .stat-value {
  color: #ef4444;
}

.stat-item.pending .stat-value {
  color: #f59e0b;
}

.stat-item.total .stat-value {
  color: #0A146E;
}

.stat-label {
  font-size: 11px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  font-weight: 600;
}

/* Steps Section */
.steps-section {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}

.section-title .anticon {
  color: #0A146E;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.step-item.completed {
  background: #f0fdf4;
  border-color: #a7f3d0;
}

.step-item.processing {
  background: #eff6ff;
  border-color: #93c5fd;
}

.step-item.pending {
  background: #f8fafc;
  border-color: #e2e8f0;
}

.step-item.failed {
  background: #fef2f2;
  border-color: #fca5a5;
}

.step-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-label {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.step-details {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
}

.step-message {
  color: #64748b;
}

.step-time {
  color: #94a3b8;
  font-family: 'Monaco', 'Menlo', monospace;
}

/* Activity Section */
.activity-section {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.activity-list {
  max-height: 200px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed #e2e8f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-time {
  min-width: 60px;
  font-size: 11px;
  color: #94a3b8;
  font-family: 'Monaco', 'Menlo', monospace;
}

.activity-message {
  font-size: 12px;
  color: #475569;
  line-height: 1.4;
}

/* Action Section */
.action-section {
  padding: 20px 24px;
  display: flex;
  justify-content: center;
}

/* Auto-close Section */
.auto-close-section {
  padding: 12px 24px;
  background: #f0f5ff;
  text-align: center;
  border-top: 1px solid #e2e8f0;
}

.auto-close-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
  color: #0A146E;
  font-weight: 500;
}

/* Responsive Design */
@media (max-width: 768px) {
  .banking-progress-modal :deep(.ant-modal) {
    width: 95% !important;
    max-width: 95%;
  }
  
  .stat-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .batch-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .action-section :deep(.ant-space) {
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .banking-progress-modal :deep(.ant-modal-header),
  .banking-progress-modal :deep(.ant-modal-body) {
    padding-left: 16px;
    padding-right: 16px;
  }
  
  .stat-row {
    grid-template-columns: 1fr;
  }
  
  .action-section :deep(.ant-space) {
    flex-direction: column;
    width: 100%;
  }
  
  .action-section :deep(.ant-btn) {
    width: 100%;
  }
}
</style>