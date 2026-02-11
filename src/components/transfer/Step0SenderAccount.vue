<template>
  <div class="step0-container">
    <a-form layout="vertical" :model="formState" @finish="handleNext">
      <!-- Header Section -->
      <div class="header-section">
        <h2 class="page-title">
          {{ $t('step0.pageTitle') }}
        </h2>
        <p class="page-subtitle">
          {{ $t('step0.pageSubtitle') }}
        </p>
      </div>

      <!-- CIF Input -->
      <a-form-item
        :label="$t('step0.form.cif.label')"
        name="cif"
        :rules="[
          { required: true, message: $t('step0.validation.cifRequired') },
          { pattern: /^[0-9]+$/, message: $t('step0.validation.cifNumberOnly') }
        ]"
        class="cif-input-item"
      >
        <a-input
          v-model:value="formState.cif"
          :placeholder="$t('step0.form.cif.placeholder')"
          size="large"
          :maxlength="20"
          :disabled="loading"
          @keyup.enter="handleSearch"
          class="cif-input"
        >
          <template #prefix>
            <user-outlined class="input-icon" />
          </template>
          <template #suffix>
            <a-button 
              type="link" 
              @click="handleSearch"
              :loading="loading"
              :disabled="!formState.cif || formState.cif.length < 5"
              class="search-btn"
            >
              <search-outlined />
              {{ $t('step0.buttons.search') }}
            </a-button>
          </template>
        </a-input>
        <div class="input-hint">
          <info-circle-outlined class="hint-icon" />
          {{ $t('step0.form.cif.hint') }}
        </div>
      </a-form-item>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <a-spin size="large" />
        <p class="loading-text">{{ $t('step0.labels.loadingAccounts') }}</p>
      </div>

      <!-- Error Message -->
      <a-alert
        v-if="errorMessage"
        :message="errorMessage"
        type="error"
        closable
        show-icon
        class="error-alert"
        @close="errorMessage = null"
      />

      <!-- Customer Information and Accounts Grid -->
      <div v-if="customerInfo && accounts.length > 0" class="content-wrapper">
        <!-- Customer Info Card -->
        <div class="customer-info-section">
          <a-card class="customer-info-card">
            <div class="customer-info-header">
              <div class="customer-avatar">
                <user-outlined class="customer-info-icon" />
              </div>
              <div class="customer-info-title-wrapper">
                <h3 class="customer-info-title">{{ customerInfo.FULLNAME }}</h3>
                <p class="customer-info-subtitle">CIF: {{ customerInfo.CIF_FCC }}</p>
              </div>
            </div>
            
            <div class="customer-details-grid">
              <div class="customer-detail-item">
                <span class="detail-label">{{ $t('step0.labels.dateOfBirth') }}</span>
                <span class="detail-value">{{ formatDate(customerInfo.DATE_OF_BIRTH) }}</span>
              </div>
              
              <div class="customer-detail-item">
                <span class="detail-label">{{ $t('step0.labels.gender') }}</span>
                <span class="detail-value">{{ formatGender(customerInfo.SEX) }}</span>
              </div>
              
              <div class="customer-detail-item">
                <span class="detail-label">{{ $t('step0.labels.nationality') }}</span>
                <span class="detail-value">{{ customerInfo.STC_NATIONALITY}}</span>
              </div>
              
              <div class="customer-detail-item full-width">
                <span class="detail-label">{{ $t('step0.labels.address') }}</span>
                <span class="detail-value address-text">{{ customerInfo.ADDRESS_LINE1 }}</span>
              </div>
              
              <div class="customer-detail-item">
                <span class="detail-label">{{ $t('step0.labels.telephone') }}</span>
                <span class="detail-value">{{ customerInfo.TELEPHONE || '-' }}</span>
              </div>
              
              <div class="customer-detail-item">
                <span class="detail-label">{{ $t('step0.labels.passport') }}</span>
                <span class="detail-value">{{ customerInfo.PASSPORT_NO || '-' }}</span>
              </div>
            </div>
          </a-card>
        </div>

        <!-- Accounts Section -->
        <div class="accounts-section">
          <div class="accounts-header">
            <h3 class="accounts-title">
              <bank-outlined class="accounts-title-icon" />
              {{ $t('step0.labels.accountsFound', { count: accounts.length }) }}
            </h3>
            <p class="accounts-subtitle">{{ $t('step0.labels.selectAccount') }}</p>
          </div>

          <!-- ใช้ div แทน radio-group -->
          <div class="accounts-grid">
            <div 
              v-for="account in displayedAccounts" 
              :key="account.ACC_FCC"
              class="account-grid-item"
              :class="{ 
                'selected': selectedAccountId === account.ACC_FCC,
                'negative-balance': account.ACY_AVL_BAL < 0
              }"
              @click="selectAccount(account.ACC_FCC)"
            >
              <div class="account-card">
                <!-- Selected Badge -->
                <div class="selected-badge" v-if="selectedAccountId === account.ACC_FCC">
                  <check-circle-filled class="selected-icon" />
                  <span class="selected-text">{{ $t('step0.labels.selected') }}</span>
                </div>
                
                <!-- Account Header -->
                <div class="account-card-header">
                  <div class="account-icon-wrapper">
                    <div class="account-icon-circle">
                      <bank-outlined class="account-card-icon" />
                    </div>
                  </div>
                  <div class="account-info">
                    <div class="account-number">{{ formatAccountNumber(account.ACC_FCC) }}</div>
                    <div class="account-status">
                      <a-tag 
                        :color="getAccountStatusColor(account.AC_STATUS)" 
                        class="account-status-tag"
                      >
                        {{ formatAccountStatus(account.AC_STATUS) }}
                      </a-tag>
                    </div>
                  </div>
                </div>
                
                <!-- Account Balance -->
                <div class="account-balance">
                  <div class="balance-header">
                    <span class="balance-label">{{ $t('step0.labels.availableBalance') }}</span>
                    <span class="balance-currency">{{ account.CCY }}</span>
                  </div>
                  <div 
                    class="balance-amount"
                    :class="{ 'negative': account.ACY_AVL_BAL < 0 }"
                  >
                    {{ formatCurrency(Math.abs(account.ACY_AVL_BAL)) }}
                    <span v-if="account.ACY_AVL_BAL < 0" class="negative-sign">-</span>
                  </div>
                </div>
                
                <!-- Account Details -->
                <div class="account-details">
                  <div class="account-detail-item">
                    <div class="detail-icon-wrapper">
                      <global-outlined class="detail-icon" />
                    </div>
                    <div class="detail-content">
                      <div class="detail-title">{{ formatCurrencyType(account.CCY) }}</div>
                      <div class="detail-subtitle">Currency</div>
                    </div>
                  </div>
                  <div class="account-detail-item">
                    <div class="detail-icon-wrapper">
                      <wallet-outlined class="detail-icon" />
                    </div>
                    <div class="detail-content">
                      <div class="detail-title">{{ account.LOCAL_BRANCH }}</div>
                      <div class="detail-subtitle">Branch</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Account Count Indicator -->
          <div v-if="accounts.length > 6" class="account-count-indicator">
            <span class="account-count-text">
              {{ $t('step0.labels.showingFirstSix') }}
            </span>
          </div>
        </div>
      </div>

      <!-- No Accounts Found -->
      <a-empty 
        v-if="searched && accounts.length === 0 && !loading"
        :description="$t('step0.labels.noAccounts')"
        class="empty-state"
      >
        <template #image>
          <bank-outlined style="font-size: 48px; color: #ccc;" />
        </template>
      </a-empty>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <a-button 
          size="large" 
          block 
          @click="handleCancel"
          class="cancel-btn"
        >
          <close-outlined />
          {{ $t('step0.buttons.cancel') }}
        </a-button>
        <a-button 
          type="primary" 
          size="large" 
          block 
          html-type="submit"
          :disabled="!selectedAccountId"
          class="next-btn"
        >
          {{ $t('step0.buttons.continue') }}
          <arrow-right-outlined />
        </a-button>
      </div>
    </a-form>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { 
  UserOutlined,
  SearchOutlined,
  BankOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  CheckCircleFilled,
  InfoCircleOutlined,
  WalletOutlined,
  GlobalOutlined
} from '@ant-design/icons-vue'
import { useI18n } from 'vue-i18n'
import { useTransferStore } from '../../stores/transfer' 

const transferStore = useTransferStore()

const { t } = useI18n()

const emit = defineEmits(['next', 'cancel'])

const formState = ref({
  cif: ''
})

const accounts = ref([])
const customerInfo = ref(null)
const selectedAccountId = ref(null)
const loading = ref(false)
const errorMessage = ref(null)
const searched = ref(false)

const selectedAccount = computed(() => {
  return accounts.value.find(acc => acc.ACC_FCC === selectedAccountId.value)
})

// จำกัดจำนวน account ที่แสดงสูงสุด 6 รายการ
const displayedAccounts = computed(() => {
  return accounts.value.slice(0, 6)
})

watch(accounts, (newAccounts) => {
  if (newAccounts.length === 1) {
    selectedAccountId.value = newAccounts[0].ACC_FCC
  }
})

// เพิ่มฟังก์ชัน formatAccountNumber
function formatAccountNumber(accountNumber) {
  if (!accountNumber) return ''
  // แบ่งเป็นกลุ่มๆ 4 หลักเพื่อให้อ่านง่าย
  return accountNumber.replace(/(\d{4})(?=\d)/g, '$1 ')
}

// เพิ่มฟังก์ชัน selectAccount
function selectAccount(accountId) {
  selectedAccountId.value = accountId
}

function getAccountStatusColor(status) {
  const colors = {
    'O': 'green',
    'C': 'red',
    'D': 'orange',
    'S': 'blue',
    'A': 'green',
    'I': 'gray'
  }
  return colors[status] || 'default'
}

function formatAccountStatus(status) {
  const statusMap = {
    'O': t('step0.accountStatus.open'),
    'C': t('step0.accountStatus.closed'),
    'D': t('step0.accountStatus.dormant'),
    'S': t('step0.accountStatus.suspended'),
    'A': t('step0.accountStatus.active'),
    'I': t('step0.accountStatus.inactive')
  }
  return statusMap[status] || status
}

function formatGender(gender) {
  const genderMap = {
    'M': t('step0.labels.male'),
    'F': t('step0.labels.female'),
    'O': t('step0.labels.other')
  }
  return genderMap[gender] || gender
}

function formatCurrencyType(currency) {
  const currencyMap = {
    'LAK': t('step0.currency.lak'),
    'USD': t('step0.currency.usd'),
    'THB': t('step0.currency.thb')
  }
  return currencyMap[currency] || currency
}

function formatCurrency(amount) {
  if (!amount && amount !== 0) return '0.00'
  
  if (amount.toString().includes('.')) {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }
  
  return new Intl.NumberFormat('en-US').format(amount)
}

function formatDate(dateString) {
  if (!dateString) return '-'

  try {
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0')
      const month = parts[1].padStart(2, '0')
      const year = parts[2]

      return `${year}-${month}-${day}` // ISO 8601
    }

    return dateString
  } catch (error) {
    return dateString
  }
}

async function handleSearch() {
  if (!formState.value.cif || formState.value.cif.length < 5) {
    message.warning(t('step0.validation.cifMinLength'))
    return
  }

  loading.value = true
  errorMessage.value = null
  searched.value = true
  customerInfo.value = null
  accounts.value = []
  selectedAccountId.value = null

  try {
    const response = await transferStore.fetchAccountsByCIF(formState.value.cif)
    
    if (response && response.length) {
      customerInfo.value = {
        CIF_FCC: response[0].CIF_FCC,
        FULLNAME: response[0].FULLNAME,
        DATE_OF_BIRTH: response[0].DATE_OF_BIRTH,
        SEX: response[0].SEX,
        STC_NATIONALITY: response[0].STC_NATIONALITY,
        ADDRESS_LINE1: response[0].ADDRESS_LINE1,
        TELEPHONE: response[0].TELEPHONE,
        MOBILE_NUMBER: response[0].MOBILE_NUMBER,
        PASSPORT_NO: response[0].PASSPORT_NO,
        CI_COUNTRY: response[0].CI_COUNTRY
      }
      
      accounts.value = response
    } else {
      accounts.value = []
      message.info(t('step0.messages.noAccountsFound'))
    }

  } catch (error) {
    errorMessage.value = error.message || t('step0.messages.searchFailed')
    accounts.value = []
    customerInfo.value = null
  } finally {
    loading.value = false
  }
}

function handleNext() {
  if (!selectedAccountId.value) {
    message.warning(t('step0.validation.selectAccount'))
    return
  }

  emit('next', {
    cif: formState.value.cif,
    selectedAccount: selectedAccount.value,
    customerInfo: customerInfo.value
  })
}

function handleCancel() {
  emit('cancel')
}
</script>

<style scoped>
.step0-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 20px;
  width: 100%;
}

/* Header Section */
.header-section {
  margin-bottom: 24px;
  text-align: center;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 8px 0;
  line-height: 1.3;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
  max-width: 500px;
  margin: 0 auto;
}

/* CIF Input */
.cif-input-item {
  width: 100%;
  margin: 0 auto 24px;
}

.cif-input-item :deep(.ant-form-item-label > label) {
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
  margin-bottom: 8px;
}

.cif-input :deep(.ant-input) {
  border-radius: 8px;
  border: 1.5px solid #d9d9d9;
  padding: 12px 16px;
  font-size: 14px;
  transition: all 0.2s ease;
  height: 48px;
  width: 100%;
}

.cif-input :deep(.ant-input):hover {
  border-color: #0A146E;
}

.cif-input :deep(.ant-input-focused) {
  border-color: #0A146E !important;
  box-shadow: 0 0 0 2px rgba(10, 20, 110, 0.1) !important;
}

.input-icon {
  color: #0A146E;
  margin-right: 8px;
  font-size: 14px;
}

.search-btn {
  font-size: 13px;
  font-weight: 600;
  color: #0A146E !important;
  padding: 0;
  height: auto;
}

.search-btn:hover {
  color: #1a2ba5 !important;
}

.input-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  padding-left: 2px;
}

.hint-icon {
  color: #0A146E;
  font-size: 12px;
}

/* Content Wrapper */
.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 24px;
  width: 100%;
}

/* Customer Information Section */
.customer-info-section {
  width: 100%;
}

.customer-info-card {
  border-radius: 10px;
  border: 1px solid #e8e8e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  background: #fafafa;
  padding: 16px;
}

.customer-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.customer-avatar {
  position: relative;
}

.customer-info-icon {
  font-size: 20px;
  color: #FFFFFF;
  background: #0A146E;
  padding: 10px;
  border-radius: 8px;
  flex-shrink: 0;
}

.customer-info-title-wrapper {
  flex: 1;
}

.customer-info-title {
  font-size: 16px;
  font-weight: 600;
  color: #0A146E;
  margin: 0 0 4px 0;
  line-height: 1.3;
}

.customer-info-subtitle {
  font-size: 12px;
  color: #666;
  margin: 0;
  font-weight: 500;
  background: #f0f0f0;
  padding: 3px 8px;
  border-radius: 4px;
  display: inline-block;
}

.customer-details-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 12px;
}

@media (max-width: 768px) {
  .customer-details-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .customer-details-grid {
    grid-template-columns: 1fr;
  }
}

.customer-detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  min-height: 48px;
}

.customer-detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-label {
  font-size: 11px;
  color: #666;
  font-weight: 600;
  text-transform: uppercase;
}

.detail-value {
  font-size: 13px;
  color: #333;
  font-weight: 500;
  line-height: 1.3;
}

.detail-value.address-text {
  font-size: 12px;
  line-height: 1.4;
  word-break: break-word;
}

/* Accounts Section */
.accounts-section {
  width: 100%;
}

.accounts-header {
  text-align: center;
  margin-bottom: 16px;
}

.accounts-title {
  font-size: 18px;
  font-weight: 600;
  color: #0A146E;
  margin: 0 0 6px 0;
  line-height: 1.3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.accounts-title-icon {
  font-size: 16px;
  color: #0A146E;
}

.accounts-subtitle {
  font-size: 13px;
  color: #666;
  margin: 0;
  font-weight: 500;
  line-height: 1.4;
}

/* Accounts Grid - 2 Columns Compact */
.accounts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .accounts-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

/* Account Card - Redesigned */
.account-grid-item {
  width: 100%;
  cursor: pointer;
}

.account-card {
  position: relative;
  width: 100%;
  padding: 20px;
  border: 1.5px solid #e8e8e8;
  border-radius: 10px;
  background: white;
  transition: all 0.2s ease;
  min-height: 200px;
  display: flex;
  flex-direction: column;
}

.account-card:hover {
  border-color: #0A146E;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.1);
}

.account-grid-item.selected .account-card {
  border-color: #0A146E;
  background: #f8f9ff;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.15);
}

.account-grid-item.negative-balance .account-card {
  border-color: #fee2e2;
}

.account-grid-item.negative-balance.selected .account-card {
  border-color: #ef4444;
  background: #fef2f2;
}

/* Selected Badge */
.selected-badge {
  position: absolute;
  top: -8px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #0A146E;
  color: white;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  z-index: 2;
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.2);
}

.selected-icon {
  font-size: 11px;
}

.selected-text {
  font-size: 10px;
}

/* Account Header */
.account-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.account-icon-wrapper {
  position: relative;
}

.account-icon-circle {
  width: 40px;
  height: 40px;
  background: #0A146E;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.account-grid-item.negative-balance .account-icon-circle {
  background: #ef4444;
}

.account-card-icon {
  color: white;
  font-size: 18px;
}

.account-info {
  flex: 1;
  min-width: 0;
}

.account-number {
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  margin-bottom: 6px;
  font-family: 'Courier New', 'Monaco', monospace;
  letter-spacing: 0.5px;
}

.account-grid-item.negative-balance .account-number {
  color: #374151;
}

.account-status {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.account-status-tag {
  font-size: 10px !important;
  font-weight: 700 !important;
  border: none !important;
  padding: 4px 8px !important;
  border-radius: 6px !important;
  margin: 0 !important;
  height: auto !important;
  line-height: 1.2 !important;
}

/* Account Balance */
.account-balance {
  margin: 12px 0;
  padding: 14px;
  background: #f8f9ff;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.account-grid-item.negative-balance .account-balance {
  background: #fef2f2;
  border-color: #fee2e2;
}

.balance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.balance-label {
  font-size: 12px;
  color: #666;
  font-weight: 600;
}

.balance-currency {
  font-size: 11px;
  font-weight: 700;
  color: #0A146E;
  background: #e0e7ff;
  padding: 3px 8px;
  border-radius: 12px;
}

.account-grid-item.negative-balance .balance-currency {
  background: #fee2e2;
  color: #dc2626;
}

.balance-amount {
  font-size: 20px;
  font-weight: 800;
  color: #10b981;
  display: flex;
  align-items: baseline;
  gap: 4px;
  line-height: 1.2;
}

.balance-amount.negative {
  color: #ef4444;
}

.negative-sign {
  font-size: 20px;
  font-weight: 800;
  color: #ef4444;
  margin-right: 2px;
}

/* Account Details */
.account-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 12px;
}

.account-detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: #f9fafb;
  border-radius: 6px;
  border: 1px solid #f3f4f6;
}

.account-grid-item.negative-balance .account-detail-item {
  background: #fef2f2;
  border-color: #fee2e2;
}

.detail-icon-wrapper {
  width: 28px;
  height: 28px;
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.account-grid-item.negative-balance .detail-icon-wrapper {
  background: #fee2e2;
}

.detail-icon {
  color: #0A146E;
  font-size: 12px;
}

.account-grid-item.negative-balance .detail-icon {
  color: #dc2626;
}

.detail-content {
  flex: 1;
  min-width: 0;
}

.detail-title {
  font-size: 12px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.detail-subtitle {
  font-size: 10px;
  color: #6b7280;
  font-weight: 500;
}

/* Account Count Indicator */
.account-count-indicator {
  text-align: center;
  padding: 8px;
  background: #f8f9ff;
  border-radius: 6px;
  border: 1px solid #e0e7ff;
  margin-top: 16px;
}

.account-count-text {
  font-size: 12px;
  font-weight: 600;
  color: #4f46e5;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 40px 20px;
  background: #fafafa;
  border-radius: 8px;
  margin: 20px 0;
}

.loading-text {
  margin-top: 12px;
  color: #666;
  font-size: 14px;
  font-weight: 500;
}

/* Error Alert */
.error-alert {
  margin: 20px auto;
  border-radius: 6px;
  border: 1px solid #feb2b2;
  background: #fef2f2;
  width: 100%;
}

/* Empty State */
.empty-state {
  padding: 40px 20px;
  background: #fafafa;
  border-radius: 8px;
  margin: 20px 0;
}

/* Action Buttons - Compact */
.action-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  width: 100%;
}

@media (max-width: 480px) {
  .action-buttons {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}

.cancel-btn {
  height: 42px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  border: 1px solid #d9d9d9;
  color: #666;
  background: white;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.cancel-btn:hover {
  border-color: #ff4d4f;
  color: #ff4d4f;
  background: #fff1f0;
}

.next-btn {
  height: 42px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  background: #0A146E;
  border: none;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: white;
}

.next-btn:hover:not(:disabled) {
  background: #1a2ba5;
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.2);
}

.next-btn:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
}

/* Animation */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.content-wrapper {
  animation: fadeIn 0.3s ease-out;
}

/* Print Styles */
@media print {
  .action-buttons,
  .search-btn {
    display: none !important;
  }
  
  .account-card {
    break-inside: avoid;
    border: 1px solid #000 !important;
    box-shadow: none !important;
  }
}
</style>