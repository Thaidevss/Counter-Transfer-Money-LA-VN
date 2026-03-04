<template>
  <div class="report-container">

    <!-- ═══ BANKING HEADER ═══ -->
    <div class="banking-header">
      <div class="header-left">
        <a-tag class="module-tag" color="green">REPORTING</a-tag>
        <h1 class="main-title">Funds Transfer Report</h1>
        <p class="sub-title">Generate and export funds transfer management reports (OS42)</p>
      </div>
      <div class="header-right">
        <a-space :size="10" class="header-controls">
          <a-tooltip title="Filtered Records">
            <div class="quick-stat">
              <FileTextOutlined class="stat-icon" />
              <span class="stat-number">{{ reportStore.filteredData.length }}</span>
            </div>
          </a-tooltip>
          <a-divider type="vertical" class="ctrl-divider" />
          <a-button ghost size="small" @click="handleReset" class="reset-btn-header">
            <ReloadOutlined />
            Reset
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- ═══ FILTER PANEL ═══ -->
    <div class="filter-card">
      <div class="filter-card-title">
        <FilterOutlined style="color: #0A146E" />
        <span>Report Parameters</span>
      </div>

      <a-row :gutter="[16, 16]">
        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Branch Name</label>
            <a-select 
              v-model:value="reportStore.filters.branch" 
              class="w-full custom-select"
              @change="handleBranchChange"
            >
              <a-select-option value="All">All Branches</a-select-option>
              <a-select-option 
                v-for="branch in branchOptions" 
                :key="branch.code" 
                :value="branch.name"
              >
                {{ branch.name }}
              </a-select-option>
            </a-select>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Branch Code</label>
            <a-select 
              v-model:value="reportStore.filters.branchCode" 
              class="w-full custom-select"
              @change="handleBranchCodeChange"
            >
              <a-select-option value="All">All Codes</a-select-option>
              <a-select-option 
                v-for="branch in branchOptions" 
                :key="branch.code" 
                :value="branch.code"
              >
                {{ branch.displayCode }} ({{ branch.code }})
              </a-select-option>
            </a-select>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Template</label>
            <a-select v-model:value="reportStore.filters.template" class="w-full custom-select">
              <!-- Template options -->
              <a-select-option value="">All Templates</a-select-option>
            </a-select>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Teller / User</label>
            <a-input
              v-model:value="reportStore.filters.teller"
              placeholder="All Users"
              class="custom-input"
              :disabled="true" 
            >
              <template #prefix>
                <UserOutlined style="color: #0A146E;" />
              </template>
              <template #suffix>
                <a-tag color="blue" size="small" style="margin-right: -8px;">
                  All Users
                </a-tag>
              </template>
            </a-input>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">
              * branch {{ displayBranchCode }}
            </div>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Date From</label>
            <a-date-picker
              v-model:value="reportStore.filters.dateFrom"
              class="w-full custom-datepicker"
              format="DD/MM/YYYY"
              placeholder="Select start date"
            >
              <template #suffixIcon>
                <CalendarOutlined style="color: #0A146E;" />
              </template>
            </a-date-picker>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Date To</label>
            <a-date-picker
              v-model:value="reportStore.filters.dateTo"
              class="w-full custom-datepicker"
              format="DD/MM/YYYY"
              placeholder="Select end date"
            >
              <template #suffixIcon>
                <CalendarOutlined style="color: #0A146E;" />
              </template>
            </a-date-picker>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Channel</label>
            <a-select
              v-model:value="reportStore.filters.channel"
              class="w-full custom-select"
              allow-clear
              placeholder="All Channels"
            >
              <a-select-option value="">All Channels</a-select-option>
            </a-select>
          </div>
        </a-col>

        <a-col :xs="24" :sm="12" :md="6">
          <div class="form-group">
            <label>Auth Status</label>
            <a-select
              v-model:value="reportStore.filters.authStatus"
              class="w-full custom-select"
              allow-clear
              placeholder="All Status"
            >
              <a-select-option value="">All Status</a-select-option>
              <a-select-option value="A">
                <span class="status-option authorized">
                  <CheckCircleOutlined />
                  Authorized
                </span>
              </a-select-option>
              <a-select-option value="U">
                <span class="status-option unauthorized">
                  <ClockCircleOutlined />
                  Unauthorized
                </span>
              </a-select-option>
              <a-select-option value="F">
                <span class="status-option rejected">
                  <CloseCircleOutlined />
                  Failed
                </span>
              </a-select-option>
            </a-select>
          </div>
        </a-col>
      </a-row>

      <!-- Filter Actions -->
      <div class="filter-actions">
        <div class="export-format-row">
          <span class="format-label">Export As</span>
          <div class="format-chips">
            <div
              v-for="fmt in exportFormats"
              :key="fmt.value"
              :class="['format-chip', fmt.value, { active: reportStore.selectedFormat === fmt.value }]"
              @click="reportStore.selectedFormat = fmt.value"
            >
              <component :is="fmt.icon" style="font-size:14px" />
              {{ fmt.label }}
            </div>
          </div>
        </div>

        <a-space :size="8">
          <a-button class="action-btn clear-btn" @click="handleReset">
            <CloseOutlined />
            Clear
          </a-button>
          <a-button
            type="primary"
            class="action-btn preview-btn"
            :loading="reportStore.isLoading"
            @click="handlePreview"
          >
            <EyeOutlined v-if="!reportStore.isLoading" />
            Preview Report
          </a-button>
          <a-button
            class="action-btn export-btn"
            :disabled="!reportStore.previewLoaded || reportStore.filteredData.length === 0"
            :loading="reportStore.isExporting"
            @click="handleExport"
          >
            <DownloadOutlined v-if="!reportStore.isExporting" />
            Export {{ reportStore.selectedFormat.toUpperCase() }}
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- ═══ PREVIEW SECTION ═══ -->
    <div v-if="reportStore.previewLoaded" class="preview-section">

      <!-- Preview Header -->
      <div class="preview-header">
        <div>
          <div class="preview-title-row">
            <TableOutlined style="color:#0A146E; font-size:15px" />
            <span class="preview-title-text">Report Preview</span>
          </div>
          <div class="preview-subtitle">
            From {{ formatDateDisplay(reportStore.filters.dateFrom) }} to {{ formatDateDisplay(reportStore.filters.dateTo) }}
            — {{ reportStore.filteredData.length }} record(s) found
          </div>
        </div>
        <div class="preview-meta">
          <span class="meta-generated">Generated at {{ reportStore.generatedAt }}</span>
          <a-button
            class="view-detail-btn"
            :disabled="!reportStore.filteredData.length"
            @click="openDetailModal(reportStore.filteredData[0])"
          >
            <EyeOutlined />
            Full Detail View
          </a-button>
        </div>
      </div>

      <!-- Summary Stats -->
      <a-row :gutter="0" class="summary-stats-row">
        <a-col :span="6">
          <div class="summary-cell">
            <div class="summary-value navy">{{ reportStore.filteredData.length }}</div>
            <div class="summary-label">Total Records</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="summary-cell">
            <div class="summary-value green">{{ reportStore.authorizedCount }}</div>
            <div class="summary-label">Authorized</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="summary-cell">
            <div class="summary-value blue">{{ reportStore.totalAmountFormatted }}</div>
            <div class="summary-label">Total Amount</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="summary-cell">
            <div class="summary-value purple">{{ reportStore.currencies }}</div>
            <div class="summary-label">Currencies</div>
          </div>
        </a-col>
      </a-row>

      <!-- Report Meta Info Bar -->
      <div class="report-info-bar">
        <span>Branch Name: <strong>{{ reportStore.filters.branch || 'All' }}</strong></span>
        <span>Branch Code: <strong>{{ displayBranchCode }}</strong></span>
        <span>Template: <strong>{{ reportStore.filters.template || 'All' }}</strong></span>
        <span>Date: <strong>{{ reportStore.infoDate }}</strong></span>
        <span>Time: <strong>{{ reportStore.infoTime }}</strong></span>
        <span>User: <strong>ALL USERS</strong></span>
      </div>

      <!-- Table -->
      <div class="table-wrapper">
        <a-table
          :data-source="reportStore.filteredData"
          :columns="columns"
          :pagination="tablePagination"
          :loading="reportStore.isLoading"
          size="small"
          :scroll="{ x: 2400 }"
          class="report-table"
          :row-key="(record) => record.contractReference || record.contractRef"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'transDate'">
              <span class="mono-text">{{ reportStore.formatDate(record.transDate) }}</span>
            </template>

            <template v-else-if="column.key === 'valueDate'">
              <span class="mono-text">{{ reportStore.formatDate(record.valueDate || record.transDate) }}</span>
            </template>

            <template v-else-if="column.key === 'product'">
              <a-tag color="blue" size="small">{{ record.product }}</a-tag>
            </template>

            <template v-else-if="column.key === 'channel'">
              <a-tag color="purple" size="small">{{ record.channel }}</a-tag>
            </template>

            <template v-else-if="column.key === 'contractRef'">
              <span class="mono-text ellipsis-cell">{{ record.contractReference || record.contractRef }}</span>
            </template>

            <template v-else-if="column.key === 'userRef'">
              <span class="mono-text ellipsis-cell">{{ record.userRef || record.contractReference || '—' }}</span>
            </template>

            <template v-else-if="column.key === 'mt'">
              <a-tag color="default" size="small">{{ record.mt || '—' }}</a-tag>
            </template>

            <template v-else-if="column.key === 'accBranch'">
              <span class="mono-text">{{ record.accBranch || '—' }}</span>
            </template>

            <template v-else-if="column.key === 'accNumber'">
              <span class="mono-text">{{ record.accNumber }}</span>
            </template>

            <template v-else-if="column.key === 'amount'">
              <span class="amount-text">{{ reportStore.formatNumber(record.amount) }}</span>
            </template>

            <template v-else-if="column.key === 'ccy'">
              <a-tag color="green" size="small">{{ record.ccy }}</a-tag>
            </template>

            <template v-else-if="column.key === 'charge'">
              <span class="charge-text">{{ reportStore.formatNumber(record.charge) }}</span>
            </template>

            <template v-else-if="column.key === 'chargeDetails'">
              <a-tag color="cyan" size="small">{{ record.chargeDetails || '—' }}</a-tag>
            </template>

            <template v-else-if="column.key === 'authStatus'">
              <a-tag
                :color="getStatusColor(record.authorizeStatus || record.authStatus)"
                size="small"
              >
                {{ reportStore.getAuthStatusLabel(record.authorizeStatus || record.authStatus) }}
              </a-tag>
            </template>

            <template v-else-if="column.key === 'actions'">
              <a-tooltip title="View Detail">
                <a-button
                  size="small"
                  class="view-btn"
                  @click="openDetailModal(record)"
                >
                  <EyeOutlined />
                  View
                </a-button>
              </a-tooltip>
            </template>

            <template v-else>
              <span v-if="record[column.dataIndex]" class="ellipsis-cell">{{ record[column.dataIndex] }}</span>
              <span v-else class="text-muted">—</span>
            </template>
          </template>

          <!-- Empty State -->
          <template #emptyText>
            <div class="empty-state">
              <FileSearchOutlined class="empty-icon" />
              <h3>No records found</h3>
              <p>Try adjusting your filter parameters or generate a new report</p>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Detail Modal -->
    <a-modal
      v-model:open="reportStore.modalVisible"
      :title="null"
      width="900px"
      :footer="null"
      class="detail-modal"
      centered
      @cancel="reportStore.closeDetailModal"
    >
      <!-- Modal content เหมือนเดิม -->
    </a-modal>

  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import dayjs from 'dayjs'
import {
  FileTextOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
  DownloadOutlined,
  CloseOutlined,
  TableOutlined,
  FileSearchOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FileOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons-vue'

import { useTransferReportStore } from '../stores/reportTransfer'

// ─── Store ────────────────────────────────────────────────────────────────
const reportStore = useTransferReportStore()

// ─── Export format options ────────────────────────────────────────────────
const exportFormats = [
  { value: 'xlsx', label: 'XLSX', icon: FileExcelOutlined },
  { value: 'pdf',  label: 'PDF',  icon: FilePdfOutlined   },
  { value: 'csv',  label: 'CSV',  icon: FileOutlined      },
]

// ─── Table Columns ────────────────────────────────────────────────────────
const columns = [
  { title: 'No',            key: 'no',            dataIndex: 'no',               width: 55,  fixed: 'left' },
  { title: 'Trans Date',    key: 'transDate',     dataIndex: 'transDate',        width: 110 },
  { title: 'Value Date',    key: 'valueDate',     dataIndex: 'valueDate',        width: 110 },
  { title: 'Product',       key: 'product',       dataIndex: 'product',          width: 90  },
  { title: 'Channel',       key: 'channel',       dataIndex: 'channel',          width: 90  },
  { title: 'Sender',        key: 'senderName',    dataIndex: 'senderName',       width: 140, ellipsis: true },
  { title: 'Sender Addr',   key: 'senderAddr',    dataIndex: 'senderAddr',       width: 300, ellipsis: true },
  { title: 'Contract Ref',  key: 'contractRef',   dataIndex: 'contractReference',width: 175, ellipsis: true },
  { title: 'User Ref',      key: 'userRef',       dataIndex: 'userRef',          width: 175, ellipsis: true },
  { title: 'Acc Branch',    key: 'accBranch',     dataIndex: 'accBranch',        width: 100 },
  { title: 'Acc Number',    key: 'accNumber',     dataIndex: 'accNumber',        width: 155, ellipsis: true },
  { title: 'CIF',           key: 'cif',           dataIndex: 'cif',              width: 100 },
  { title: 'Acc Name',      key: 'accName',       dataIndex: 'accName',          width: 200, ellipsis: true },
  { title: 'Amount',        key: 'amount',        dataIndex: 'amount',           width: 130, align: 'right' },
  { title: 'CCY',           key: 'ccy',           dataIndex: 'ccy',              width: 75  },
  { title: 'Recipient',     key: 'receiverName',  dataIndex: 'receiverName',     width: 180, ellipsis: true },
  { title: 'Bank Dest',     key: 'bankCode',      dataIndex: 'bankCode',         width: 80 },
  { title: 'Charge',        key: 'charge',        dataIndex: 'charge',           width: 90,  align: 'right' },
  { title: 'Charge CCY',    key: 'chargeCcy',     dataIndex: 'chargeCcy',        width: 100 },
  { title: 'Maker',         key: 'maker',         dataIndex: 'maker',            width: 200  },
  { title: 'Auth',          key: 'authStatus',    dataIndex: 'authorizeStatus',  width: 110, fixed: 'right' },
]

// ─── Branch Options from localStorage ────────────────────────────────────
const branchOptions = computed(() => {
  try {
    const userStr = localStorage.getItem('user')
    if (!userStr) return []
    
    const user = JSON.parse(userStr)
    const branches = []
    
    // ดึงจาก user object
    if (user.BRN_CODE && user.BRN_NAME) {
      branches.push({
        displayCode: user.BRN_CODE,           // LVB010 (สำหรับแสดง)
        code: user.BRN_CODE.replace('LVB', ''), // 010 (สำหรับส่ง API)
        name: user.BRN_NAME
      })
    }
    
    // ถ้ามี branchList ใน user
    if (user.branchList && Array.isArray(user.branchList)) {
      user.branchList.forEach(branch => {
        const originalCode = branch.code || branch.branchCode
        if (originalCode) {
          branches.push({
            displayCode: originalCode,
            code: originalCode.replace('LVB', ''),
            name: branch.name || branch.branchName
          })
        }
      })
    }
    
    // Deduplicate โดยใช้ code ที่ไม่มี LVB
    const uniqueBranches = branches.filter((branch, index, self) =>
      index === self.findIndex(b => b.code === branch.code)
    )
    
    return uniqueBranches
  } catch (error) {
    console.error('Error parsing branch options:', error)
    return []
  }
})

// ─── User from localStorage ──────────────────────────────────────────────
const currentUser = computed(() => {
  try {
    const userStr = localStorage.getItem('user')
    if (!userStr) return null
    return JSON.parse(userStr)
  } catch (error) {
    console.error('Error parsing user from localStorage:', error)
    return null
  }
})

// ─── Display Branch Code ────────────────────────────────────────────────
const displayBranchCode = computed(() => {
  const code = reportStore.filters.branchCode
  if (!code || code === 'All') return 'All Branches'
  
  // หา branch ที่มี code ตรงกัน
  const branch = branchOptions.value.find(b => b.code === code)
  return branch ? `${branch.displayCode} (${code})` : code
})

// ใน report component

// 1. เพิ่ม computed property ตรวจสอบ user
const currentUserBranch = computed(() => {
  const user = currentUser.value
  if (!user) return null
  
  return {
    userId: user.EMPCODE || user.USER_ID || user.username || '',
    branchCode: user.BRN_CODE?.replace('LVB', '') || '',
    branchDisplay: user.BRN_CODE || '',
    branchName: user.BRN_NAME || '',
    department: user.DEPARTMENT || user.DEPT_CODE || ''
  }
})

// 2. แก้ initializeFilters
const initializeFilters = () => {
  const user = currentUser.value
  if (!user) return

  console.log('User data:', user) 

  reportStore.filters.teller = `${user.USERAD} - ${user.EMPNAME}` || 'ALL'

  // ใช้ branch จาก user โดยตรง
  if (user.BRN_CODE) {
    // ตัด LVB ออกให้เหลือแค่ตัวเลข
    const branchNumber = user.BRN_CODE.replace('LVB', '')
    reportStore.filters.branchCode = branchNumber
    
    // หาชื่อ branch
    const matchingBranch = branchOptions.value.find(b => 
      b.code === branchNumber || b.displayCode === user.BRN_CODE
    )
    
    if (matchingBranch) {
      reportStore.filters.branch = matchingBranch.name
    } else {
      // ถ้าไม่เจอ ใช้ department หรือ branch name ที่มี
      reportStore.filters.branch = user.BRN_NAME || user.DEPARTMENT || `Branch ${branchNumber}`
    }
    
    console.log('Set branch to:', branchNumber, reportStore.filters.branch)
  }

  // ไม่ต้องเซ็ต teller
  // reportStore.filters.teller = ''
  
  // รีเฟรชข้อมูลทันที
  if (reportStore.previewLoaded) {
    reportStore.previewReport()
  }
}

// 3. เพิ่ม watch เมื่อ branch เปลี่ยน
watch(() => currentUserBranch.value?.branchCode, (newBranch) => {
  if (newBranch && newBranch !== reportStore.filters.branchCode) {
    reportStore.filters.branchCode = newBranch
    reportStore.previewReport()
  }
}, { immediate: true })

// 4. แสดง branch ปัจจุบันใน UI
const displayCurrentBranch = computed(() => {
  const branch = currentUserBranch.value
  if (!branch) return 'ไม่พบข้อมูล'
  
  return `${branch.branchDisplay} (${branch.branchCode}) - ${branch.branchName || branch.department}`
})

// ─── Handle branch selection changes ─────────────────────────────────────
const handleBranchChange = (value) => {
  // value คือ branch name
  if (value === 'All') {
    reportStore.filters.branchCode = 'All'
    return
  }
  
  const matchingBranch = branchOptions.value.find(b => b.name === value)
  if (matchingBranch) {
    // ใช้ code ที่ไม่มี LVB
    reportStore.filters.branchCode = matchingBranch.code
  }
}

const handleBranchCodeChange = (value) => {
  // value คือ branch code ที่ไม่มี LVB (010)
  if (value === 'All') {
    reportStore.filters.branch = 'All'
    return
  }
  
  const matchingBranch = branchOptions.value.find(b => b.code === value)
  if (matchingBranch) {
    reportStore.filters.branch = matchingBranch.name
  }
}

// ─── Computed ─────────────────────────────────────────────────────────────
const tablePagination = computed(() => ({
  pageSize: reportStore.pageSize,
  total: reportStore.filteredData.length,
  showTotal: (total, range) => `${range[0]}–${range[1]} of ${total} transactions`,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
}))

// ─── Watch for filter changes to update preview ──────────────────────────
watch(
  () => [reportStore.filters.branchCode, reportStore.filters.branch, reportStore.filters.dateFrom, reportStore.filters.dateTo],
  () => {
    // ถ้ามีการเปลี่ยน branch และ preview ถูกโหลดแล้ว ให้ refresh preview
    if (reportStore.previewLoaded) {
      reportStore.previewReport()
    }
  },
  { deep: true }
)

// ─── Methods ──────────────────────────────────────────────────────────────
const formatDateDisplay = (date) => {
  if (!date) return '—'
  return dayjs.isDayjs(date) ? date.format('DD/MM/YYYY') : dayjs(date).format('DD/MM/YYYY')
}

const getStatusColor = (status) => {
  const colors = { 'A': 'green', 'F': 'red', 'U': 'orange', 'R': 'red' }
  return colors[status] || 'default'
}

const handlePreview = async () => {
  await reportStore.previewReport()
}

const handleExport = async () => {
  await reportStore.exportReport(reportStore.selectedFormat)
}

const handleReset = () => {
  reportStore.resetFilters()
  // Re-apply localStorage filters after reset
  initializeFilters()
  
  // ถ้า preview ถูกโหลดอยู่ ให้ refresh
  if (reportStore.previewLoaded) {
    reportStore.previewReport()
  }
}

const handleTableChange = (pagination) => {
  reportStore.setPage(pagination.current)
  reportStore.setPageSize(pagination.pageSize)
}

const openDetailModal = (record) => {
  reportStore.openDetailModal(record)
}

// ─── Initialize on mount ─────────────────────────────────────────────────
onMounted(() => {
  initializeFilters()
})
</script>

<style scoped>
/* เพิ่ม style สำหรับ readonly input */
.custom-input.teller-readonly {
  background-color: #f8fafc !important;
  cursor: default !important;
  border-color: #0A146E !important;
  opacity: 0.9;
}

.custom-input.teller-readonly:hover {
  border-color: #0A146E !important;
  background-color: #f1f5f9 !important;
}

.custom-input.teller-readonly:focus {
  box-shadow: 0 0 0 3px rgba(10,20,110,0.1) !important;
}

/* ส่วน style อื่นๆ เหมือนเดิม */
.error-text {
  color: #ef4444;
  background: #fee2e2;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
  display: block;
}

/* ─── Layout ─── */
.report-container {
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
  font-family: 'Inter', 'IBM Plex Sans', 'Segoe UI', -apple-system, sans-serif;
}

/* ─── Banking Header ─── */
.banking-header {
  background: linear-gradient(135deg, #0A146E 0%, #1e1a7e 100%);
  border-radius: 16px;
  padding: 24px 28px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  color: white;
  box-shadow: 0 8px 24px rgba(10, 20, 110, 0.2);
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
}
.header-left { flex: 1; }
.module-tag {
  background: rgba(255,255,255,0.15) !important;
  border: 1px solid rgba(255,255,255,0.3) !important;
  color: white !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  border-radius: 6px;
  padding: 4px 10px !important;
}
.main-title {
  font-size: 26px; font-weight: 700; margin: 0 0 4px;
  color: white; letter-spacing: -0.5px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.sub-title { font-size: 14px; opacity: 0.9; margin: 0; }
.header-right { display: flex; align-items: center; }
.header-controls {
  display: flex; align-items: center;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  padding: 8px 16px; border-radius: 40px;
  border: 1px solid rgba(255,255,255,0.2);
}
.quick-stat {
  display: flex; align-items: center; gap: 8px;
  padding: 4px 12px;
  background: rgba(255,255,255,0.15);
  border-radius: 30px;
  transition: all 0.2s;
}
.quick-stat:hover { background: rgba(255,255,255,0.25); }
.stat-icon { font-size: 14px; opacity: 0.9; }
.stat-number { font-weight: 700; font-size: 16px; }
.ctrl-divider {
  height: 20px !important;
  border-color: rgba(255,255,255,0.3) !important;
  margin: 0 6px !important;
}
.reset-btn-header {
  color: white !important;
  border-color: rgba(255,255,255,0.4) !important;
  border-radius: 30px !important;
  font-weight: 500 !important;
  transition: all 0.2s !important;
}
.reset-btn-header:hover {
  background: rgba(255,255,255,0.15) !important;
  border-color: rgba(255,255,255,0.6) !important;
}

/* ─── Filter Card ─── */
.filter-card {
  background: white;
  border-radius: 16px;
  padding: 24px 28px;
  margin-bottom: 24px;
  box-shadow: 0 4px 16px rgba(10,20,110,0.08);
  border: 1px solid rgba(10,20,110,0.06);
  transition: all 0.2s;
}
.filter-card:hover { box-shadow: 0 8px 24px rgba(10,20,110,0.12); }
.filter-card-title {
  display: flex; align-items: center; gap: 8px;
  font-size: 14px; font-weight: 600; color: #0A146E;
  margin-bottom: 20px; padding-bottom: 16px;
  border-bottom: 2px solid #eef2f6;
}
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label {
  font-size: 11px; font-weight: 600; color: #475569;
  text-transform: uppercase; letter-spacing: 0.4px; margin-left: 4px;
}
.w-full { width: 100% !important; }

.custom-input,
.custom-select,
.custom-datepicker {
  border-radius: 10px !important;
  border: 1.5px solid #e2e8f0 !important;
  transition: all 0.2s !important;
  font-size: 13px !important;
  height: 42px !important;
}
.custom-input:hover,
.custom-select:hover,
.custom-datepicker:hover {
  border-color: #0A146E !important;
  background: #f8fafc !important;
}
.custom-input:focus,
.custom-select.ant-select-focused,
.custom-datepicker.ant-picker-focused {
  border-color: #0A146E !important;
  box-shadow: 0 0 0 3px rgba(10,20,110,0.1) !important;
}
:deep(.custom-select .ant-select-selector) {
  border-radius: 10px !important;
  border: 1.5px solid #e2e8f0 !important;
  height: 42px !important;
  padding: 4px 12px !important;
}
:deep(.custom-select.ant-select-focused .ant-select-selector) {
  border-color: #0A146E !important;
  box-shadow: 0 0 0 3px rgba(10,20,110,0.1) !important;
}
:deep(.custom-datepicker .ant-picker-input) { height: 42px; }
:deep(.custom-datepicker .ant-picker-input input) { font-size: 13px; }

.option-with-icon { display: flex; align-items: center; gap: 8px; }
.status-option { display: flex; align-items: center; gap: 8px; padding: 2px 0; }
.status-option.authorized  { color: #10b981; }
.status-option.unauthorized{ color: #f59e0b; }
.status-option.rejected    { color: #ef4444; }

/* ─── Filter Actions ─── */
.filter-actions {
  display: flex; align-items: center;
  justify-content: space-between; flex-wrap: wrap;
  gap: 16px; margin-top: 24px; padding-top: 20px;
  border-top: 2px solid #eef2f6;
}
.export-format-row { display: flex; align-items: center; gap: 12px; }
.format-label {
  font-size: 12px; font-weight: 600; color: #475569;
  text-transform: uppercase; letter-spacing: 0.4px;
}
.format-chips { display: flex; gap: 8px; }
.format-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 16px; border-radius: 40px;
  font-size: 12px; font-weight: 600; cursor: pointer;
  transition: all 0.2s; user-select: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.02);
}
.format-chip.xlsx { background: #f0fdf4; border: 1px solid #10b981; color: #059669; }
.format-chip.xlsx.active, .format-chip.xlsx:hover {
  background: #10b981; color: white;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(16,185,129,0.3);
}
.format-chip.pdf { background: #fff7ed; border: 1px solid #f59e0b; color: #d97706; }
.format-chip.pdf.active, .format-chip.pdf:hover {
  background: #f59e0b; color: white;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(245,158,11,0.3);
}
.format-chip.csv { background: #eff6ff; border: 1px solid #3b82f6; color: #1d4ed8; }
.format-chip.csv.active, .format-chip.csv:hover {
  background: #3b82f6; color: white;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(59,130,246,0.3);
}

.action-btn {
  height: 42px !important; padding: 0 20px !important;
  border-radius: 10px !important; font-weight: 600 !important;
  font-size: 13px !important; display: inline-flex !important;
  align-items: center !important; gap: 8px !important;
  transition: all 0.2s !important; box-shadow: 0 2px 4px rgba(0,0,0,0.02) !important;
}
.clear-btn {
  background: white !important; border: 1.5px solid #e2e8f0 !important; color: #475569 !important;
}
.clear-btn:hover {
  background: #f1f5f9 !important; border-color: #94a3b8 !important;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
}
.preview-btn {
  background: linear-gradient(135deg, #0A146E 0%, #1e1a7e 100%) !important;
  border: none !important; color: white !important;
}
.preview-btn:hover {
  transform: translateY(-2px); box-shadow: 0 8px 16px rgba(10,20,110,0.3) !important;
}
.export-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
  border: none !important; color: white !important;
}
.export-btn:hover:not(:disabled) {
  transform: translateY(-2px); box-shadow: 0 8px 16px rgba(16,185,129,0.3) !important;
}
.export-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ─── Preview Section ─── */
.preview-section {
  background: white; border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10,20,110,0.08);
  border: 1px solid rgba(10,20,110,0.06);
  overflow: hidden; animation: slideUp 0.3s ease;
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.preview-header {
  display: flex; align-items: flex-start;
  justify-content: space-between; padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  flex-wrap: wrap; gap: 12px;
}
.preview-title-row {
  display: flex; align-items: center; gap: 10px;
  font-weight: 700; color: #1e293b; margin-bottom: 6px;
}
.preview-title-text { font-size: 16px; color: #0A146E; }
.preview-subtitle   { font-size: 12px; color: #64748b; }
.preview-meta       { display: flex; align-items: center; gap: 16px; }
.meta-generated {
  font-size: 12px; color: #94a3b8; background: white;
  padding: 6px 12px; border-radius: 30px; border: 1px solid #e2e8f0;
}
.view-detail-btn {
  border-radius: 30px !important; height: 36px !important;
  padding: 0 16px !important; font-size: 12px !important;
  font-weight: 500 !important; border: 1.5px solid #0A146E !important;
  color: #0A146E !important; background: white !important;
}
.view-detail-btn:hover {
  background: #0A146E !important; color: white !important;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(10,20,110,0.2) !important;
}

/* ─── Summary Stats ─── */
.summary-stats-row { border-bottom: 1px solid #e2e8f0; display: flex; }
.summary-cell {
  padding: 20px 24px; border-right: 1px solid #e2e8f0;
  flex: 1; transition: all 0.2s;
}
.summary-cell:hover { background: #f8fafc; }
.summary-cell:last-child { border-right: none; }
.summary-value { font-size: 16px; font-weight: 700; line-height: 1; margin-bottom: 6px; }
.summary-value.navy   { color: #0A146E; }
.summary-value.green  { color: #10b981; }
.summary-value.blue   { color: #3b82f6; }
.summary-value.purple { color: #8b5cf6; }
.summary-label {
  font-size: 11px; font-weight: 600; color: #64748b;
  text-transform: uppercase; letter-spacing: 0.4px;
}

/* ─── Report Info Bar ─── */
.report-info-bar {
  display: flex; gap: 28px; flex-wrap: wrap;
  padding: 12px 24px; background: #fafbfc;
  border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #64748b;
}
.report-info-bar strong {
  color: #1e293b; font-weight: 600; background: white;
  padding: 4px 8px; border-radius: 6px; margin-left: 6px; border: 1px solid #e2e8f0;
}

/* ─── Table ─── */
.table-wrapper { overflow-x: auto; border-radius: 0 0 16px 16px; }
:deep(.report-table .ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
  color: #0A146E !important; font-weight: 700 !important;
  font-size: 11px !important; text-transform: uppercase;
  letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0 !important;
  padding: 12px 12px !important; white-space: nowrap;
}
:deep(.report-table .ant-table-tbody > tr > td) {
  padding: 10px 12px !important; border-bottom: 1px solid #f1f5f9 !important;
  font-size: 12px !important; transition: all 0.2s;
}
:deep(.report-table .ant-table-tbody > tr:hover > td) {
  background: #f0f4ff !important; cursor: pointer;
}

/* ─── Pagination styling ─── */
:deep(.report-table .ant-pagination) {
  padding: 16px 24px;
  margin: 0 !important;
  background: #fafbfc;
  border-top: 1px solid #e2e8f0;
}
:deep(.report-table .ant-pagination-item) {
  border-radius: 8px !important;
  border: 1.5px solid #e2e8f0 !important;
  font-weight: 600;
  transition: all 0.2s;
}
:deep(.report-table .ant-pagination-item:hover),
:deep(.report-table .ant-pagination-item-active) {
  border-color: #0A146E !important;
  background: #0A146E !important;
}
:deep(.report-table .ant-pagination-item:hover a),
:deep(.report-table .ant-pagination-item-active a) {
  color: white !important;
}
:deep(.report-table .ant-pagination-prev button),
:deep(.report-table .ant-pagination-next button) {
  border-radius: 8px !important;
  border: 1.5px solid #e2e8f0 !important;
}
:deep(.report-table .ant-pagination-prev:hover button),
:deep(.report-table .ant-pagination-next:hover button) {
  border-color: #0A146E !important;
  color: #0A146E !important;
}

.mono-text {
  font-family: 'IBM Plex Mono', 'Monaco', monospace;
  font-size: 11px; color: #475569;
  background: #f8fafc; padding: 2px 4px; border-radius: 4px;
}
.ellipsis-cell {
  max-width: 160px; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; display: inline-block; vertical-align: middle;
}
.amount-text { font-weight: 700; color: #0A146E; font-size: 12px; }
.amount-text.large { font-size: 16px; }
.charge-text { font-weight: 600; color: #64748b; }
.charge-text.large { font-size: 16px; }
.text-muted { color: #94a3b8; }

.view-btn {
  font-size: 11px !important; height: 28px !important; padding: 0 12px !important;
  display: inline-flex !important; align-items: center !important; gap: 6px !important;
  border-radius: 30px !important; border: 1.5px solid #0A146E !important;
  color: #0A146E !important; background: white !important; font-weight: 600 !important;
}
.view-btn:hover {
  background: #0A146E !important; color: white !important;
  transform: translateY(-2px); box-shadow: 0 4px 8px rgba(10,20,110,0.2) !important;
}

/* ─── Empty State ─── */
.empty-state { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 48px; color: #cbd5e1; margin-bottom: 16px; display: block; }
.empty-state h3 { font-size: 16px; color: #64748b; margin-bottom: 8px; font-weight: 600; }
.empty-state p  { font-size: 13px; color: #94a3b8; }

/* ─── Responsive ─── */
@media (max-width: 768px) {
  .banking-header   { flex-direction: column; gap: 16px; }
  .summary-stats-row{ flex-wrap: wrap; }
  .summary-cell     { min-width: 50%; }
  .filter-actions   { flex-direction: column; align-items: flex-start; }
  .preview-header   { flex-direction: column; }
  .preview-meta     { width: 100%; justify-content: space-between; }
}
</style>