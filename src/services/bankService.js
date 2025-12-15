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
      const response = await api.get('/bank/list')
      if (response.data && response.data.data && response.data.data.bank_list) {
        return response.data.data.bank_list.map(bank => ({
          code: bank.BANK_CODE,
          name: bank.BANK_NAME,
          fullName: bank.BANK_NAME,
          bankNo: bank.BANK_NO,
          logo: bank.BANK_CODE.toLowerCase()
        }))
      }
      
      return []
    } catch (error) {
      console.error('Error fetching bank list:', error)
      throw error
    }
  }
}