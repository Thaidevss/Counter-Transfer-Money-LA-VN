import { defineStore } from 'pinia'
import { ref, computed  } from 'vue'
import { transferService } from '../services/transferService'

export const useTransferStore = defineStore('transfer', () => {
  // Steps data
  const step1 = ref({})   // SEND_COUNTRY, RECEIVE_COUNTRY, BANK_CODE
  const step2 = ref({})   // ACCOUNT_NO, ACCOUNT_NAME, BENEFICIARY...
  const step3 = ref({})   // Sender info, amount, fx, remark, purpose

  // Step controller
  const currentStep = ref(0)

  // Transfer list + status
  const transfers = ref([])
  const loading = ref(false)
  const verifying = ref(false)
  const error = ref(null)

  const rejectModalVisible = ref(false)
  const rejectReason = ref('')

  // -----------------------------
  // STEP SAVE FUNCTIONS
  // -----------------------------
  const saveStep1 = (data) => {
    step1.value = data
  }

  const saveStep2 = (data) => {
    step2.value = data
  }

  const saveStep3 = (data) => {
    step3.value = data
  }

  const setCurrentStep = (step) => {
    currentStep.value = step
  }

  // Reset steps
  const resetDraft = () => {
    step1.value = {}
    step2.value = {}
    step3.value = {}
    currentStep.value = 0
  }

  // -----------------------------
  // VERIFY ACCOUNT
  // -----------------------------
  const verifyAccount = async (accountData) => {
    try {
      verifying.value = true
      error.value = null
      
      const result = await transferService.verifyAccount(accountData)

      // ถ้า API ส่ง txToken กลับมาแล้วต้องใช้ต่อก็เก็บไว้
      if (result.txToken) {
        step2.value.TX_TOKEN = result.txToken
      }
      
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      verifying.value = false
    }
  }

  // -----------------------------
  // CREATE TRANSFER
  // -----------------------------
  const createTransfer = async (payload) => {
    try {
      loading.value = true
      error.value = null

      const response = await transferService.createTransfer(payload)

      // บันทึกลงรายการ
      transfers.value.unshift({
        ...payload,
        ...response
      })

      resetDraft()
      return response
    } catch (err) {
      error.value = err.message
      throw new Error('Failed to create transfer: ' + err.message)
    } finally {
      loading.value = false
    }
  }

  // -----------------------------
  // UPDATE TRANSFER
  // -----------------------------
  // const updateTransfer = async (id, payload) => {
  //   try {
  //     loading.value = true
  //     error.value = null

  //     const response = await transferService.updateTransfer(id, payload)

  //     // อัพเดทรายการใน list
  //     const index = transfers.value.findIndex(t => t.TRANSACTION_REF === id || t.id === id)
  //     if (index !== -1) {
  //       transfers.value[index] = {
  //         ...transfers.value[index],
  //         ...payload,
  //         ...response,
  //         UPDATED_AT: new Date().toISOString()
  //       }
  //     }

  //     return response
  //   } catch (err) {
  //     error.value = err.message
  //     throw new Error('Failed to update transfer: ' + err.message)
  //   } finally {
  //     loading.value = false
  //   }
  // }

  // ใน transferStore.js
// ใน transferStore.js
const updateTransfer = async (id, payload) => {
  try {
    loading.value = true
    error.value = null

    console.log('🔄 Store: Updating transfer', id)
    console.log('📦 Store: Update payload', payload)

    // 🔥 ใช้ API จริงเท่านั้น
    console.log('🚀 Using real API for update')
    const response = await transferService.updateTransfer(id, payload)

    console.log('✅ Store: Update response received', response)

    // 🔥 อัพเดทรายการใน local list
    const index = transfers.value.findIndex(t => 
      t.TRANSACTION_REF === id || 
      t.id === id ||
      t._id === id ||
      t.transaction_ref === id
    )
    
    if (index !== -1) {
      // อัพเดทรายการที่มีอยู่
      transfers.value[index] = {
        ...transfers.value[index],
        ...payload,
        ...(response.data || response),
        UPDATED_AT: new Date().toISOString(),
        UPDATED_BY: 'TELLER',
        REQ_STATUS: "PENDING" // อัพเดทสถานะหลังแก้ไข
      }
      console.log('✅ Store: Updated existing transfer in list')
    } else {
      // เพิ่มรายการใหม่ถ้าไม่พบ
      console.warn('⚠️ Store: Transfer not found in local list, adding new entry')
      transfers.value.unshift({
        TRANSACTION_REF: id,
        transaction_ref: id,
        ...payload,
        ...(response.data || response),
        CREATED_AT: new Date().toISOString(),
        UPDATED_AT: new Date().toISOString(),
        CREATE_BY: 'TELLER',
        UPDATED_BY: 'TELLER',
        REQ_STATUS: "PENDING"
      })
    }

    // 🔥 รีเซ็ต draft data หลังอัพเดทสำเร็จ
    resetDraft()
    console.log('✅ Store: Draft data reset after successful update')
    
    return response
    
  } catch (err) {
    error.value = err.message
    console.error('❌ Store: Update transfer failed:', err)
    
    // 🔥 ไม่รีเซ็ต draft data ถ้าอัพเดทล้มเหลว (ให้ user สามารถแก้ไขใหม่ได้)
    console.log('⚠️ Store: Keeping draft data for retry')
    
    throw new Error('Failed to update transfer: ' + err.message)
  } finally {
    loading.value = false
  }
}

  // -----------------------------
  // GET TRANSFER BY ID
  // -----------------------------
  const getTransferById = async (id) => {
    try {
      loading.value = true
      error.value = null

      const response = await transferService.getTransferById(id)
      return response
    } catch (err) {
      error.value = err.message
      throw new Error('Failed to fetch transfer: ' + err.message)
    } finally {
      loading.value = false
    }
  }

  // -----------------------------
  // FETCH TRANSFER LIST
  // -----------------------------
  const fetchTransfers = async (status) => {
    try {
      loading.value = true
      error.value = null

      const response = await transferService.getTransferList(status)
      transfers.value = response.data || []
      
      return transfers.value
    } catch (err) {
      error.value = err.message
      console.warn('API error:', err)
      return transfers.value
    } finally {
      loading.value = false
    }
  }


const deleteTransfers = async (id) => {
  console.log('delete', id);
  
  try {
    loading.value = true
    error.value = null

    console.log('🗑 Deleting transfer:', id)

    // 🔥 เรียก API ของคุณ
    const response = await transferService.deleteTransfer(id)

    console.log('✅ API Delete Response:', response)

    // 🔥 ลบออกจาก local list
    transfers.value = transfers.value.filter(t => {
      return !(
        t.TRANSACTION_REF === id ||
        t.transaction_ref === id ||
        t.id === id ||
        t._id === id
      )
    })

    console.log('🧹 Removed transfer from local store list')

    return response

  } catch (err) {
    error.value = err.message
    console.error('❌ Delete failed:', err)
    throw new Error('Failed to delete transfer: ' + err.message)
  } finally {
    loading.value = false
  }
}

const loadTransferForEdit = (transferData) => {
  console.log('📥 Loading transfer data into store for editing:', transferData)
  
  // Step 1 Data
  step1.value = {
    SEND_COUNTRY: transferData.SEND_COUNTRY || 'LA',
    RECEIVE_COUNTRY: transferData.RECEIVE_COUNTRY || 'VN',
    BANK_CODE: transferData.BANK_CODE || '',
    BANK_NAME: transferData.BANK_NAME || ''
  }

  // Step 2 Data
  step2.value = {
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

  // Step 3 Data
  step3.value = {
    SENDER_NAME: transferData.SENDER_NAME || '',
    SENDER_NATIONALITY: transferData.SENDER_NATIONALITY || 'LA',
    SENDER_IDENTITY_TYPE: transferData.SENDER_IDENTITY_TYPE || 'PP',
    SENDER_IDENTITY_NO: transferData.SENDER_IDENTITY_NO || '',
    SENDER_DOB: transferData.SENDER_DOB || undefined,
    SENDER_NO: transferData.SENDER_NO || '',
    SENDER_ADDRESS: transferData.SENDER_ADDRESS || '',
    SENDING_AMOUNT: transferData.SENDING_AMOUNT || undefined,
    SENDING_CURRENCY: transferData.SENDING_CURRENCY || 'EUR',
    PAYOUT_AMOUNT: transferData.PAYOUT_AMOUNT || undefined,
    PAYOUT_CURRENCY: transferData.PAYOUT_CURRENCY || 'VND',
    FX_RATE: transferData.FX_RATE || undefined,
    CHARGE: transferData.CHARGE !== undefined ? transferData.CHARGE : 0,
    PURPOSE: transferData.PURPOSE || '12335',
    SERVICE: transferData.SERVICE || '2',
    REMARK: transferData.REMARK || ''
  }

  console.log('✅ Store loaded for editing:')
  console.log('Step1:', step1.value)
  console.log('Step2:', step2.value)
  console.log('Step3:', step3.value)
}

const getStepData = (step) => {
  switch(step) {
    case 1: return { ...step1.value }
    case 2: return { ...step2.value }
    case 3: return { ...step3.value }
    default: return {}
  }
}

const hasDraftData = computed(() => {
  return Object.keys(step1.value).length > 0 || 
         Object.keys(step2.value).length > 0 || 
         Object.keys(step3.value).length > 0
})

const loadStepData = (step, data) => {
  switch(step) {
    case 1:
      step1.value = { ...data }
      break
    case 2:
      step2.value = { ...data }
      break
    case 3:
      step3.value = { ...data }
      break
    default:
      console.warn('Invalid step number:', step)
  }
}

// 🔥 APPROVE LEVEL 1
const approveLevel1 = async (transactionRef) => {
  try {
    loading.value = true
    error.value = null

    console.log('🟢 Store: Approving Level 1 for:', transactionRef)

    // เรียก API จริง
    const response = await transferService.approveLevel1(transactionRef)

    // อัพเดทสถานะใน local store
    const index = transfers.value.findIndex(t => 
      t.TRANSACTION_REF === transactionRef || 
      t.transaction_ref === transactionRef
    )
    
    if (index !== -1) {
      transfers.value[index] = {
        ...transfers.value[index],
        status: 'authorized_level1',
        AUTHORIZED_LEVEL1_BY: transferService.getCurrentUser(),
        AUTHORIZED_LEVEL1_AT: new Date().toISOString(),
        UPDATED_AT: new Date().toISOString()
      }
      console.log('✅ Store: Updated transfer status to authorized_level1')
    }

    return response

  } catch (err) {
    error.value = err.message
    console.error('❌ Store: Approve Level 1 failed:', err)
    
    // แทนที่จะสร้าง Error ใหม่ ให้ส่ง error เดิมไป
    // หรือเพิ่มข้อมูล API response เข้าไปใน error
    
    if (err.apiResponse) {
      // ถ้า error มี apiResponse property
      throw err;
    } else if (err.response?.data) {
      // สร้าง error ใหม่ที่มีข้อมูล API response
      const apiError = new Error(err.message);
      apiError.apiResponse = err.response.data;
      throw apiError;
    } else {
      // ส่ง error เดิมไป
      throw err;
    }
  } finally {
    loading.value = false
  }
}

// 🔥 APPROVE LEVEL 2
const approveLevel2 = async (transactionRef) => {
  try {
    loading.value = true
    error.value = null

    console.log('🟢 Store: Approving Level 2 for:', transactionRef)

    // เรียก API จริง
    const response = await transferService.approveLevel2(transactionRef)

    // อัพเดทสถานะใน local store
    const index = transfers.value.findIndex(t => 
      t.TRANSACTION_REF === transactionRef || 
      t.transaction_ref === transactionRef
    )
    
    if (index !== -1) {
      transfers.value[index] = {
        ...transfers.value[index],
        status: 'authorized_level2',
        AUTHORIZED_LEVEL2_BY: transferService.getCurrentUser(),
        AUTHORIZED_LEVEL2_AT: new Date().toISOString(),
        UPDATED_AT: new Date().toISOString()
      }
      console.log('✅ Store: Updated transfer status to authorized_level2')
    }

    return response

  } catch (err) {
    error.value = err.message
    console.error('❌ Store: Approve Level 2 failed:', err)
    
    // ตรวจสอบว่า error มีข้อมูล API response หรือไม่
    console.log('🔍 Store: Error object properties:', Object.keys(err))
    console.log('🔍 Store: err.apiResponse:', err.apiResponse)
    console.log('🔍 Store: err.response?.data:', err.response?.data)
    
    // ถ้า error มีข้อมูล API response ให้ส่งไปด้วย
    if (err.apiResponse) {
      console.log('✅ Store: Found apiResponse in error:', err.apiResponse)
      throw err; // ส่ง error เดิมไปเลย
    } 
    // หรือถ้ามี response.data
    else if (err.response?.data) {
      console.log('✅ Store: Found response.data in error:', err.response.data)
      const apiError = new Error(err.message);
      apiError.apiResponse = err.response.data;
      throw apiError;
    }
    // หรือถ้ามี data property โดยตรง
    else if (err.data) {
      console.log('✅ Store: Found data property in error:', err.data)
      const apiError = new Error(err.message);
      apiError.apiResponse = err.data;
      throw apiError;
    }
    // ส่ง error เดิม
    else {
      throw err;
    }
  } finally {
    loading.value = false
  }
}

  const rejectTransfer = async (transactionRef, reason) => {
    try {
      loading.value = true
      error.value = null

      console.log('🔴 Store: Rejecting transfer:', transactionRef)

      // เรียก API จริง
      const response = await transferService.rejectTransfer(transactionRef, reason)

      // อัพเดทสถานะใน local store
      const index = transfers.value.findIndex(t => 
        t.TRANSACTION_REF === transactionRef || 
        t.transaction_ref === transactionRef
      )
      
      if (index !== -1) {
        transfers.value[index] = {
          ...transfers.value[index],
          status: 'rejected',
          REQ_STATUS: 'REJECTED',
          REJECTED_BY: transferService.getCurrentUser(),
          REJECTED_AT: new Date().toISOString(),
          REJECT_REASON: reason,
          UPDATED_AT: new Date().toISOString()
        }
        console.log('✅ Store: Updated transfer status to rejected')
      }

      return response

    } catch (err) {
      error.value = err.message
      console.error('❌ Store: Reject failed:', err)
      throw new Error('Failed to reject transfer: ' + err.message)
    } finally {
      loading.value = false
    }
  }
  

  const clearError = () => {
    error.value = null
  }

  return {
    // State
    step1,
    step2,
    step3,
    currentStep,
    transfers,
    loading,
    verifying,
    error,

    // Actions
    saveStep1,
    saveStep2,
    saveStep3,
    setCurrentStep,
    resetDraft,
    verifyAccount,
    createTransfer,
    updateTransfer,
    getTransferById,
    fetchTransfers,
    loadTransferForEdit,
    clearError,
    getStepData,
    hasDraftData,
    loadStepData,
    deleteTransfers,
    approveLevel1,
    approveLevel2,
    rejectTransfer
  }
})