<template>
  <div class="step1-container">
    <a-form layout="vertical" :model="formState" @finish="handleNext">
      <a-row :gutter="[16, 16]">
        <a-col :span="24">
          <!-- Header Section -->
          <div class="header-section">
            <div class="step-indicator">
              <span class="step-number">1</span>
              <span class="step-text">Select Bank</span>
            </div>
            <h2 class="page-title">
              {{ mode === 'edit' ? 'Edit Destination Bank' : 'Choose Destination Bank' }}
            </h2>
            <p class="page-subtitle">
              {{ mode === 'edit' ? 'Update the recipient\'s bank in Vietnam' : 'Select the recipient\'s bank in Vietnam to continue with verification' }}
            </p>
          </div>

          <!-- Edit Mode Alert -->
          <a-alert
            v-if="mode === 'edit'"
            message="Editing Bank Selection"
            description="Changing the bank will require re-verification of recipient account details."
            type="warning"
            show-icon
            closable
            class="edit-alert"
          />

          <!-- Error Alert -->
          <a-alert
            v-if="bankStore.error"
            :message="bankStore.error"
            type="error"
            closable
            show-icon
            class="error-alert"
            @close="bankStore.clearError()"
          >
            <template #description>
              <a-button size="small" type="link" @click="retryFetchBanks" class="retry-btn">
                <reload-outlined /> Try Again
              </a-button>
            </template>
          </a-alert>
          
          <a-form-item
            label="Destination Bank"
            name="bankCode"
            :rules="[{ required: true, message: 'Please select destination bank' }]"
            class="bank-select-item"
          >
            <a-select
              v-model:value="formState.bankCode"
              placeholder="Search and select bank..."
              size="large"
              show-search
              :filter-option="filterBankOption"
              :loading="bankStore.loading"
              :disabled="bankStore.loading || bankList.length === 0"
              class="bank-select"
            >
              <!-- เปลี่ยนจาก suffixIcon เป็น suffixIcon -->
              <template #suffixIcon>
                <down-outlined />
              </template>
              
              <a-select-option 
                v-for="bank in bankList" 
                :key="bank.code"
                :value="bank.code"
              >
                <div class="bank-option">
                  <div class="bank-icon">
                    <bank-outlined />
                  </div>
                  <div class="bank-info">
                    <span class="bank-name">{{ bank.name }}</span>
                    <span class="bank-fullname">{{ bank.fullName }}</span>
                  </div>
                  <span class="bank-code">{{ bank.code }}</span>
                </div>
              </a-select-option>
              
              <template #notFoundContent>
                <div class="no-data-found">
                  <bank-outlined />
                  <span>No banks found</span>
                </div>
              </template>
            </a-select>
          </a-form-item>

          <!-- Current Selection Display -->
          <div v-if="mode === 'edit' && initialData?.BANK_CODE" class="current-selection">
            <div class="current-label">Current Selection:</div>
            <div class="current-bank-display">
              <div class="bank-icon">
                <bank-outlined />
              </div>
              <div class="bank-info">
                <span class="bank-name">{{ initialBankInfo?.name }}</span>
                <span class="bank-fullname">{{ initialBankInfo?.fullName }}</span>
              </div>
              <span class="bank-code">{{ initialData.BANK_CODE }}</span>
            </div>
          </div>

          <!-- Selected Bank Display -->
          <div v-if="selectedBank && (!mode === 'edit' || formState.bankCode !== initialData?.BANK_CODE)" 
               class="selected-bank-display-wrapper">
            <div class="selected-bank-display">
              <div class="bank-icon">
                <bank-outlined />
              </div>
              <div class="bank-info">
                <span class="bank-name">{{ selectedBank.name }}</span>
                <span class="bank-fullname">{{ selectedBank.fullName }}</span>
              </div>
              <span class="bank-code">{{ selectedBank.code }}</span>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="bankStore.loading && bankList.length === 0" class="loading-state">
            <a-spin size="large" />
            <p class="loading-text">Loading available banks...</p>
          </div>

          <!-- Empty State -->
          <a-empty 
            v-if="!bankStore.loading && bankList.length === 0 && !bankStore.error"
            description="No banks available at the moment"
            class="empty-state"
          />
        </a-col>
      </a-row>

      <!-- Action Buttons -->
      <a-row :gutter="[16, 16]" class="action-buttons">
        <a-col :span="12">
          <a-button 
            size="large" 
            block 
            @click="handleCancel"
            class="cancel-btn"
          >
            <close-outlined />
            {{ mode === 'edit' ? 'Discard Changes' : 'Cancel' }}
          </a-button>
        </a-col>
        <a-col :span="12">
          <a-button 
            type="primary" 
            size="large" 
            block 
            html-type="submit"
            :disabled="!formState.bankCode || bankStore.loading"
            class="next-btn"
          >
            {{ mode === 'edit' ? 'Update Bank' : 'Continue to Verify' }}
            <arrow-right-outlined />
          </a-button>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { 
  ArrowRightOutlined, 
  BankOutlined, 
  CloseOutlined,
  ReloadOutlined,
  DownOutlined
} from '@ant-design/icons-vue'
import { useBankStore } from '../../stores/bank'

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({})
  },
  mode: {
    type: String,
    default: 'create'
  }
})

const emit = defineEmits(['next', 'cancel'])

const bankStore = useBankStore()
const bankList = computed(() => bankStore.banks)

const formState = ref({
  bankCode: undefined
})

const selectedBank = computed(() => {
  return bankList.value.find(bank => bank.code === formState.value.bankCode)
})

const initialBankInfo = computed(() => {
  if (!props.initialData?.BANK_CODE) return null
  return bankList.value.find(bank => bank.code === props.initialData.BANK_CODE)
})

const filterBankOption = (input, option) => {
  const bank = bankList.value.find(b => b.code === option.value)
  if (!bank) return false
  
  const searchText = input.toLowerCase()
  return bank.name.toLowerCase().includes(searchText) || 
         bank.code.toLowerCase().includes(searchText)
}

function loadInitialBankCode() {
  if (props.initialData?.BANK_CODE) {
    formState.value.bankCode = props.initialData.BANK_CODE
    console.log('✅ Step1: Bank code loaded:', formState.value.bankCode)
    return true
  }
  return false
}

watch(
  () => props.initialData,
  (newData) => {
    console.log('👀 Step1: Initial data changed:', newData)
    if (newData?.BANK_CODE) {
      nextTick(() => {
        formState.value.bankCode = newData.BANK_CODE
        console.log('✅ Step1: Bank code updated to:', formState.value.bankCode)
      })
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => bankList.value,
  (newBankList) => {
    console.log('📋 Step1: Bank list updated, length:', newBankList.length)
    
    if (newBankList.length > 0) {
      if (props.initialData?.BANK_CODE && !formState.value.bankCode) {
        nextTick(() => {
          formState.value.bankCode = props.initialData.BANK_CODE
          console.log('✅ Step1: Bank code set from bank list:', formState.value.bankCode)
        })
      }
      if (formState.value.bankCode) {
        const bankExists = newBankList.find(b => b.code === formState.value.bankCode)
        if (!bankExists) {
          console.warn('⚠️ Step1: Selected bank code not found in bank list')
        } else {
          console.log('✅ Step1: Selected bank verified:', bankExists.name)
        }
      }
    }
  },
  { immediate: true }
)

async function retryFetchBanks() {
  await fetchBanks()
}

async function fetchBanks() {
  try {
    console.log('🔄 Step1: Fetching banks...')
    await bankStore.fetchBankList()
    console.log('✅ Step1: Banks fetched:', bankList.value.length)
    
    if (bankList.value.length > 0) {
      await nextTick()
      loadInitialBankCode()
    }
  } catch (error) {
    console.error('❌ Step1: Failed to load banks:', error)
    message.error('Failed to load bank list. Please try again.')
  }
}

onMounted(async () => {
  console.log('🚀 Step1 mounted')
  console.log('📋 Initial data:', props.initialData)
  console.log('📋 Mode:', props.mode)
  if (bankList.value.length === 0) {
    console.log('📥 Step1: Loading banks...')
    await fetchBanks()
  } else {
    console.log('✅ Step1: Banks already loaded:', bankList.value.length)
    await nextTick()
    loadInitialBankCode()
  }
})

function handleNext() {
  if (!formState.value.bankCode) {
    message.error('Please select a bank')
    return
  }
  
  const selectedBank = bankList.value.find(bank => bank.code === formState.value.bankCode)
  if (!selectedBank) {
    message.error('Please select a valid bank')
    return
  }
  
  console.log('➡️ Step1: Emitting next with bank:', selectedBank)
  
  emit('next', {
    code: selectedBank.code,
    name: selectedBank.name,
    fullName: selectedBank.fullName
  })
}

function handleCancel() {
  if (props.mode === 'edit' && formState.value.bankCode !== props.initialData?.BANK_CODE) {
    if (confirm('You have unsaved changes. Are you sure you want to discard them?')) {
      emit('cancel')
    }
  } else {
    emit('cancel')
  }
}
</script>

<style scoped>
.step1-container {
  max-width: 720px;
  margin: 0 auto;
  padding: 20px;
}

/* Header Section */
.header-section {
  margin-bottom: 24px;
  text-align: center;
}

.step-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  margin-bottom: 16px;
  box-shadow: 0 3px 10px rgba(102, 126, 234, 0.3);
}

.step-number {
  width: 24px;
  height: 24px;
  background: white;
  color: #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
}

.step-text {
  color: white;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.3px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 6px 0;
  letter-spacing: -0.3px;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
  font-weight: 400;
}

/* Edit Alert */
.edit-alert {
  margin-bottom: 20px;
  border-radius: 10px;
  border: 1px solid #faad14;
  background: #fffbe6;
}

/* Error Alert */
.error-alert {
  margin-bottom: 20px;
  border-radius: 10px;
  border: none;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.15);
}

.retry-btn {
  padding: 0;
  font-weight: 600;
}

/* Current Selection */
.current-selection {
  margin-bottom: 16px;
}

.current-label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
}

.current-bank-display {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.current-bank-display .bank-icon {
  width: 36px;
  height: 36px;
  background: #6c757d;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  flex-shrink: 0;
}

.current-bank-display .bank-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.current-bank-display .bank-name {
  font-weight: 600;
  font-size: 14px;
  color: #495057;
}

.current-bank-display .bank-fullname {
  font-size: 12px;
  color: #6c757d;
  margin-top: 2px;
}

.current-bank-display .bank-code {
  color: #6c757d;
  font-size: 12px;
  font-family: 'Monaco', 'Courier New', monospace;
  font-weight: 600;
  background: #e9ecef;
  padding: 4px 8px;
  border-radius: 4px;
}

/* Form Item */
.bank-select-item :deep(.ant-form-item-label > label) {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  height: auto;
}

.bank-select {
  border-radius: 10px;
  width: 100%;
}

.bank-select :deep(.ant-select-selector) {
  border-radius: 10px !important;
  border: 2px solid #e8e8e8 !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  height: 48px !important;
  padding: 4px 12px !important;
  display: flex !important;
  align-items: center !important;
}

.bank-select :deep(.ant-select-selection-item) {
  display: flex !important;
  align-items: center !important;
  height: 100% !important;
  overflow: visible !important;
  line-height: 1.4 !important;
}

.bank-select :deep(.ant-select-selector):hover {
  border-color: #667eea !important;
}

.bank-select :deep(.ant-select-focused .ant-select-selector) {
  border-color: #667eea !important;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
}

/* Selected Bank Display in Selector */
.bank-select :deep(.selected-bank-display) {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  width: 100% !important;
  overflow: visible !important;
}

.bank-select :deep(.selected-bank-display .bank-icon) {
  width: 32px !important;
  height: 32px !important;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  color: white !important;
  font-size: 14px !important;
  flex-shrink: 0 !important;
}

.bank-select :deep(.selected-bank-display .bank-info) {
  display: flex !important;
  flex-direction: column !important;
  flex: 1 !important;
  min-width: 0 !important;
  overflow: visible !important;
}

.bank-select :deep(.selected-bank-display .bank-name) {
  font-weight: 700 !important;
  font-size: 14px !important;
  color: #1a1a1a !important;
  white-space: nowrap !important;
  overflow: visible !important;
  text-overflow: unset !important;
  line-height: 1.2 !important;
}

.bank-select :deep(.selected-bank-display .bank-fullname) {
  font-size: 11px !important;
  color: #888 !important;
  margin-top: 1px !important;
  font-weight: 400 !important;
  white-space: nowrap !important;
  overflow: visible !important;
  text-overflow: unset !important;
  line-height: 1.2 !important;
}

.bank-select :deep(.selected-bank-display .bank-code) {
  color: #667eea !important;
  font-size: 12px !important;
  font-family: 'Monaco', 'Courier New', monospace !important;
  font-weight: 600 !important;
  background: #f0f2ff !important;
  padding: 3px 8px !important;
  border-radius: 5px !important;
  flex-shrink: 0 !important;
  margin-left: auto !important;
}

/* External Selected Bank Display */
.selected-bank-display-wrapper {
  margin-top: 16px;
}

.selected-bank-display {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%);
  border-radius: 12px;
  border: 2px solid #e0e4ff;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
}

.selected-bank-display .bank-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  flex-shrink: 0;
}

.selected-bank-display .bank-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.selected-bank-display .bank-name {
  font-weight: 700;
  font-size: 16px;
  color: #1a1a1a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.selected-bank-display .bank-fullname {
  font-size: 13px;
  color: #666;
  margin-top: 2px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.selected-bank-display .bank-code {
  color: #667eea;
  font-size: 14px;
  font-family: 'Monaco', 'Courier New', monospace;
  font-weight: 700;
  background: white;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #e0e4ff;
  flex-shrink: 0;
}

/* Bank Option in Dropdown */
.bank-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  width: 100%;
}

.bank-option .bank-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  flex-shrink: 0;
}

.bank-option .bank-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.bank-option .bank-name {
  font-weight: 700;
  font-size: 14px;
  color: #1a1a1a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bank-option .bank-fullname {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bank-option .bank-code {
  color: #667eea;
  font-size: 12px;
  font-family: 'Monaco', 'Courier New', monospace;
  font-weight: 600;
  background: #f0f2ff;
  padding: 4px 8px;
  border-radius: 6px;
  flex-shrink: 0;
}

/* No Data Found */
.no-data-found {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  color: #999;
  font-size: 14px;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 20px;
  background: #fafafa;
  border-radius: 10px;
  margin: 16px 0;
}

.loading-text {
  margin-top: 12px;
  color: #666;
  font-size: 14px;
  font-weight: 500;
}

/* Empty State */
.empty-state {
  padding: 40px 20px;
  background: #fafafa;
  border-radius: 10px;
  margin: 16px 0;
}

/* Action Buttons */
.action-buttons {
  margin-top: 32px;
  padding-top: 20px;
  border-top: 2px solid #f0f0f0;
}

.cancel-btn {
  height: 44px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  border: 2px solid #e8e8e8;
  color: #666;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  border-color: #ff4d4f;
  color: #ff4d4f;
  background: #fff1f0;
}

.next-btn {
  height: 44px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 3px 10px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.next-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.5);
}

.next-btn:disabled {
  background: #d9d9d9;
  box-shadow: none;
}

/* Responsive */
@media (max-width: 768px) {
  .step1-container {
    padding: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .page-subtitle {
    font-size: 13px;
  }

  .selected-bank-display,
  .current-bank-display {
    padding: 12px;
    gap: 10px;
  }

  .selected-bank-display .bank-icon,
  .current-bank-display .bank-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  .selected-bank-display .bank-name,
  .current-bank-display .bank-name {
    font-size: 14px;
  }

  .selected-bank-display .bank-fullname,
  .current-bank-display .bank-fullname {
    font-size: 12px;
  }

  .selected-bank-display .bank-code,
  .current-bank-display .bank-code {
    font-size: 12px;
    padding: 4px 8px;
  }

  .bank-select :deep(.ant-select-selector) {
    height: 44px !important;
    padding: 4px 10px !important;
  }

  .action-buttons {
    margin-top: 24px;
  }
}

@media (max-width: 480px) {
  .selected-bank-display,
  .current-bank-display {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .selected-bank-display .bank-code,
  .current-bank-display .bank-code {
    align-self: flex-start;
  }
}
</style>