<template>
  <div class="transfers-container">
    <!-- <a-page-header
      :title="pageTitle"
      sub-title="Rejected transfer requests"
      class="page-header"
    >
      <template #extra>
        <a-button type="primary" @click="router.push('/')">
          <plus-outlined />
          New Transfer
        </a-button>
        <a-button @click="handleExportRejected">
          <export-outlined />
          Export
        </a-button>
      </template>
    </a-page-header> -->

    <TransferTable 
      :data="transfers"
      :loading="loading"
      status="REJECTED"
      @refresh="loadTransfers"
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
  return 'Rejected Transfers'
})

const transfers = computed(() => {
  return transferStore.transfers.filter(transfer => 
    transfer.REQ_STATUS === 'REJECTED' || transfer.status === 'rejected'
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