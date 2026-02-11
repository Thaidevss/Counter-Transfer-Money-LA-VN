// import { api } from './api'

// export const bankService = {
//   async getBankList() {
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve([
//           { 
//             code: '970442', 
//             name: 'Vietcombank', 
//             fullName: 'Joint Stock Commercial Bank for Foreign Trade of Vietnam',
//             logo: 'vietcombank'
//           },
//           { 
//             code: '970416', 
//             name: 'Techcombank', 
//             fullName: 'Vietnam Technological and Commercial Joint Stock Bank',
//             logo: 'techcombank'
//           },
//           { 
//             code: '970418', 
//             name: 'BIDV', 
//             fullName: 'Joint Stock Commercial Bank for Investment and Development of Vietnam',
//             logo: 'bidv'
//           },
//           { 
//             code: '970405', 
//             name: 'VietinBank', 
//             fullName: 'Vietnam Joint Stock Commercial Bank for Industry and Trade',
//             logo: 'vietinbank'
//           },
//           { 
//             code: '970407', 
//             name: 'MB Bank', 
//             fullName: 'Military Commercial Joint Stock Bank',
//             logo: 'mbbank'
//           },
//           { 
//             code: '970423', 
//             name: 'TPBank', 
//             fullName: 'Tien Phong Commercial Joint Stock Bank',
//             logo: 'tpbank'
//           },
//           { 
//             code: '970436', 
//             name: 'VPBank', 
//             fullName: 'Vietnam Prosperity Joint Stock Commercial Bank',
//             logo: 'vpbank'
//           },
//           { 
//             code: '970457', 
//             name: 'Sacombank', 
//             fullName: 'Saigon Thuong Tin Commercial Joint Stock Bank',
//             logo: 'sacombank'
//           }
//         ])
//       }, 500)
//     })
//   }
// }


import { api } from './api'

export const bankService = {
  async getBankList() {
    try {
      console.log('🌐 BankService: Calling API /bank/list...')
      
      const response = await api.get('/bank/list')
      console.log('✅ BankService: API Response received')
      console.log('📊 BankService: Response structure:', {
        hasData: !!response.data,
        hasDataData: !!response.data?.data,
        isArray: Array.isArray(response.data?.data),
        length: response.data?.data?.length
      })
      const bankData = response.data?.data
      
      if (bankData && Array.isArray(bankData)) {
        // console.log(`✅ BankService: Processing ${bankData.length} banks`)
        
        const mappedBanks = bankData.map(bank => {
          // console.log('🏦 Mapping bank:', bank)
          return {
            code: bank.BANK_CODE || bank.code,
            name: bank.BANK_NAME || bank.name,
            fullName: bank.BANK_NAME || bank.fullName || bank.name,
            bankNo: bank.BANK_NO || bank.bankNo,
            logo: (bank.BANK_CODE || bank.code || 'default').toLowerCase()
          }
        })
        
        console.log(`✅ BankService: Mapped ${mappedBanks.length} banks`)
        console.log('📋 Sample mapped banks:', mappedBanks.slice(0, 3))
        
        return mappedBanks
      }
      
      console.warn('⚠️ BankService: No valid bank data found')
      return []
      
    } catch (error) {
      console.error('❌ BankService: Error fetching bank list:', error)
      throw error
    }
  },
  async getBankListDB() {
    try {
      console.log('🌐 BankService: Calling API /bank/list...')
      
      const response = await api.post('/bank/list/db')
      console.log('✅ BankService: API Response received')
      console.log('📊 BankService: Response structure:', {
        hasData: !!response.data,
        hasDataData: !!response.data?.data,
        isArray: Array.isArray(response.data?.data),
        length: response.data?.data?.length
      })
      const bankData = response.data?.data
      
      if (bankData && Array.isArray(bankData)) {
        // console.log(`✅ BankService: Processing ${bankData.length} banks`)
        
        const mappedBanks = bankData.map(bank => {
          // console.log('🏦 Mapping bank:', bank)
          return {
            code: bank.BANK_CODE || bank.code,
            name: bank.BANK_NAME || bank.name,
            fullName: bank.BANK_NAME || bank.fullName || bank.name,
            bankNo: bank.BANK_NO || bank.bankNo,
            logo: (bank.BANK_CODE || bank.code || 'default').toLowerCase()
          }
        })
        
        console.log(`✅ BankService: Mapped ${mappedBanks.length} banks`)
        console.log('📋 Sample mapped banks:', mappedBanks.slice(0, 3))
        
        return mappedBanks
      }
      
      console.warn('⚠️ BankService: No valid bank data found')
      return []
      
    } catch (error) {
      console.error('❌ BankService: Error fetching bank list:', error)
      throw error
    }
  }
}