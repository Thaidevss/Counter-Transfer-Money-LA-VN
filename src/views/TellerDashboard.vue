<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1 class="dashboard-title">Welcome back, {{ username }}!</h1>
      <p class="dashboard-subtitle">Vietnam Money Transfer Counter System</p>
    </div>

    <!-- Statistics Cards -->
    <a-row :gutter="[16, 16]" class="stats-row">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card hoverable class="stat-card stat-total">
          <a-statistic
            title="Total Transfers Today"
            :value="stats.total"
            :prefix="h(SwapOutlined, { style: { color: '#1890ff' } })"
          >
            <template #suffix>
              <span class="stat-trend up">+12%</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>

      <a-col :xs="24" :sm="12" :lg="6">
        <a-card hoverable class="stat-card stat-pending">
          <a-statistic
            title="Pending Approval"
            :value="stats.pending"
            :prefix="h(ClockCircleOutlined, { style: { color: '#fa8c16' }})"
          />
        </a-card>
      </a-col>

      <a-col :xs="24" :sm="12" :lg="6">
        <a-card hoverable class="stat-card stat-approved">
          <a-statistic
            title="Approved Today"
            :value="stats.approved"
            :prefix="h(CheckCircleOutlined, { style: { color: '#52c41a' } })"
          >
            <template #suffix>
              <span class="stat-trend up">+8%</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>

      <a-col :xs="24" :sm="12" :lg="6">
        <a-card hoverable class="stat-card stat-amount">
          <a-statistic
            title="Total Amount (VND)"
            :value="stats.totalAmount"
            :prefix="h(DollarOutlined, { style: { color: '#722ed1' } })"
            :precision="0"
          />
        </a-card>
      </a-col>
    </a-row>

    <!-- Quick Actions -->
    <a-card title="Quick Actions" class="actions-card">
      <a-row :gutter="[16, 16]">
        <a-col :xs="24" :sm="12" :md="8" :lg="4">
          <a-button 
            type="primary" 
            size="large" 
            block 
            @click="router.push('/transfer/create')"
            class="action-button"
          >
            <template #icon>
              <plus-circle-outlined />
            </template>
            New Transfer
          </a-button>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8" :lg="4">
          <a-button 
            size="large" 
            block 
            @click="router.push('/transfer/pending')"
            class="action-button"
          >
            <template #icon>
              <clock-circle-outlined />
            </template>
            View Pending
          </a-button>
        </a-col>

        <!-- <a-col :xs="24" :sm="12" :md="8" :lg="4" v-if="userRole === 'supervisor'"> -->
        <a-col :xs="24" :sm="12" :md="8" :lg="4">
          <a-button 
            size="large" 
            block 
            @click="router.push('/authorization/level1')"
            class="action-button auth-button"
          >
            <template #icon>
              <CheckCircleOutlined />
            </template>
            Authorize L1
            <a-badge :count="stats.pendingL1" :offset="[10, -5]" />
          </a-button>
        </a-col>

        <!-- <a-col :xs="24" :sm="12" :md="8" :lg="4" v-if="userRole === 'head'"> -->
        <a-col :xs="24" :sm="12" :md="8" :lg="4" >
          <a-button 
            size="large" 
            block 
            danger
            @click="router.push('/authorization/level2')"
            class="action-button auth-button"
          >
            <template #icon>
              <CheckCircleOutlined />
            </template>
            Authorize L2
            <a-badge :count="stats.pendingL2" :offset="[10, -5]" />
          </a-button>
        </a-col>

        <a-col :xs="24" :sm="12" :md="8" :lg="4">
          <a-button 
            size="large" 
            block 
            @click="router.push('/transfer/history')"
            class="action-button"
          >
            <template #icon>
              <history-outlined />
            </template>
            View History
          </a-button>
        </a-col>
      </a-row>
    </a-card>

    <!-- Recent Transfers -->
    <a-card title="Recent Transfers" class="recent-card">
      <template #extra>
        <a-button type="link" @click="router.push('/transfer/history')">
          View All
          <arrow-right-outlined />
        </a-button>
      </template>

      <a-table
        :columns="columns"
        :data-source="recentTransfers"
        :loading="loading"
        :pagination="{ pageSize: 5 }"
        :scroll="{ x: 800 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ record.status }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            <strong>{{ formatAmount(record.amount) }} {{ record.currency }}</strong>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small">
              <eye-outlined />
              View
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, h, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  SwapOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  PlusCircleOutlined,
  CheckOutlined,
  SafetyOutlined,
  HistoryOutlined,
  ArrowRightOutlined,
  EyeOutlined
} from '@ant-design/icons-vue'

const router = useRouter()
const loading = ref(false)
const username = ref(localStorage.getItem('username') || 'Teller')
const userRole = ref(localStorage.getItem('user_role') || 'teller')

const stats = ref({
  total: 45,
  pending: 12,
  approved: 28,
  totalAmount: 1250000000,
  pendingL1: 5,
  pendingL2: 3
})

const columns = [
  {
    title: 'Transfer ID',
    dataIndex: 'id',
    key: 'id',
    width: 120
  },
  {
    title: 'Sender',
    dataIndex: 'sender',
    key: 'sender',
    width: 150
  },
  {
    title: 'Beneficiary',
    dataIndex: 'beneficiary',
    key: 'beneficiary',
    width: 150
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
    width: 150
  },
  {
    title: 'Status',
    key: 'status',
    dataIndex: 'status',
    width: 120
  },
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    width: 150
  },
  {
    title: 'Action',
    key: 'action',
    width: 100
  }
]

const recentTransfers = ref([
  {
    key: '1',
    id: 'TRF001',
    sender: 'Nguyen Van A',
    beneficiary: 'Tran Thi B',
    amount: 50000000,
    currency: 'VND',
    status: 'PENDING',
    date: '2024-11-06 14:30'
  },
  {
    key: '2',
    id: 'TRF002',
    sender: 'Le Van C',
    beneficiary: 'Pham Thi D',
    amount: 75000000,
    currency: 'VND',
    status: 'APPROVED',
    date: '2024-11-06 13:15'
  },
  {
    key: '3',
    id: 'TRF003',
    sender: 'Hoang Van E',
    beneficiary: 'Vo Thi F',
    amount: 100000000,
    currency: 'VND',
    status: 'EXECUTED',
    date: '2024-11-06 11:45'
  }
])

function getStatusColor(status) {
  const colors = {
    'PENDING': 'orange',
    'APPROVED': 'blue',
    'EXECUTED': 'green',
    'REJECTED': 'red'
  }
  return colors[status] || 'default'
}

function formatAmount(amount) {
  return parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })
}

onMounted(() => {
  // Load dashboard data
})
</script>

<style scoped>
.dashboard {
  padding: 24px;
}

.dashboard-header {
  margin-bottom: 32px;
}

.dashboard-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dashboard-subtitle {
  font-size: 16px;
  color: #8c8c8c;
  margin: 0;
}

.stats-row {
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-card :deep(.ant-statistic-title) {
  font-size: 14px;
  color: #8c8c8c;
  margin-bottom: 8px;
}

.stat-card :deep(.ant-statistic-content) {
  font-size: 28px;
  font-weight: 700;
}

.stat-total :deep(.ant-statistic-content-value) {
  color: #1890ff;
}

.stat-pending :deep(.ant-statistic-content-value) {
  color: #fa8c16;
}

.stat-approved :deep(.ant-statistic-content-value) {
  color: #52c41a;
}

.stat-amount :deep(.ant-statistic-content-value) {
  color: #722ed1;
}

.stat-trend {
  font-size: 14px;
  margin-left: 8px;
}

.stat-trend.up {
  color: #52c41a;
}

.stat-trend.down {
  color: #ff4d4f;
}

.actions-card,
.recent-card {
  margin-bottom: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.action-button {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
}


.action-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.auth-button {
  position: relative;
}

@media (max-width: 768px) {
  .dashboard-title {
    font-size: 24px;
  }

  .dashboard-subtitle {
    font-size: 14px;
  }
}
</style>