<template>
  <div class="transfers-container">
    <!-- <a-page-header
      :title="pageTitle"
      sub-title="Authorized and executed transfers"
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
      status="AUTHORIZED"
      @refresh="loadTransfers"
      @edit="handleEditTransfer"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { PlusOutlined } from '@ant-design/icons-vue'
import { useTransferStore } from '../stores/transfer'
import TransferTable from '../components/transfer/TransferTable.vue'

const router = useRouter()
const transferStore = useTransferStore()

const loading = ref(false)

const pageTitle = computed(() => {
  return 'Authorized Transfers'
})

const transfers = computed(() => {
  return transferStore.transfers.filter(transfer => 
    transfer.status === 'authorized_level1' ||
    transfer.status === 'authorized_level2' ||
    transfer.status === 'AUTHORIZED_LEVEL1' ||
    transfer.status === 'AUTHORIZED_LEVEL2' ||
    transfer.status === 'EXECUTED' ||
    transfer.status === 'COMPLETED' ||
    transfer.status === 'SUCCESS'
  )
})

async function loadTransfers() {
  try {
    loading.value = true
    await transferStore.fetchTransfers()
  } catch (error) {
    console.error('Failed to load transfers:', error)
  } finally {
    loading.value = false
  }
}

function handleEditTransfer(transfer) {
  // สำหรับ authorized transfers อาจจะไม่ให้ edit ได้
  console.log('View authorized transfer:', transfer)
  // หรืออาจจะเปิด modal แสดงรายละเอียดแทน
}

onMounted(() => {
  loadTransfers()
})
</script>

<style scoped>
.transfers-container {
  padding: 24px;
}

.page-header {
  padding: 0;
  margin-bottom: 24px;
}
</style>