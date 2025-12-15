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
    <a-page-header
      :title="pageTitle"
      :sub-title="pageSubtitle"
      class="page-header"
    >
      <template #extra>
        <!-- ปุ่ม Export -->
        <a-button type="default" @click="handleExport" :loading="exporting">
          <template #icon>
            <ExportOutlined />
          </template>
          Export to Excel
        </a-button>
        
        <!-- หรือถ้าต้องการแสดงใน TransferTable -->
        <!-- <a-button type="primary" @click="router.push('/')">
          <plus-outlined />
          New Transfer
        </a-button> -->
      </template>
    </a-page-header>

    <TransferTable 
      :data="transfers"
      :loading="loading"
      :status="currentStatus"
      @refresh="loadTransfers"
      @view="handleViewTransfer"
      @export="handleExport"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { PlusOutlined } from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import TransferTable from '../components/transfer/TransferAuthTable.vue'
import { exportToExcel } from '../utils/excelExport'

const router = useRouter()
const transferStore = useTransferStore()

const loading = ref(false)
const exporting = ref(false)
const currentStatus = ref('history') 

const exportColumns = ref([
  { key: 'id', title: 'ID' },
  { key: 'transaction_id', title: 'Transaction ID' },
  { key: 'amount', title: 'Amount' },
  { key: 'currency', title: 'Currency' },
  { key: 'sender_account', title: 'Sender Account' },
  { key: 'recipient_account', title: 'Recipient Account' },
  { key: 'recipient_name', title: 'Recipient Name' },
  { key: 'status', title: 'Status' },
  { key: 'created_at', title: 'Created Date' },
  { key: 'completed_at', title: 'Completed Date' },
  // เพิ่มคอลัมน์อื่นๆ ตามต้องการ
])

const pageTitle = computed(() => {
  return 'Transfer History'
})

const pageSubtitle = computed(() => {
  return 'View all your past transfer transactions'
})

const transfers = computed(() => {
  console.log('📊 All transfers:', transferStore.transfers)
  
  const historyTransfers = transferStore.transfers.filter(transfer => 
    transfer.status === 'failed'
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

async function handleExport() {
  try {
    exporting.value = true
    
    // ตรวจสอบว่ามีข้อมูลหรือไม่
    if (!transfers.value || transfers.value.length === 0) {
      console.warn('No data to export')
      // สามารถแสดง notification ได้
      // notification.warning({ message: 'No data available for export' })
      return
    }
    
    // เรียกใช้ฟังก์ชัน export
    const success = exportToExcel(
      transfers.value,
      'transfer_history',
      exportColumns.value
    )
    
    if (success) {
      console.log('✅ Export successful')
      // สามารถแสดง notification สำเร็จได้
      // notification.success({ message: 'Export completed successfully' })
    } else {
      console.error('Export failed')
      // สามารถแสดง notification ข้อผิดพลาดได้
      // notification.error({ message: 'Export failed. Please try again.' })
    }
    
  } catch (error) {
    console.error('Export error:', error)
  } finally {
    exporting.value = false
  }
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