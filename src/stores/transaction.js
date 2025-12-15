import { defineStore } from 'pinia'
import { ref } from 'vue'
import { transactionService } from '../services/transactionService'

export const useTransactionStore = defineStore('transaction', () => {
  const transactions = ref([])
  const loading = ref(false)

  // async function fetchAllTransactions() {
  //   try {
  //     loading.value = true
  //     const data = await transactionService.getTransaction()
  //     transactions.value = data
  //   } finally {
  //     loading.value = false
  //   }
  // }
  async function fetchAllTransactions() {
    try {
      loading.value = true
      const data = await transactionService.getTransaction()
      transactions.value = data
      return { 
        success: true, 
        data: data,
        count: data.length 
      }
    } catch (error) {
      console.error('Error in fetchAllTransactions:', error)
      return { 
        success: false, 
        error: error.message,
        data: []
      }
    } finally {
      loading.value = false
    }
  }

  async function viewTransactionDetail(body) {
    try {
      loading.value = true
      const detail = await transactionService.viewTransaction(body)
      return detail
    } finally {
      loading.value = false
    }
  }

  return {
    transactions,
    loading,
    fetchAllTransactions,
    viewTransactionDetail
  }
})
