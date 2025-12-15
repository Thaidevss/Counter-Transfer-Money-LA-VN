<template>
  <div class="transfers-container">
    <!-- <a-page-header
      :title="pageTitle"
      sub-title="Transfers awaiting approval"
      class="page-header"
    > -->
      <!-- <template #extra>
        <a-button type="primary" @click="router.push('/')">
          <plus-outlined />
          New Transfer
        </a-button>
      </template> -->
    <!-- </a-page-header> -->

    <TransferTable 
      :data="transfers"
      :loading="loading"
      status="pending"
      @edit="handleEditTransfer"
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
  return 'Pending Transfers'
})

const transfers = computed(() => {
  console.log('📊 Transfers computed:', transferStore.transfers)
  return transferStore.transfers.filter(transfer => transfer.status === 'pending'
  )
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

function handleEditTransfer(transfer) {
  router.push(`/transfer/edit/${transfer.TRANSACTION_REF}`)
}

onMounted(() => {
  loadTransfers()
})
</script>