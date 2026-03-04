<template>
  <div class="edit-transfer-container">
    <a-spin :spinning="isLoading" size="large" tip="Loading transfer data...">
    <!-- Reuse the same progress bar and layout from create -->
    <div class="progress-bar-wrapper">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
    </div>

    <a-card class="transfer-card" :bordered="false">
      <template #title>
        <div class="card-header">
          <div class="header-icon-container">
            <edit-outlined class="header-icon" />
          </div>
          <div class="header-text">
            <h1>Edit International Money Transfer</h1>
            <p class="subtitle">Update transfer details for {{ transferId }}</p>
            <div class="edit-mode-badge">
              <a-tag color="orange">EDIT MODE</a-tag>
              <span class="sender-info" v-if="transferStore.step0.selectedAccount">
                Sender Account: {{ transferStore.step0.selectedAccount.ACC_FCC }}
              </span>
            </div>
          </div>
        </div>
      </template>

      <!-- Reuse the same steps design - เพิ่ม Step 0 -->
      <div class="custom-steps-container">
        <div class="custom-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            :class="['custom-step', 
                     currentStep === index ? 'active' : '',
                     currentStep > index ? 'completed' : '']"
          >
            <div class="step-connector" v-if="index < steps.length - 1">
              <div class="connector-line" :class="{ 'filled': currentStep > index }"></div>
            </div>
            <div class="step-circle">
              <div class="circle-inner">
                <component 
                  :is="step.icon" 
                  v-if="currentStep <= index"
                  class="step-icon"
                />
                <check-circle-filled 
                  v-else
                  class="step-icon completed-icon"
                />
              </div>
            </div>
            <div class="step-info">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-description">{{ step.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="step-content">
        <!-- Step 0: Select Sender Account (ใหม่สำหรับ Edit) -->
        <div v-show="currentStep === 0" class="step-panel">
          <div class="panel-header">
            <h2>Edit Sender Account</h2>
            <p>Update or confirm sender account information</p>
            <div v-if="hasStep0Data" class="current-sender-info">
              <a-tag color="blue">Current Sender Account: {{ originalTransferData?.SENDER_ACCOUNT_NO }}</a-tag>
            </div>
          </div>
          <Step0SenderAccount 
            :initial-data="prepareStep0Data()"
            mode="edit"
            @next="handleAccountSelected" 
            @cancel="handleCancel"
          />
        </div>

        <!-- Step 1: Bank Selection -->
        <div v-show="currentStep === 1" class="step-panel">
          <div class="panel-header">
            <h2>Edit Destination Bank</h2>
            <p>Update the recipient's bank in Vietnam</p>
          </div>
          <Step1BankSelection 
            :initial-data="step1Data"
            mode="edit"
            @next="handleBankSelected" 
            @back="currentStep = 0"
          />
        </div>

        <!-- Step 2: Account Verification -->
        <div v-show="currentStep === 2" class="step-panel">
          <div class="panel-header">
            <h2>Edit Recipient Account</h2>
            <p>Update beneficiary account details</p>
          </div>
          <Step2AccountVerification 
            :initial-data="step2Data"
            mode="edit"
            @next="handleAccountVerified" 
            @back="currentStep = 1"
          />
        </div>

        <!-- Step 3: Transfer Details -->
        <div v-show="currentStep === 3" class="step-panel">
          <div class="panel-header">
            <h2>Edit Transfer Information</h2>
            <p>Update sender details and transfer amount</p>
          </div>
          <Step3TransferForm 
            :initial-data="step3Data"
            :senderAccountData="transferStore.step0.selectedAccount"
            :customerInfo="transferStore.step0.customerInfo"
            mode="edit"
            @submit="handleSubmit" 
            @back="currentStep = 2"
          />
        </div>

        <!-- Step 4: Summary -->
        <div v-show="currentStep === 4" class="step-panel">
          <div class="panel-header">
            <h2>Review Changes</h2>
            <p>Please verify all updates before submission</p>
          </div>
          <TransferSummary 
            :original-data="originalTransferData"
            :updated-data="updatedData"
            :senderAccountData="transferStore.step0.selectedAccount"
            :customerInfo="transferStore.step0.customerInfo"
            mode="edit"
            @confirm="handleConfirm" 
            @back="currentStep = 3"
          />
        </div>
      </div>
    </a-card>

    <!-- Security Notice -->
    <!-- <div class="security-notice">
      <div class="notice-icon">
        <safety-outlined />
      </div>
      <div class="notice-content">
        <strong>Editing Transfer</strong>
        <span>All changes will require re-approval. Original data is preserved for audit.</span>
      </div>
    </div> -->
     </a-spin>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
dayjs.extend(customParseFormat)
import { 
  EditOutlined, 
  SafetyOutlined,
  CheckCircleFilled,
  BankFilled,
  SafetyCertificateFilled,
  DollarCircleFilled,
  FileDoneOutlined,
  UserOutlined
} from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import Step0SenderAccount from '../components/transfer/Step0SenderAccount.vue'
import Step1BankSelection from '../components/transfer/Step1BankSelection.vue'
import Step2AccountVerification from '../components/transfer/Step2AccountVerification.vue'
import Step3TransferForm from '../components/transfer/Step3TransferForm.vue'
import TransferSummary from '../components/transfer/TransferSummary.vue'

const router = useRouter()
const route = useRoute()
const transferStore = useTransferStore()

const transferId = ref('')
const currentStep = ref(0)
const originalTransferData = ref({})
const updatedData = ref({})
const isLoading = ref(false)

// 🔥 ใช้ ref แทน computed สำหรับ step data
const step0Data = ref({})
const step1Data = ref({})
const step2Data = ref({})
const step3Data = ref({})

const hasStep0Data = computed(() => {
  return transferStore.step0.selectedAccount && 
         Object.keys(transferStore.step0.selectedAccount).length > 0
})

const progressPercentage = computed(() => {
  return ((currentStep.value + 1) / steps.length) * 100
})

// ปรับ steps ให้มี 5 ขั้นตอน (เพิ่ม Step 0)
const steps = [
  { 
    title: 'Sender Account', 
    description: 'Update sender account',
    icon: UserOutlined
  },
  { 
    title: 'Edit Bank', 
    description: 'Update destination bank',
    icon: BankFilled
  },
  { 
    title: 'Edit Account', 
    description: 'Update recipient details',
    icon: SafetyCertificateFilled
  },
  { 
    title: 'Edit Details', 
    description: 'Update amount & info',
    icon: DollarCircleFilled
  },
  { 
    title: 'Review', 
    description: 'Confirm changes',
    icon: FileDoneOutlined
  }
]

onMounted(async () => {
  transferId.value = route.params.id
  await loadTransferData()
})

// เตรียมข้อมูลสำหรับ Step 0
const prepareStep0Data = () => {
  if (!originalTransferData.value) return {}
  
  // ถ้ามีข้อมูล sender account ใน original data
  if (originalTransferData.value.SENDER_ACCOUNT_NO || originalTransferData.value.SENDER_CIF) {
    return {
      cif: originalTransferData.value.SENDER_CIF || '',
      selectedAccount: {
        ACC_FCC: originalTransferData.value.SENDER_ACCOUNT_NO || '',
        FULLNAME: originalTransferData.value.SENDER_NAME || '',
        CCY: originalTransferData.value.SENDER_ACCOUNT_CURRENCY || 'LAK',
        ACY_AVL_BAL: originalTransferData.value.SENDER_ACCOUNT_BALANCE || 0,
        // ข้อมูลอื่นๆ จาก original data
        ...originalTransferData.value
      },
      customerInfo: {
        CIF_FCC: originalTransferData.value.SENDER_CIF || '',
        FULLNAME: originalTransferData.value.SENDER_NAME || '',
        DATE_OF_BIRTH: originalTransferData.value.SENDER_DOB || '',
        CI_NATIONALITY: originalTransferData.value.SENDER_NATIONALITY || 'LA',
        ADDRESS_LINE1: originalTransferData.value.SENDER_ADDRESS || '',
        TELEPHONE: originalTransferData.value.SENDER_NO || '',
        PASSPORT_NO: originalTransferData.value.SENDER_IDENTITY_TYPE === 'PP' ? 
                     originalTransferData.value.SENDER_IDENTITY_NO : ''
      }
    }
  }
  
  return {}
}

// เตรียมข้อมูลสำหรับ Step 3
const prepareStep3Data = (transferData) => {
  console.log('🔄 Preparing Step3 data from:', transferData)
  
  const parseDateForForm = (dateValue) => {
    if (!dateValue) return undefined;
    
    try {
      // ถ้าเป็น Day.js object อยู่แล้ว
      if (dateValue && typeof dateValue === 'object' && dateValue.format && typeof dateValue.format === 'function') {
        return dateValue;
      }
      
      // ถ้าเป็น string ในรูปแบบ "YYYY-MM-DD" (จาก API)
      if (typeof dateValue === 'string') {
        const parsed = dayjs(dateValue, "YYYY-MM-DD", true);
        if (parsed.isValid()) {
          console.log('✅ Parsed date successfully:', parsed.format('YYYY-MM-DD'));
          return parsed;
        }
      }
      
      // ลองแปลงแบบทั่วไป
      const parsed = dayjs(dateValue);
      if (parsed.isValid()) {
        console.log('✅ Parsed date (fallback):', parsed.format('YYYY-MM-DD'));
        return parsed;
      }
      
      console.warn("⚠️ Invalid date:", dateValue);
      return undefined;
    } catch (error) {
      console.error("❌ Failed to parse SENDER_DOB:", dateValue, error);
      return undefined;
    }
  };
  
  const result = {
    SENDER_NAME: transferData.SENDER_NAME || '',
    SENDER_NATIONALITY: transferData.SENDER_NATIONALITY || 'LA',
    SENDER_IDENTITY_TYPE: transferData.SENDER_IDENTITY_TYPE || 'PP',
    SENDER_IDENTITY_NO: transferData.SENDER_IDENTITY_NO || '',
    SENDER_DOB: parseDateForForm(transferData.SENDER_DOB),
    SENDER_NO: transferData.SENDER_NO || '',
    SENDER_ADDRESS: transferData.SENDER_ADDRESS || '',
    SENDING_AMOUNT: transferData.SENDING_AMOUNT ? parseFloat(transferData.SENDING_AMOUNT) : undefined,
    SENDING_CURRENCY: transferData.SENDING_CURRENCY || 'EUR',
    PAYOUT_AMOUNT: transferData.PAYOUT_AMOUNT ? parseFloat(transferData.PAYOUT_AMOUNT) : undefined,
    PAYOUT_CURRENCY: transferData.PAYOUT_CURRENCY || 'VND',
    FX_RATE: transferData.FX_RATE ? parseFloat(transferData.FX_RATE) : undefined,
    CHARGE: transferData.CHARGE ? parseFloat(transferData.CHARGE) : 0,
    PURPOSE: transferData.PURPOSE || '12335',
    SERVICE: transferData.SERVICE || '2',
    REMARK: transferData.REMARK || ''
  }
  
  console.log('✅ Step3 data prepared:', result);
  console.log('📅 SENDER_DOB type:', typeof result.SENDER_DOB, result.SENDER_DOB);
  
  return result;
}

async function loadTransferData() {
  try {
    isLoading.value = true
    console.log('🔄 Loading transfer data for:', transferId.value)
    
    const transferData = await transferStore.getTransferById(transferId.value)
    console.log('📦 Raw API response:', transferData)
    
    originalTransferData.value = { ...transferData }
    
    // 🔥 เตรียมข้อมูลสำหรับ Step 0
    step0Data.value = prepareStep0Data()
    
    // โหลดข้อมูล Step 0 ลง store ถ้ามี
    if (step0Data.value.cif) {
      transferStore.saveStep0({
        cif: step0Data.value.cif,
        selectedAccount: step0Data.value.selectedAccount,
        customerInfo: step0Data.value.customerInfo
      })
      console.log('✅ Step 0 data loaded to store')
    }

    // 🔥 เตรียมข้อมูลสำหรับ step 1
    step1Data.value = {
      SEND_COUNTRY: transferData.SEND_COUNTRY || 'LA',
      RECEIVE_COUNTRY: transferData.RECEIVE_COUNTRY || 'VN',
      BANK_CODE: transferData.BANK_CODE || '',
      BANK_NAME: transferData.BANK_NAME || ''
    }

    // 🔥 เตรียมข้อมูลสำหรับ step 2
    step2Data.value = {
      ACCOUNT_NO: transferData.ACCOUNT_NO || '',
      ACCOUNT_NAME: transferData.ACCOUNT_NAME || '',
      ACCOUNT_CURRENCY: transferData.ACCOUNT_CURRENCY || 'VND',
      BANK_CODE: transferData.BANK_CODE || '',
      BANK_NAME: transferData.BANK_NAME || '',
      BENEFICIARY_ADDRESS: transferData.BENEFICIARY_ADDRESS || '',
      BENEFICIARY_IDENTITY_TYPE: transferData.BENEFICIARY_IDENTITY_TYPE || '',
      BENEFICIARY_IDENTITY_NO: transferData.BENEFICIARY_IDENTITY_NO || '',
      BENEFICIARY_CONTACT_NUMBER: transferData.BENEFICIARY_CONTACT_NUMBER || ''
    }

    // 🔥 เตรียมข้อมูลสำหรับ Step 3 โดยเฉพาะ
    step3Data.value = prepareStep3Data(transferData)

    console.log('✅ Prepared step data:')
    console.log('Step0:', step0Data.value)
    console.log('Step1:', step1Data.value)
    console.log('Step2:', step2Data.value) 
    console.log('Step3:', step3Data.value)

    // โหลดข้อมูลลง store
    transferStore.loadStepData(1, step1Data.value)
    transferStore.loadStepData(2, step2Data.value)
    transferStore.loadStepData(3, step3Data.value)
    
    // ตั้งค่า currentStep เริ่มต้น
    currentStep.value = 0 // เริ่มที่ Step 0 สำหรับ Edit
    
    message.success('Transfer data loaded successfully')
  } catch (error) {
    console.error('❌ Failed to load transfer data:', error)
    message.error('Failed to load transfer data: ' + error.message)
    router.push('/transfer/list')
  } finally {
    isLoading.value = false
  }
}

// 🔥 Watch สำหรับตรวจสอบเมื่อ store ถูกอัพเดท
watch(
  () => transferStore.step3,
  (newStep3) => {
    console.log('👀 Store step3 updated:', newStep3)
    // อัพเดท step3Data ถ้าจำเป็น
    if (Object.keys(newStep3).length > 0) {
      step3Data.value = { ...newStep3 }
    }
  },
  { deep: true, immediate: true }
)

// 🔥 Watch สำหรับ step0 data
watch(
  () => transferStore.step0,
  (newStep0) => {
    console.log('👀 Store step0 updated:', newStep0)
    if (Object.keys(newStep0).length > 0) {
      step0Data.value = { ...newStep0 }
    }
  },
  { deep: true, immediate: true }
)

// Step 0 Handler สำหรับ Edit
function handleAccountSelected(accountData) {
  console.log('✅ Step0 (Edit): Account selected:', accountData)
  
  transferStore.saveStep0({
    cif: accountData.cif,
    selectedAccount: accountData.selectedAccount,
    customerInfo: accountData.customerInfo
  })
  
  // Track changes
  if (originalTransferData.value.SENDER_CIF !== accountData.cif) {
    updatedData.value = {
      ...updatedData.value,
      SENDER_CIF: accountData.cif,
      SENDER_ACCOUNT_NO: accountData.selectedAccount?.ACC_FCC,
      SENDER_NAME: accountData.customerInfo?.FULLNAME
    }
  }
  
  currentStep.value = 1
}

function handleBankSelected(bankData) {
  const newStep1Data = {
    SEND_COUNTRY: "LA",       
    RECEIVE_COUNTRY: "VN", 
    BANK_CODE: bankData.code
  }
  
  transferStore.saveStep1(newStep1Data)
  step1Data.value = newStep1Data
  
  // Track changes
  if (originalTransferData.value.BANK_CODE !== bankData.code) {
    updatedData.value = {
      ...updatedData.value,
      BANK_CODE: bankData.code
    }
  }
  
  currentStep.value = 2
}

function handleAccountVerified(accountData) {
  const newStep2Data = {
    ACCOUNT_NO: accountData.accountNo,
    ACCOUNT_NAME: accountData.accountName,
    ACCOUNT_CURRENCY: "VND",
    BENEFICIARY_ADDRESS: accountData.address || '',
    BENEFICIARY_IDENTITY_TYPE: accountData.idType || '',
    BENEFICIARY_IDENTITY_NO: accountData.idNo || '',
    BENEFICIARY_CONTACT_NUMBER: accountData.phone || ''
  }
  
  transferStore.saveStep2(newStep2Data)
  step2Data.value = newStep2Data
  
  // Track changes
  if (originalTransferData.value.ACCOUNT_NO !== accountData.accountNo) {
    updatedData.value = {
      ...updatedData.value,
      ACCOUNT_NO: accountData.accountNo,
      ACCOUNT_NAME: accountData.accountName
    }
  }
  
  currentStep.value = 3
}

function handleSubmit(formData) {
  console.log('📝 Step3 (Edit): Form submitted:', formData)
  
  transferStore.saveStep3(formData)
  step3Data.value = { ...formData }
  
  // Track changes - เปรียบเทียบกับ original
  const changes = {}
  
  Object.keys(formData).forEach(key => {
    if (JSON.stringify(originalTransferData.value[key]) !== JSON.stringify(formData[key])) {
      changes[key] = formData[key]
    }
  })
  
  if (Object.keys(changes).length > 0) {
    updatedData.value = {
      ...updatedData.value,
      ...changes
    }
  }
  
  console.log("===== EDIT MODE - UPDATED DATA =====")
  console.log("Original:", JSON.stringify(originalTransferData.value, null, 2))
  console.log("Updated:", JSON.stringify(updatedData.value, null, 2))
  console.log("Step3 Data:", JSON.stringify(step3Data.value, null, 2))
  console.log("=====================================")
  
  currentStep.value = 4
}

// ใน EditTransferView.vue
async function handleConfirm() {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    const username = `${user.EMPNAME || 'TELLER'}${user.BRN_CODE ? ' (' + user.BRN_CODE + ')' : ''}`

    // 🔧 ฟังก์ชันช่วยแปลงวันที่
    const formatDateForBackend = (dateValue) => {
      if (!dateValue) return undefined;
      
      try {
        // ถ้าเป็น Day.js object (มี method format)
        if (dateValue && typeof dateValue === 'object' && dateValue.format && typeof dateValue.format === 'function') {
          return dateValue.format('YYYY-MM-DD');
        }
        
        // ถ้าเป็น string อยู่แล้วในรูปแบบ YYYY-MM-DD
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
          return dateValue;
        }
        
        // ลองแปลงเป็น Day.js
        const dayjs = require('dayjs');
        return dayjs(dateValue).format('YYYY-MM-DD');
      } catch (error) {
        console.warn('⚠️ Failed to format date for backend:', dateValue, error);
        return undefined;
      }
    };

    // 🔧 ฟังก์ชันแปลงค่า number เป็น string
    const formatNumberForBackend = (numValue) => {
      if (numValue === undefined || numValue === null) return '';
      return String(numValue);
    };
    
    const finalPayload = {
      // Step 0 Data (ใหม่)
      SENDER_CIF: transferStore.step0.cif || '',
      SENDER_ACCOUNT_NO: transferStore.step0.selectedAccount?.ACC_FCC || '',
      SENDER_ACCOUNT_NAME: transferStore.step0.customerInfo?.FULLNAME || '',
      SENDER_ACCOUNT_CURRENCY: transferStore.step0.selectedAccount?.CCY || '',
      SENDER_ACCOUNT_BALANCE: transferStore.step0.selectedAccount?.ACY_AVL_BAL || 0,
      
      // Step 1
      SEND_COUNTRY: transferStore.step1.SEND_COUNTRY || "LA",
      RECEIVE_COUNTRY: transferStore.step1.RECEIVE_COUNTRY || "VN",
      BANK_CODE: transferStore.step1.BANK_CODE,
      
      // Step 2  
      ACCOUNT_NO: transferStore.step2.ACCOUNT_NO,
      ACCOUNT_NAME: transferStore.step2.ACCOUNT_NAME,
      ACCOUNT_CURRENCY: transferStore.step2.ACCOUNT_CURRENCY || "VND",
      BENEFICIARY_ADDRESS: transferStore.step2.BENEFICIARY_ADDRESS || "",
      BENEFICIARY_IDENTITY_TYPE: transferStore.step2.BENEFICIARY_IDENTITY_TYPE || "",
      BENEFICIARY_IDENTITY_NO: transferStore.step2.BENEFICIARY_IDENTITY_NO || "",
      BENEFICIARY_CONTACT_NUMBER: transferStore.step2.BENEFICIARY_CONTACT_NUMBER || "",
      
      // Step 3 - แก้ไขตรงนี้
      SENDER_NAME: transferStore.step3.SENDER_NAME,
      SENDER_ADDRESS: transferStore.step3.SENDER_ADDRESS || "",
      SENDER_IDENTITY_TYPE: transferStore.step3.SENDER_IDENTITY_TYPE,
      SENDER_IDENTITY_NO: transferStore.step3.SENDER_IDENTITY_NO,
      SENDER_NATIONALITY: transferStore.step3.SENDER_NATIONALITY,
      SENDER_DOB: formatDateForBackend(transferStore.step3.SENDER_DOB), // ใช้ฟังก์ชันใหม่
      SENDER_NO: transferStore.step3.SENDER_NO || "",
      SENDING_CURRENCY: transferStore.step3.SENDING_CURRENCY,
      SENDING_AMOUNT: formatNumberForBackend(transferStore.step3.SENDING_AMOUNT),
      PAYOUT_AMOUNT: formatNumberForBackend(transferStore.step3.PAYOUT_AMOUNT),
      PAYOUT_CURRENCY: transferStore.step3.PAYOUT_CURRENCY,
      FX_RATE: formatNumberForBackend(transferStore.step3.FX_RATE),
      CHARGE: formatNumberForBackend(transferStore.step3.CHARGE),
      REMARK: transferStore.step3.REMARK || "",
      PURPOSE: transferStore.step3.PURPOSE,
      SERVICE: transferStore.step3.SERVICE,
      
      // System fields
      REQ_ORIGIN: "COUNTER",
      REQ_STATUS: "PENDING",
      CREATE_BY: username,
      UPDATED_BY: username,
      UPDATE_ORIGIN: "EDIT_FORM"
    }

    console.log("===== FINAL UPDATE PAYLOAD =====")
    console.log("Transfer ID (transaction_ref):", transferId.value)
    console.log("Step 0 Data in payload:", {
      SENDER_CIF: finalPayload.SENDER_CIF,
      SENDER_ACCOUNT_NO: finalPayload.SENDER_ACCOUNT_NO,
      SENDER_ACCOUNT_NAME: finalPayload.SENDER_ACCOUNT_NAME
    })
    console.log("SENDER_DOB in payload:", finalPayload.SENDER_DOB, "Type:", typeof finalPayload.SENDER_DOB)
    console.log("Payload:", JSON.stringify(finalPayload, null, 2))

    // 🔥 ตรวจสอบ required fields
    const requiredFields = [
      'SENDER_NAME', 'SENDING_AMOUNT', 'FX_RATE', 
      'ACCOUNT_NO', 'BANK_CODE', 'SENDING_CURRENCY'
    ]
    
    const missingFields = requiredFields.filter(field => !finalPayload[field])
    
    if (missingFields.length > 0) {
      message.error(`Missing required fields: ${missingFields.join(', ')}`)
      return
    }

    // 🔥 ส่ง request
    await transferStore.updateTransfer(transferId.value, finalPayload)
    message.success('Transfer updated successfully and pending re-approval')
    
    // 🔥 รีเซ็ต store และ redirect
    transferStore.resetDraft()
    router.push('/transfer/pending')
    
  } catch (error) {
    console.error('❌ Update failed:', error)
    
    let userMessage = 'Failed to update transfer'
    
    if (error.message.includes('404')) {
      userMessage += ' - API endpoint not found. Please check the server URL.'
    } else if (error.message.includes('400')) {
      userMessage += ' - Invalid request data. Please check all fields.'
    } else if (error.message.includes('network')) {
      userMessage += ' - Network error. Please check your connection.'
    } else {
      userMessage += ': ' + error.message
    }
    
    message.error(userMessage)
  }
}

function handleCancel() {
  if (confirm('Are you sure you want to cancel editing? All changes will be lost.')) {
    transferStore.resetDraft()
    router.push('/transfer/list')
  }
}
</script>

<style scoped>
/* ===== MAIN CONTAINER ===== */
.edit-transfer-container {
  padding: 0;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #fffaf0 0%, #ffe7ba 100%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ===== PROGRESS BAR ===== */
.progress-bar-wrapper {
  position: sticky;
  top: 0;
  z-index: 100;
  background: white;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.progress-bar {
  height: 3px;
  background: #e5e7eb;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #fa8c16 0%, #faad14 100%);
  transition: width 0.4s ease;
}

/* ===== CARD STYLE ===== */
.transfer-card {
  border-radius: 18px;
  padding: 10px 15px;
  background: white;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}

/* ===== CARD HEADER ===== */
.card-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 5px 0;
  position: relative;
}

.header-icon-container {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #fa8c16 0%, #faad14 100%);
  border-radius: 14px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.header-icon {
  font-size: 26px;
  color: white;
}

.header-text {
  flex: 1;
}

.header-text h1 {
  margin: 0;
  font-size: 28px;
  color: #d46b08;
  font-weight: 700;
}

.header-text .subtitle {
  font-size: 14px;
  margin-top: 3px;
  color: #ad6800;
}

.edit-mode-badge {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.edit-mode-badge .ant-tag {
  font-weight: 700;
  font-size: 12px;
  padding: 2px 10px;
}

.sender-info {
  font-size: 13px;
  color: #0A146E;
  font-weight: 600;
  background: #f0f2ff;
  padding: 4px 12px;
  border-radius: 8px;
}

.current-sender-info {
  margin-top: 12px;
  display: flex;
  justify-content: center;
}

.current-sender-info .ant-tag {
  font-weight: 600;
  font-size: 13px;
  padding: 4px 12px;
}

/* ===== CUSTOM STEPS ===== */
.custom-steps-container {
  padding: 20px 0 10px 0;
}

.custom-steps {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.custom-step {
  flex: 1;
  text-align: center;
  position: relative;
}

.custom-step.active .step-circle {
  border: 3px solid #fa8c16;
  background: #fff7e6;
}

.custom-step.completed .step-circle {
  background: #fa8c16;
  border-color: #fa8c16;
}

.step-circle {
  width: 50px;
  height: 50px;
  background: #ffe7ba;
  border: 3px solid #ffd591;
  border-radius: 50%;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: center;
}

.circle-inner {
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-icon {
  font-size: 22px;
  color: #d46b08;
}

.completed-icon {
  color: white;
  font-size: 26px;
}

.step-info {
  margin-top: 8px;
}

.step-title {
  font-size: 14px;
  font-weight: 600;
  color: #d46b08;
}

.step-description {
  font-size: 12px;
  color: #ad6800;
}

/* ===== STEP CONNECTOR ===== */
.step-connector {
  position: absolute;
  top: 25px;
  left: calc(50% + 30px);
  width: calc(100% - 60px);
}

.connector-line {
  width: 100%;
  height: 3px;
  background: #ffd591;
}

.connector-line.filled {
  background: #fa8c16;
}

/* ===== STEP PANEL ===== */
.step-content {
  padding: 20px 0;
}

.step-panel {
  animation: slideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.panel-header {
  margin-bottom: 20px;
  text-align: center;
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 1px solid rgba(10, 20, 110, 0.08);
}

.panel-header h2 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
  letter-spacing: -0.2px;
}

.panel-header p {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}
/* ===== SECURITY NOTICE ===== */
.security-notice {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 35px;
  padding: 18px;
  background: linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%);
  border: 1px solid #fa8c16;
  border-radius: 14px;
}

.notice-icon {
  font-size: 26px;
  color: #fa8c16;
}

.notice-content strong {
  color: #d46b08;
  font-size: 16px;
}

.notice-content span {
  display: block;
  font-size: 13px;
  color: #ad6800;
}

/* Responsive */
@media (max-width: 768px) {
  .custom-steps {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .custom-step {
    flex-direction: row;
    align-items: center;
    text-align: left;
  }
  
  .step-circle {
    margin: 0 12px 0 0;
    width: 40px;
    height: 40px;
  }
  
  .step-connector {
    display: none;
  }
  
  .header-text h1 {
    font-size: 22px;
  }
  
  .edit-mode-badge {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .header-text h1 {
    font-size: 20px;
  }
  
  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .edit-mode-badge {
    align-items: center;
  }
}
</style>