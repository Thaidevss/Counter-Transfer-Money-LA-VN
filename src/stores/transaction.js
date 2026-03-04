import { defineStore } from 'pinia'
import { ref } from 'vue'
import { transactionService } from '../services/transactionService'
import { api } from '../services/api'

export const useTransactionStore = defineStore('transaction', () => {
  const transactions = ref([])
  const loading = ref(false)

  /**
   * ดึงรายการ transactions ทั้งหมด
   * map ข้อมูลจาก API response ให้ตรงกับ component
   */
  const fetchTransfers = async (status) => {
    try {
      loading.value = true

      const response = await transactionService.getTransferList(status)
      const rawData = response.data || []

      // map status จาก API ให้ตรงกับ component display
      transactions.value = rawData.map(item => ({
        ...item,
        // normalize status ให้เป็น uppercase สำหรับ filter/display
        status: normalizeStatus(item.status),
        // remittance_date สำหรับส่ง view detail
        remittance_date: (() => {
          const raw = item.created_at?.$date || item.created_at || item.CREATED_AT || item.createdAt
          if (!raw) return null
          return raw.toString().split('T')[0]
        })(),
        // ดึง agent_reference และ transaction_code จาก bank_response
        AGENT_REFERENCE: item.bank_response?.agent_reference || item.agent_reference || '',
        TRANSACTION_CODE: item.bank_response?.transaction_code || item.transaction_code || '',
      }))

      return transactions.value
    } catch (err) {
      console.warn('API error:', err)
      return transactions.value
    } finally {
      loading.value = false
    }
  }

  /**
   * ดู transaction detail
   * @param {Object} body - { agent_reference, transaction_code, remittance_date }
   */
  async function viewTransactionDetail(body) {
    try {
      loading.value = true
      console.log('🔍 Request config:', {
        url: api.defaults.baseURL + '/transaction/detail',
        headers: api.defaults.headers,
        body: body
      })
      const detail = await transactionService.viewTransaction(body)
      return detail
    } catch (err) {
      console.error('View transaction detail error:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Normalize status จาก API ให้เป็น uppercase
   */
  function normalizeStatus(status) {
    if (!status) return 'PENDING'
    const map = {
      'success': 'SUCCESS',
      'executed': 'EXECUTED',
      'pending': 'PENDING',
      'rejected': 'REJECTED',
      'approved': 'APPROVED',
      'cancelled': 'CANCELLED',
      'failed': 'FAILED',
    }
    return map[status.toLowerCase()] || status.toUpperCase()
  }

  return {
    transactions,
    loading,
    fetchTransfers,
    viewTransactionDetail,
  }
})