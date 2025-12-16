<template>
  <div class="transfers-container">
    <!-- <a-page-header
      :title="pageTitle"
      :sub-title="pageSubtitle"
      class="page-header"
    >
      <template #extra>
        <a-button type="primary" @click="router.push('/')">
          <plus-outlined />
          New Transfer
        </a-button>
      </template>
    </a-page-header> -->

    <TransferTable 
      :data="transfers"
      :loading="loading"
      :status="currentStatus"
      @refresh="loadTransfers"
      @view="handleViewTransfer"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { PlusOutlined } from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import TransferTable from '../components/transfer/TransferAuthTable.vue'

const router = useRouter()
const transferStore = useTransferStore()

const loading = ref(false)
const currentStatus = ref('history') // กำหนด status เป็น history

const pageTitle = computed(() => {
  return 'Transfer History'
})

const pageSubtitle = computed(() => {
  return 'View all your past transfer transactions'
})

const transfers = computed(() => {
  console.log('📊 All transfers:', transferStore.transfers)
  
  // กรองเฉพาะ transfers ที่มีสถานะเป็น success, failed, หรือ rejected
  const historyTransfers = transferStore.transfers.filter(transfer => 
    transfer.status === 'authorized_level2' ||  transfer.status === 'failed' || transfer.status === 'success'
  )
  
  console.log('📋 History transfers:', historyTransfers)
  return historyTransfers
})

async function loadTransfers() {
  try {
    loading.value = true
    await transferStore.fetchTransfers()
    console.log('✅ Transfers loaded successfully:', transferStore.transfers)
  } catch (error) {
    console.error('Failed to load transfers:', error)
  } finally {
    loading.value = false
  }
}

function handleViewTransfer(transfer) {
  console.log('👀 View transfer details:', transfer)
  // ฟังก์ชันนี้จะถูกเรียกเมื่อผู้ใช้คลิกปุ่ม View
  // TransferTable จะเปิด modal แสดงรายละเอียดให้อัตโนมัติ
}

onMounted(() => {
  loadTransfers()
})
</script>

<style scoped>
.transfers-container {
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  background: white;
  border-radius: 8px;
  margin-bottom: 24px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-header :deep(.ant-page-header-heading-title) {
  color: #0A146E;
  font-weight: 700;
  font-size: 24px;
}

.page-header :deep(.ant-page-header-heading-sub-title) {
  color: #666;
  font-size: 14px;
}
</style>