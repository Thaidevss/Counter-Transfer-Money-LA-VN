import { api } from './api'

export const customerService = {


  async getAccountsByCIF(cif) {
    try {
      const response = await api.post('/customer/check/cif', { cif })

      if (response.data?.data) {
        // ✅ Map ข้อมูลให้ถูกต้องตามที่ UI ต้องการ
        return response.data.data.map(acc => ({
          // ใช้ชื่อเดิมที่ตรงกับ API
          CIF_FCC: acc.CIF_FCC,
          FULLNAME: acc.FULLNAME,
          ACC_FCC: acc.ACC_FCC,
          ACY_AVL_BAL: acc.ACY_AVL_BAL,
          CCY: acc.CCY,
          DATE_OF_BIRTH: acc.DATE_OF_BIRTH,
          SEX: acc.SEX,
          CI_NATIONALITY: acc.CI_NATIONALITY,
          ADDRESS_LINE1: acc.ADDRESS_LINE1,
          CI_COUNTRY: acc.CI_COUNTRY,
          TELEPHONE: acc.TELEPHONE,
          MOBILE_NUMBER: acc.MOBILE_NUMBER,
          PASSPORT_NO: acc.PASSPORT_NO,
          STC_COUNTRY: acc.STC_COUNTRY,
          STC_NATIONALITY: acc.STC_NATIONALITY,
          LOCAL_BRANCH: acc.LOCAL_BRANCH,
          AC_STATUS: acc.AC_STATUS,
          AUTH_STAT: acc.AUTH_STAT,
          AC_STAT_FROZEN: acc.AC_STAT_FROZEN,
          accountNumber: acc.ACC_FCC,
          accountName: acc.FULLNAME,
          currency: acc.CCY,
          balance: acc.ACY_AVL_BAL,
          type: this.determineAccountType(acc.ACC_FCC, acc.AC_TYPE),
          status: acc.AC_STATUS
        }))
      }

      throw new Error('No account data found')
    } catch (err) {
      console.error('Error fetching accounts by CIF:', err)
      if (err.response?.data?.message) {
        throw new Error(err.response.data.message)
      }
      throw new Error('Failed to fetch accounts by CIF')
    }
  },

  determineAccountType(accountNo, typeCode) {
    if (typeCode) return typeCode;
    
    // ถ้าไม่มี typeCode ให้เดาจากรูปแบบบัญชี
    if (accountNo && accountNo.startsWith('01')) return 'SAVINGS';
    if (accountNo && accountNo.startsWith('02')) return 'CURRENT';
    return 'SAVINGS'; // ค่า default
  },

  async verifyAccount(accountData) {
    try {
      const response = await api.post('/customer/check', {
        account_no: accountData.accountNo,
        bank_code: accountData.bankCode,
        cif: accountData.cif,
        sender_account_no: accountData.senderAccountNo,       // ✅ เพิ่ม
        sender_account_name: accountData.senderAccountName     // ✅ เพิ่ม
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

