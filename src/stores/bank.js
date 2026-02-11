import { defineStore } from 'pinia'
import { ref } from 'vue'
import { bankService } from '../services/bankService'

export const useBankStore = defineStore('bank', () => {
  const banks = ref([])
  const banksDB = ref([])
  const loading = ref(false)
  const error = ref(null)

  // const fetchBankList = async () => {
  //   try {
  //     loading.value = true
  //     error.value = null
  //     const response = await bankService.getBankList()
  //     banks.value = response
  //     return response
  //   } catch (err) {
  //     error.value = err.message || 'Failed to fetch bank list'
  //     console.error('Failed to fetch bank list:', err)
  //     throw err
  //   } finally {
  //     loading.value = false
  //   }
  // }

  const fetchBankListDB = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await bankService.getBankListDB()
      banksDB.value = response
      return response
    } catch (err) {
      error.value = err.message || 'Failed to fetch bank list'
      console.error('Failed to fetch bank list:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getBankByCode = (code) => {
    return banks.value.find(bank => bank.code === code)
  }

  return {
    banks,
    banksDB,
    loading,
    error,
    // fetchBankList,
    getBankByCode,
    fetchBankListDB
  }
})