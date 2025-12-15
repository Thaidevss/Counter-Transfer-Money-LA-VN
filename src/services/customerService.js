import { api } from './api'

export const customerService = {
  async verifyAccount(accountData) {
    try {
      const response = await api.post('/customer/check', {
        account_no: accountData.accountNo,
        bank_code: accountData.bankCode
      })
      
      if (response.data?.data) {
        const data = response.data.data
        return {
          accountNo: data.account_no,
          accountName: data.account_name,
          currency: data.account_currency,
          bankCode: data.bank_code,
          bankName: data.bank_name,
          txToken: data.tx_token,
          status: 'ACTIVE' // เพิ่ม status เพื่อแสดงใน UI
        }
      }
      
      throw new Error('Invalid response format')
    } catch (error) {
      console.error('Error verifying account:', error)
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Unable to verify account. Please check the account number and try again.')
    }
  }
}