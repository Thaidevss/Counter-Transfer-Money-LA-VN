import { api } from './api'

export const transactionService = {
   async getTransferList(status) {
    try {
      const params = status ? { status } : {};
      const response = await api.get("/transfer", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching transfers:", error);
      throw error;
    }
  },

  async getTransaction() {
    try {
      const response = await api.get("/transfer/") 
      // สมมติ API คืน data ในรูปแบบ { data: [...] }
      if (response.data && response.data.data) {
        return response.data.data.map(tx => ({
          id: tx.TRANSACTION_REF,
          referenceNo: tx.TRANSACTION_REF,
          senderName: tx.SENDER_NAME,
          senderAddress: tx.SENDER_ADDRESS,
          senderIdentityNo: tx.SENDER_IDENTITY_NO,
          senderIdentityType: tx.SENDER_IDENTITY_TYPE,
          senderNationality: tx.SENDER_NATIONALITY,
          senderDob: tx.SENDER_DOB,
          senderNo: tx.SENDER_NO,
          accountName: tx.ACCOUNT_NAME,
          accountNo: tx.ACCOUNT_NO,
          accountCurrency: tx.ACCOUNT_CURRENCY,
          bankCode: tx.BANK_CODE,
          beneficiaryAddress: tx.BENEFICIARY_ADDRESS,
          beneficiaryIdentityNo: tx.BENEFICIARY_IDENTITY_NO,
          beneficiaryIdentityType: tx.BENEFICIARY_IDENTITY_TYPE,
          beneficiaryContactNumber: tx.BENEFICIARY_CONTACT_NUMBER,
          sendingCurrency: tx.SENDING_CURRENCY,
          sendingAmount: tx.SENDING_AMOUNT,
          payoutAmount: tx.PAYOUT_AMOUNT,
          payoutCurrency: tx.PAYOUT_CURRENCY,
          fxRate: tx.FX_RATE,
          charge: tx.CHARGE,
          remark: tx.REMARK,
          purpose: tx.PURPOSE,
          service: tx.SERVICE,
          reqOrigin: tx.REQ_ORIGIN,
          reqStatus: tx.REQ_STATUS,
          createBy: tx.CREATE_BY,
          status: tx.status,
          currentStep: tx.current_step,
          createdAt: tx.created_at?.$date,
          updatedAt: tx.updated_at?.$date,
          authorizedAtLevel1: tx.authorized_at_level1?.$date,
          authorizedByLevel1: tx.authorized_by_level1,
          authorizedAtLevel2: tx.authorized_at_level2?.$date,
          authorizedByLevel2: tx.authorized_by_level2,
          apiMessage: tx.api_message,
          bankResponse: tx.bank_response
        }))
      }

      return []
    } catch (error) {
      console.error('Error fetching transactions:', error)
      throw error
    }
  },

  async viewTransaction(body) {
    try {
      const response = await api.post('/transaction/detail', body)
      
      // ส่งกลับ response.data ตามที่ API ส่งมา
      // ให้ component จัดการ success/error เอง
      return response.data
      
    } catch (error) {
      console.error('Error viewing transaction:', error)
      
      // ถ้า API ส่ง error response กลับมา (400, 404, etc.)
      // ให้ throw error พร้อม response data
      if (error.response && error.response.data) {
        // Throw AxiosError ตามเดิม เพื่อให้ modal จับได้
        throw error
      }
      
      // ถ้าเป็น network error หรือ error อื่นๆ
      throw error
    }
  }
}