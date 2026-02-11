<template>
  <a-modal
    :open="open"
    :title="title"
    width="500px"
    :footer="null"
    class="banking-success-modal"
    centered
    :closable="true"
    :mask-closable="false"
  >
    <div class="success-modal-content">
      <div class="success-header">
        <div class="success-icon">
          <check-circle-outlined />
        </div>
        <div class="success-title-section">
          <h3 class="success-title">{{ title }}</h3>
          <p class="success-subtitle">{{ message }}</p>
        </div>
      </div>
      
      <div class="success-details" v-if="details || bankResponse">
        <a-card class="success-card" size="small">
          <div class="success-code-display">
            <span class="success-code-label">Success Code:</span>
            <a-tag color="green" class="success-code">
              {{ details?.response_code || bankResponse?.response_code || '000' }}
            </a-tag>
          </div>
          
          <a-collapse :bordered="false" class="success-collapse">
            <a-collapse-panel key="1" header="Transaction Details">
              <div class="details-grid">
                <div class="detail-item">
                  <span class="detail-label">Transaction Ref:</span>
                  <span class="detail-value">{{ transactionRef }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Status:</span>
                  <a-tag color="green" class="status-tag">
                    <check-circle-outlined />
                    Success
                  </a-tag>
                </div>
                <div class="detail-item" v-if="details?.response_time || bankResponse?.response_time">
                  <span class="detail-label">Completed At:</span>
                  <span class="detail-value">{{ formatDateTime(details?.response_time || bankResponse?.response_time) }}</span>
                </div>
              </div>
            </a-collapse-panel>
          </a-collapse>
        </a-card>
      </div>
      
      <div class="success-actions">
        <a-button 
          type="primary" 
          @click="handleConfirm"
          class="close-success-btn"
          size="middle"
        >
          <check-outlined />
          Confirm
        </a-button>
        <a-button 
          @click="handleRefresh"
          class="refresh-success-btn"
          size="middle"
        >
          <reload-outlined />
          Refresh List
        </a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { computed } from 'vue'
import { CheckCircleOutlined, CheckOutlined, ReloadOutlined } from '@ant-design/icons-vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Success'
  },
  message: {
    type: String,
    default: 'Operation completed successfully'
  },
  details: {
    type: Object,
    default: null
  },
  transactionRef: {
    type: String,
    default: ''
  },
  bankResponse: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:open', 'confirm', 'refresh'])

const handleOpenChange = (value) => {
  emit('update:open', value)
}

const handleConfirm = () => {
  emit('confirm')
  emit('update:open', false)
}

const handleRefresh = () => {
  emit('refresh')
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
.banking-success-modal :deep(.ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

.banking-success-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-bottom: 1px solid #bbf7d0;
  padding: 20px 24px;
}

.banking-success-modal :deep(.ant-modal-title) {
  color: #059669;
  font-size: 18px;
  font-weight: 700;
}

.success-modal-content {
  padding: 8px 0;
}

.success-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.success-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.success-icon {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
  color: #059669;
}

.success-title-section {
  flex: 1;
}

.success-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.success-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
}

.success-card {
  border-radius: 10px;
  margin-bottom: 20px;
}

:deep(.success-card .ant-card-body) {
  padding: 16px;
}

.success-code-display {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.success-code-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.success-code {
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.success-collapse {
  background: transparent;
  border: none;
}

:deep(.success-collapse .ant-collapse-item) {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 8px;
  overflow: hidden;
}

:deep(.success-collapse .ant-collapse-header) {
  background: #f0fdf4;
  color: #065f46;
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

.success-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
}

.close-success-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

.refresh-success-btn {
  background: white;
  border: 1px solid #0A146E;
  color: #0A146E;
  border-radius: 8px;
  font-weight: 600;
  padding: 8px 20px;
  height: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 480px) {
  .success-actions {
    flex-direction: column;
  }
  
  .close-success-btn,
  .refresh-success-btn {
    width: 100%;
  }
}
</style>