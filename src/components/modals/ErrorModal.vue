<template>
  <a-modal
    :open="open"
    :title="title"
    width="500px"
    :footer="null"
    class="banking-error-modal"
    centered
    :closable="true"
    :mask-closable="false"
  >
    <div class="error-modal-content">
      <div class="error-header">
        <div class="error-icon">
          <close-circle-outlined />
        </div>
        <div class="error-title-section">
          <h3 class="error-title">{{ title }}</h3>
          <p class="error-subtitle">{{ message }}</p>
        </div>
      </div>
      
      <div class="error-details" v-if="details">
        <a-card class="error-card" size="small">
          <div class="error-code-display">
            <span class="error-code-label">Error Code:</span>
            <a-tag color="red" class="error-code">{{ details.response_code }}</a-tag>
          </div>
          
          <a-collapse :bordered="false" class="error-collapse">
            <a-collapse-panel key="1" header="Detailed Information">
              <div class="details-grid">
                <div class="detail-item">
                  <span class="detail-label">Transaction Ref:</span>
                  <span class="detail-value">{{ transactionRef }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Error Message:</span>
                  <span class="detail-value error-message">{{ details.response_message }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Error Time:</span>
                  <span class="detail-value">{{ formatDateTime(details.response_time) }}</span>
                </div>
                <div class="detail-item" v-if="details.response_id">
                  <span class="detail-label">Reference ID:</span>
                  <span class="detail-value">{{ details.response_id }}</span>
                </div>
              </div>
            </a-collapse-panel>
          </a-collapse>
        </a-card>
      </div>
      
      <div class="error-actions">
        <a-button 
          type="primary" 
          @click="handleClose"
          class="close-error-btn"
          size="middle"
        >
          <close-outlined />
          Close
        </a-button>
        <a-button 
          @click="handleRetry"
          v-if="retryAction"
          class="retry-error-btn"
          size="middle"
        >
          <reload-outlined />
          Retry
        </a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { CloseCircleOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Error'
  },
  message: {
    type: String,
    default: 'An error occurred'
  },
  details: {
    type: Object,
    default: null
  },
  transactionRef: {
    type: String,
    default: ''
  },
  retryAction: {
    type: Function,
    default: null
  }
})

const emit = defineEmits(['update:open', 'close', 'retry'])

const handleOpenChange = (value) => {
  emit('update:open', value)
}

const handleClose = () => {
  emit('close')
  emit('update:open', false)
}

const handleRetry = () => {
  if (props.retryAction) {
    props.retryAction()
  }
  emit('retry')
  emit('update:open', false)
}

const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return 'N/A'
  
  try {
    const date = new Date(dateTimeString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateTimeString
  }
}
</script>

<style scoped>
.banking-error-modal :deep(.ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

.banking-error-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-bottom: 1px solid #fecaca;
  padding: 20px 24px;
}

.banking-error-modal :deep(.ant-modal-title) {
  color: #dc2626;
  font-size: 18px;
  font-weight: 700;
}

.error-modal-content {
  padding: 8px 0;
}

.error-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.error-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.error-icon {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #dc2626;
}

.error-title-section {
  flex: 1;
}

.error-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.error-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
}

.error-card {
  border-radius: 10px;
  margin-bottom: 20px;
}

:deep(.error-card .ant-card-body) {
  padding: 16px;
}

.error-code-display {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.error-code-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.error-code {
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.error-collapse {
  background: transparent;
  border: none;
}

:deep(.error-collapse .ant-collapse-item) {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 8px;
  overflow: hidden;
}

:deep(.error-collapse .ant-collapse-header) {
  background: #f8fafc;
  color: #374151;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 16px;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed #f1f5f9;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  min-width: 120px;
}

.detail-value {
  font-size: 12px;
  color: #1e293b;
  font-weight: 500;
  text-align: right;
  word-break: break-word;
  max-width: 200px;
}

.error-message {
  color: #dc2626;
  font-weight: 600;
}

.error-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.close-error-btn {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  color: white;
  border-radius: 8px;
  font-weight: 600;
  padding: 8px 20px;
  height: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.retry-error-btn {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  border: none;
  color: white;
  border-radius: 8px;
  font-weight: 600;
  padding: 8px 20px;
  height: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 480px) {
  .error-actions {
    flex-direction: column;
  }
  
  .close-error-btn,
  .retry-error-btn {
    width: 100%;
  }
}
</style>