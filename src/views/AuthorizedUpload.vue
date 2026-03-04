<!-- BatchAuthorization.vue -->
<template>
  <div class="batch-authorization-container">
    <!-- Header Section with Banking Style -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="blue">BATCH PROCESSING</a-tag>
          <h1 class="main-title">Batch Authorization Status</h1>
          <p class="sub-title">Monitor and authorize transfer batches with detailed processing results</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Batches">
            <div class="quick-stat">
              <database-outlined class="stat-icon" />
              <span class="stat-number">{{ batches.length }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Status Filter -->
          <a-select
            v-model:value="selectedStatus"
            placeholder="Filter Status"
            style="width: 160px"
            size="small"
            class="status-filter"
            allow-clear
          >
            <a-select-option value="processing">
              <a-tag color="blue" size="small">Processing</a-tag>
            </a-select-option>
            <a-select-option value="partially_completed">
              <a-tag color="purple" size="small">Partial</a-tag>
            </a-select-option>
            <a-select-option value="completed">
              <a-tag color="green" size="small">Completed</a-tag>
            </a-select-option>
            <a-select-option value="failed">
              <a-tag color="red" size="small">Failed</a-tag>
            </a-select-option>
          </a-select>
          
          <!-- Refresh Button -->
          <a-button 
            type="primary" 
            size="small"
            @click="loadBatches" 
            :loading="loading"
            class="refresh-btn"
          >
            <template #icon>
              <reload-outlined />
            </template>
            Refresh
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Performance Metrics Dashboard -->
    <a-row :gutter="[12, 12]" class="metrics-dashboard">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalSuccess }}</div>
            <div class="metric-label">Successful Transfers</div>
            <div class="metric-trend" v-if="successRate > 0">
              <arrow-up-outlined /> {{ successRate }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card warning">
          <div class="metric-icon">
            <clock-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalFailed }}</div>
            <div class="metric-label">Failed Transfers</div>
            <div class="metric-trend negative" v-if="failureRate > 0">
              <arrow-up-outlined /> {{ failureRate }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <database-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ totalTransfers }}</div>
            <div class="metric-label">Total Transfers</div>
            <div class="metric-sub">{{ batches.length }} batches</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <dollar-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatCurrency(totalBatchAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ avgBatchAmount }} avg/batch</div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- Main Content Area -->
    <div class="main-content">
      <!-- Quick Actions Bar -->
      <div class="quick-actions-bar">
        <a-space>
          <a-button 
            @click="handleRefresh" 
            :loading="loading"
            class="quick-btn refresh"
            size="small"
          >
            <reload-outlined />
            Refresh Data
          </a-button>
          <a-button 
            @click="exportBatchReport" 
            class="quick-btn export"
            :loading="exportLoading"
            size="small"
          >
            <export-outlined />
            Export Report
          </a-button>
        </a-space>
        
        <!-- Search and Filter -->
        <div class="filter-section">
          <a-input-search
            v-model:value="searchText"
            placeholder="Search batch ID or creator..."
            style="width: 240px"
            @search="handleSearch"
            allow-clear
            size="small"
            class="batch-search"
          >
            <template #prefix>
              <search-outlined />
            </template>
          </a-input-search>
          
          <a-button 
            type="text" 
            size="small"
            @click="toggleAdvancedFilters"
            class="filter-toggle"
          >
            <filter-outlined />
            Filters
          </a-button>
        </div>
      </div>

      <!-- Batch Table -->
      <div class="batch-table-container">
        <a-table
          :data-source="filteredBatches"
          :columns="columns"
          :loading="loading"
          :pagination="{
            pageSize: 12,
            showSizeChanger: true,
            showQuickJumper: true,
            size: 'small',
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} batches`
          }"
          row-key="batchId"
          size="small"
          :scroll="{ x: '100%' }"
          class="banking-table"
        >
          <!-- Batch ID Column -->
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'batchId'">
              <div class="batch-id-cell">
                <div class="batch-id-code">{{ record.batchId }}</div>
                <div class="batch-meta">
                  <span class="batch-creator">{{ record.createdBy || 'N/A' }}</span>
                  <span class="batch-date">{{ formatDateShort(record.createdAt) }}</span>
                </div>
              </div>
            </template>

            <!-- Status -->
            <template v-if="column.key === 'status'">
              <div class="status-cell">
                <a-tag :color="getStatusColor(record.status)" class="status-tag" size="small">
                  <component :is="getStatusIcon(record.status)" />
                  {{ getStatusText(record.status) }}
                </a-tag>
                <div v-if="record.authorizedAt" class="auth-info">
                  <div class="auth-time">{{ formatTimeShort(record.authorizedAt) }}</div>
                  <div v-if="record.authorizedBy" class="auth-user">{{ record.authorizedBy }}</div>
                </div>
              </div>
            </template>

            <!-- Statistics -->
            <template v-if="column.key === 'statistics'">
              <div class="stats-cell">
                <div class="stats-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ width: getSuccessRate(record) + '%' }"
                    ></div>
                  </div>
                  <div class="stats-numbers">
                    <span class="success-count">{{ getSuccessCount(record) }}</span>
                    <span class="total-count">/{{ record.totalRows }}</span>
                  </div>
                </div>
                <div class="stats-details">
                  <span class="stat-detail success">✓ {{ getSuccessCount(record) }}</span>
                  <span class="stat-detail failed">✗ {{ getFailedCount(record) }}</span>
                </div>
              </div>
            </template>

            <!-- Amount -->
            <template v-if="column.key === 'amount'">
              <div class="amount-cell">
                <div class="amount-main">{{ formatCurrency(record.totalAmount) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.debitCurrency || 'VND' }}</span>
                  <span class="transfer-count">{{ record.totalRows }} trx</span>
                </div>
              </div>
            </template>

            <!-- Processed Time -->
            <template v-if="column.key === 'processedAt'">
              <div class="time-cell">
                <div v-if="record.processedAt" class="processed-time">
                  {{ formatDateTimeShort(record.processedAt) }}
                </div>
                <div v-else class="not-processed">-</div>
                <div v-if="record.processingTime" class="duration">
                  {{ record.processingTime }}
                </div>
              </div>
            </template>

            <!-- Actions -->
            <template v-if="column.key === 'actions'">
              <div class="action-buttons">

                <!-- View Details - ทุกคนเห็น -->
                <a-tooltip title="View Details">
                  <a-button 
                    size="small" 
                    type="link"
                    @click="handleViewDetails(record)"
                    class="action-btn view"
                  >
                    <eye-outlined />
                  </a-button>
                </a-tooltip>

                <!-- <template v-if="isChecker">
                  <a-tooltip 
                    :title="getAuthorizeTooltip(record)"
                    :color="record.status === 'partially_completed' ? 'blue' : 'green'"
                  >
                    <a-button
                      size="small"
                      :type="record.status === 'partially_completed' ? 'primary' : 'default'"
                      @click="handleAuthorizeBatch(record)"
                      :disabled="!canAuthorize(record)"
                      :loading="authorizingBatchId === record.batchId"
                      class="action-btn authorize"
                    >
                      <safety-certificate-outlined />
                    </a-button>
                  </a-tooltip>
                  <a-tooltip title="Reject Batch" v-if="canReject(record)">
                    <a-button
                      size="small"
                      danger
                      type="text"
                      @click="handleRejectBatch(record)"
                      class="action-btn reject"
                    >
                      <close-outlined />
                    </a-button>
                  </a-tooltip>
                </template> -->

                <!-- ถ้าไม่ใช่ Checker (Maker หรือ role อื่นๆ) ให้แสดงแค่ปุ่ม View และ Delete -->
                <template v-if="!isChecker">
                  <!-- Delete Button - เฉพาะ batch ที่มีสถานะ pending -->
                  <a-tooltip title="Delete Batch" v-if="record.status === 'pending'">
                    <a-button
                      size="small"
                      danger
                      type="text"
                      @click="handleDeleteBatch(record)"
                      class="action-btn delete"
                    >
                      <delete-outlined />
                    </a-button>
                  </a-tooltip>
                </template>
              </div>
            </template>
          </template>

          <!-- Empty State -->
          <template #emptyText>
            <div class="empty-state">
              <file-search-outlined class="empty-icon" />
              <div class="empty-text">
                <h3>No batches found</h3>
                <p v-if="selectedStatus">
                  No batches with status "{{ selectedStatus }}"
                </p>
                <p v-else>
                  All batches have been processed or are pending
                </p>
              </div>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Batch Details Modal - ปรับปรุงเต็มรูปแบบ -->
    <a-modal
      v-model:open="showDetailsModal"
      :title="`Batch Details - ${selectedBatch?.batchId || ''}`"
      width="100%"
      :footer="null"
      class="batch-details-modal"
      centered
      :body-style="{ padding: '24px' }"
    >
      <div v-if="selectedBatch" class="batch-details-content">
        <!-- Batch Header -->
        <div class="batch-header">
          <div class="batch-info">
            <a-tag :color="getStatusColor(selectedBatch.status)" class="batch-status-tag">
              <component :is="getStatusIcon(selectedBatch.status)" />
              {{ getStatusText(selectedBatch.status) }}
            </a-tag>
            <div class="batch-id-large">{{ selectedBatch.batchId }}</div>
          </div>
          <div class="batch-metrics">
            <div class="metric-item">
              <div class="metric-value">{{ selectedBatch.totalRows }}</div>
              <div class="metric-label">Total Transfers</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ formatCurrency(selectedBatch.totalAmount) }}</div>
              <div class="metric-label">Total Amount</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ getSuccessRate(selectedBatch) }}%</div>
              <div class="metric-label">Success Rate</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ selectedBatch.processedCount || 0 }}</div>
              <div class="metric-label">Processed</div>
            </div>
          </div>
        </div>

        <!-- Batch Information Tabs -->
        <a-tabs v-model:activeKey="activeTab" class="batch-tabs">
          <!-- Tab 1: Transfer Details -->
          <a-tab-pane key="transfers" tab="Transfer Details">
            <!-- Summary Statistics -->
            <div class="results-summary">
              <a-row :gutter="[16, 16]">
                <a-col :span="6">
                  <div class="result-stat success">
                    <div class="stat-icon">
                      <check-circle-outlined />
                    </div>
                    <div class="stat-content">
                      <div class="stat-number">{{ getSuccessCount(selectedBatch) }}</div>
                      <div class="stat-label">Success</div>
                    </div>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="result-stat failed">
                    <div class="stat-icon">
                      <close-circle-outlined />
                    </div>
                    <div class="stat-content">
                      <div class="stat-number">{{ getFailedCount(selectedBatch) }}</div>
                      <div class="stat-label">Failed</div>
                    </div>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="result-stat error">
                    <div class="stat-icon">
                      <exclamation-circle-outlined />
                    </div>
                    <div class="stat-content">
                      <div class="stat-number">{{ getErrorCount(selectedBatch) }}</div>
                      <div class="stat-label">Errors</div>
                    </div>
                  </div>
                </a-col>
                <a-col :span="6">
                  <div class="result-stat total">
                    <div class="stat-icon">
                      <database-outlined />
                    </div>
                    <div class="stat-content">
                      <div class="stat-number">{{ selectedBatch.totalRows }}</div>
                      <div class="stat-label">Total</div>
                    </div>
                  </div>
                </a-col>
              </a-row>
            </div>

            <!-- Transfer Search and Filter -->
            <div class="transfer-filter-bar">
              <a-input-search
                v-model:value="transferSearchText"
                placeholder="Search by sender/receiver name, account no..."
                style="width: 300px"
                size="small"
                allow-clear
              >
                <template #prefix>
                  <search-outlined />
                </template>
              </a-input-search>
              
              <a-select
                v-model:value="transferStatusFilter"
                placeholder="Filter by status"
                style="width: 150px"
                size="small"
                allow-clear
              >
                <a-select-option value="success">Success</a-select-option>
                <a-select-option value="failed">Failed</a-select-option>
                <a-select-option value="error">Error</a-select-option>
                <a-select-option value="pending">Pending</a-select-option>
              </a-select>
            </div>

            <!-- Transfers Table - แสดงรายการโอนทั้งหมด -->
            <div class="transfers-table-container">
              <a-table
                :data-source="filteredTransferList"
                :columns="transferColumns"
                :pagination="{ 
                  pageSize: transferPageSize, 
                  showSizeChanger: true,
                  pageSizeOptions: ['10', '20', '50', '100'],
                  showTotal: (total) => `Total ${total} transfers`
                }"
                row-key="key"
                size="small"
                :scroll="{ x: 2000, y: 500 }"
                class="transfer-table"
                @change="handleTransferTableChange"
              >
                <!-- Row Number -->
                <template #bodyCell="{ column, record, index }">
                  <template v-if="column.key === 'no'">
                    {{ record.NO || record.no || index + 1 }}
                  </template>
                  
                  <!-- Sender Information -->
                  <template v-if="column.key === 'sender'">
                    <div class="sender-info">
                      <div class="sender-name">{{ record.Sender_name || record.senderName || 'N/A' }}</div>
                      <div class="sender-detail">
                        <span>ID: {{ record.Sender_identity_no || record.senderIdentityNo || 'N/A' }}</span>
                        <span>({{ record.Sender_identity_type || record.senderIdentityType || 'ID' }})</span>
                      </div>
                      <div v-if="record.Sender_date_of_birth || record.senderDob" class="sender-detail">
                        DOB: {{ formatDateShort(record.Sender_date_of_birth || record.senderDob) }}
                      </div>
                      <div class="sender-address" :title="record.Sender_address || record.senderAddress">
                        {{ truncateText(record.Sender_address || record.senderAddress, 50) }}
                      </div>
                    </div>
                  </template>

                  <!-- Receiver Information -->
                  <template v-if="column.key === 'receiver'">
                    <div class="receiver-info">
                      <div class="receiver-name">{{ record.Receiver_name || record.receiverName || 'N/A' }}</div>
                      <div class="receiver-detail">
                        <span>Acc: {{ record.Account_no || record.accountNo || 'N/A' }}</span>
                      </div>
                      <div class="receiver-detail">
                        <span>BIC: {{ record.BIC_Receiver || record.bicReceiver || 'N/A' }}</span>
                        <span v-if="record.Country_code || record.countryCode">({{ record.Country_code || record.countryCode }})</span>
                      </div>
                      <div class="receiver-address" :title="record.Receiver_address || record.receiverAddress">
                        {{ truncateText(record.Receiver_address || record.receiverAddress, 50) }}
                      </div>
                    </div>
                  </template>

                  <!-- Transfer Amount -->
                  <template v-if="column.key === 'amount'">
                    <div class="amount-cell">
                      <div class="amount-main">{{ formatCurrency(record.Transfer_amount || record.amount) }}</div>
                      <div class="currency-code">{{ selectedBatch.debitCurrency || 'VND' }}</div>
                    </div>
                  </template>

                  <!-- Processing Status -->
                  <template v-if="column.key === 'processingStatus'">
                    <div class="processing-status-cell">
                      <a-tag 
                        :color="getTransferStatusColor(record.processingStatus || record.status)"
                        class="status-tag"
                      >
                        <component :is="getTransferStatusIcon(record.processingStatus || record.status)" />
                        {{ getTransferStatusText(record.processingStatus || record.status) }}
                      </a-tag>
                      <div v-if="record.attempts && record.attempts > 1" class="attempts-badge">
                        Attempt {{ record.attempts }}
                      </div>
                    </div>
                  </template>

                  <!-- Processing Message/Error -->
                  <template v-if="column.key === 'message'">
                    <div class="message-content">
                      <div v-if="record.message" class="success-message">
                        {{ record.message }}
                      </div>
                      <div v-else-if="record.errorMessage" class="error-detail">
                        {{ record.errorMessage }}
                      </div>
                      <div v-else-if="record.data?.error" class="error-detail">
                        {{ record.data.error }}: {{ record.data.message }}
                      </div>
                      <div v-else class="no-message">
                        -
                      </div>
                    </div>
                  </template>

                  <!-- Attempts -->
                  <template v-if="column.key === 'attempts'">
                    <div class="attempts-cell">
                      <span v-if="record.attempts">{{ record.attempts }}</span>
                      <span v-else class="no-attempts">1</span>
                    </div>
                  </template>

                  <!-- Processed Time -->
                  <template v-if="column.key === 'processedAt'">
                    <div class="processed-time-cell">
                      {{ formatDateTimeShort(record.processedAt || record.processed_at) }}
                    </div>
                  </template>

                  <!-- Actions -->
                  <template v-if="column.key === 'actions'">
                    <div class="transfer-actions">
                      <a-tooltip title="View Full Details">
                        <a-button 
                          size="small" 
                          type="link"
                          @click="viewTransferDetails(record)"
                          class="transfer-action-btn"
                        >
                          <eye-outlined />
                        </a-button>
                      </a-tooltip>
                    </div>
                  </template>
                </template>

                <!-- Empty State -->
                <template #emptyText>
                  <div class="empty-state small">
                    <file-search-outlined class="empty-icon" />
                    <div class="empty-text">
                      <p>No transfer records found</p>
                    </div>
                  </div>
                </template>
              </a-table>
            </div>
          </a-tab-pane>

          <!-- Tab 2: Batch Information -->
          <a-tab-pane key="batch-info" tab="Batch Information">
            <a-row :gutter="[24, 24]">
              <a-col :span="12">
                <a-card size="small" title="Batch Details" class="info-card">
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">Batch ID:</span>
                      <span class="value">{{ selectedBatch.batchId }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Product:</span>
                      <span class="value">{{ selectedBatch.product || 'OS30' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Status:</span>
                      <span class="value">
                        <a-tag :color="getStatusColor(selectedBatch.status)">
                          {{ getStatusText(selectedBatch.status) }}
                        </a-tag>
                      </span>
                    </div>
                    <div class="info-row">
                      <span class="label">Created By:</span>
                      <span class="value">{{ selectedBatch.createdBy || 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Created At:</span>
                      <span class="value">{{ formatFullDateTime(selectedBatch.createdAt) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Last Updated:</span>
                      <span class="value">{{ formatFullDateTime(selectedBatch.updatedAt) }}</span>
                    </div>
                  </div>
                </a-card>
              </a-col>
              
              <a-col :span="12">
                <a-card size="small" title="Financial Information" class="info-card">
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">Total Amount:</span>
                      <span class="value highlight">{{ formatCurrency(selectedBatch.totalAmount) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Currency:</span>
                      <span class="value">{{ selectedBatch.debitCurrency || 'VND' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Total Transfers:</span>
                      <span class="value">{{ selectedBatch.totalRows }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Processed Count:</span>
                      <span class="value">{{ selectedBatch.processedCount || 0 }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Failed Count:</span>
                      <span class="value error">{{ selectedBatch.failedCount || 0 }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Success Rate:</span>
                      <span class="value success">{{ getSuccessRate(selectedBatch) }}%</span>
                    </div>
                  </div>
                </a-card>
              </a-col>

              <a-col :span="12">
                <a-card size="small" title="Debit Account Information" class="info-card">
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">GL Account:</span>
                      <span class="value">{{ selectedBatch.debitGLAccount || 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Branch:</span>
                      <span class="value">{{ selectedBatch.debitBranch || 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Currency:</span>
                      <span class="value">{{ selectedBatch.debitCurrency || 'VND' }}</span>
                    </div>
                  </div>
                </a-card>
              </a-col>

              <a-col :span="12">
                <a-card size="small" title="Credit Account Information" class="info-card">
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">Account:</span>
                      <span class="value">{{ selectedBatch.creditAccount || 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Branch:</span>
                      <span class="value">{{ selectedBatch.creditBranch || 'N/A' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Currency:</span>
                      <span class="value">{{ selectedBatch.creditCurrency || 'VND' }}</span>
                    </div>
                  </div>
                </a-card>
              </a-col>

              <a-col :span="24">
                <a-card size="small" title="Banking Information" class="info-card">
                  <a-row :gutter="[16, 16]">
                    <a-col :span="12">
                      <div class="info-row">
                        <span class="label">Ordering BIC:</span>
                        <span class="value">{{ selectedBatch.orderingBIC || 'N/A' }}</span>
                      </div>
                      <div class="info-row">
                        <span class="label">Ordering Country:</span>
                        <span class="value">{{ selectedBatch.orderingCountryCode || 'N/A' }}</span>
                      </div>
                    </a-col>
                    <a-col :span="12">
                      <div class="info-row">
                        <span class="label">Receiving BIC:</span>
                        <span class="value">{{ selectedBatch.receivingBIC || 'N/A' }}</span>
                      </div>
                      <div class="info-row">
                        <span class="label">Receiving Country:</span>
                        <span class="value">{{ selectedBatch.receivingCountryCode || 'N/A' }}</span>
                      </div>
                    </a-col>
                  </a-row>
                </a-card>
              </a-col>
            </a-row>
          </a-tab-pane>

          <!-- Tab 3: Authorization History -->
          <a-tab-pane key="auth-history" tab="Authorization History">
            <a-card size="small" class="info-card">
              <div class="timeline">
                <div class="timeline-item" v-if="selectedBatch.createdAt">
                  <div class="timeline-icon created">
                    <file-add-outlined />
                  </div>
                  <div class="timeline-content">
                    <div class="timeline-title">Batch Created</div>
                    <div class="timeline-time">{{ formatFullDateTime(selectedBatch.createdAt) }}</div>
                    <div class="timeline-user">By: {{ selectedBatch.createdBy || 'System' }}</div>
                  </div>
                </div>

                <div class="timeline-item" v-if="selectedBatch.processedAt">
                  <div class="timeline-icon processed">
                    <sync-outlined />
                  </div>
                  <div class="timeline-content">
                    <div class="timeline-title">Batch Processed</div>
                    <div class="timeline-time">{{ formatFullDateTime(selectedBatch.processedAt) }}</div>
                    <div class="timeline-status">
                      Status: 
                      <a-tag :color="getStatusColor(selectedBatch.status)" size="small">
                        {{ getStatusText(selectedBatch.status) }}
                      </a-tag>
                    </div>
                    <div v-if="selectedBatch.errorMessage" class="timeline-error">
                      Error: {{ selectedBatch.errorMessage }}
                    </div>
                  </div>
                </div>

                <div class="timeline-item" v-if="selectedBatch.authorizedAt">
                  <div class="timeline-icon authorized">
                    <safety-certificate-outlined />
                  </div>
                  <div class="timeline-content">
                    <div class="timeline-title">Batch Authorized</div>
                    <div class="timeline-time">{{ formatFullDateTime(selectedBatch.authorizedAt) }}</div>
                    <div class="timeline-user">By: {{ selectedBatch.authorizedBy || 'N/A' }}</div>
                  </div>
                </div>
              </div>
            </a-card>
          </a-tab-pane>
        </a-tabs>
      </div>

      <!-- Modal Footer -->
      <div class="modal-footer">
        <a-space>
          <a-button @click="showDetailsModal = false">
            Close
          </a-button>
          <a-button 
            v-if="canAuthorize(selectedBatch)"
            type="primary"
            @click="handleAuthorizeBatch(selectedBatch)"
            :loading="authorizingBatchId === selectedBatch?.batchId"
          >
            <safety-certificate-outlined />
            Authorize Batch
          </a-button>
        </a-space>
      </div>
    </a-modal>

    <!-- Transfer Detail Modal -->
    <a-modal
      v-model:open="showTransferDetailModal"
      :title="`Transfer Detail #${selectedTransfer?.NO || selectedTransfer?.no || ''}`"
      width="1500px"
      :footer="null"
      class="transfer-detail-modal"
      centered
    >
      <div v-if="selectedTransfer" class="transfer-detail-content">
        <a-descriptions bordered :column="2" size="small">
          <a-descriptions-item label="Transfer No." span="1">
            {{ selectedTransfer.NO || selectedTransfer.no || selectedTransfer.key }}
          </a-descriptions-item>
          <a-descriptions-item label="Status" span="1">
            <a-tag :color="getTransferStatusColor(selectedTransfer.processingStatus || selectedTransfer.status)">
              {{ getTransferStatusText(selectedTransfer.processingStatus || selectedTransfer.status) }}
            </a-tag>
          </a-descriptions-item>

          <a-descriptions-item label="Sender Name" span="2">
            {{ selectedTransfer.Sender_name || selectedTransfer.senderName }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Sender ID" span="1">
            {{ selectedTransfer.Sender_identity_no || selectedTransfer.senderIdentityNo }}
          </a-descriptions-item>
          
          <a-descriptions-item label="ID Type" span="1">
            {{ selectedTransfer.Sender_identity_type || selectedTransfer.senderIdentityType }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Date of Birth" span="1">
            {{ formatDateShort(selectedTransfer.Sender_date_of_birth || selectedTransfer.senderDob) }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Sender Address" span="2">
            {{ selectedTransfer.Sender_address || selectedTransfer.senderAddress }}
          </a-descriptions-item>

          <a-descriptions-item label="Receiver Name" span="2">
            {{ selectedTransfer.Receiver_name || selectedTransfer.receiverName }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Account No." span="1">
            {{ selectedTransfer.Account_no || selectedTransfer.accountNo }}
          </a-descriptions-item>
          
          <a-descriptions-item label="BIC" span="1">
            {{ selectedTransfer.BIC_Receiver || selectedTransfer.bicReceiver }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Country" span="1">
            {{ selectedTransfer.Country_code || selectedTransfer.countryCode }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Receiver Address" span="2">
            {{ selectedTransfer.Receiver_address || selectedTransfer.receiverAddress }}
          </a-descriptions-item>

          <a-descriptions-item label="Transfer Amount" span="2">
            <span class="amount-highlight">
              {{ formatCurrency(selectedTransfer.Transfer_amount || selectedTransfer.amount) }}
              {{ selectedBatch?.debitCurrency || 'VND' }}
            </span>
          </a-descriptions-item>

          <a-descriptions-item label="Processed At" span="1">
            {{ formatFullDateTime(selectedTransfer.processedAt || selectedTransfer.processed_at) }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Attempts" span="1">
            {{ selectedTransfer.attempts || 1 }}
          </a-descriptions-item>

          <a-descriptions-item v-if="selectedTransfer.message || selectedTransfer.errorMessage" 
                               label="Message" span="2">
            <div :class="selectedTransfer.errorMessage ? 'error-message' : 'success-message'">
              {{ selectedTransfer.message || selectedTransfer.errorMessage }}
            </div>
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  ReloadOutlined,
  ExportOutlined,
  SearchOutlined,
  FilterOutlined,
  EyeOutlined,
  SafetyCertificateOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  FileAddOutlined,
  SyncOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { useBatchStore } from '../stores/uploadContact'
import { useAuthStore } from '../stores/auth'

const batchStore = useBatchStore()
const authStore = useAuthStore()

// State
const loading = ref(false)
const authorizingBatchId = ref(null)
const selectedStatus = ref('')
const searchText = ref('')
const showDetailsModal = ref(false)
const selectedBatch = ref(null)
const exportLoading = ref(false)
const activeTab = ref('transfers')

// Transfer table state
const transferSearchText = ref('')
const transferStatusFilter = ref('')
const transferPageSize = ref(10)
const showTransferDetailModal = ref(false)
const selectedTransfer = ref(null)

// Computed
const batches = computed(() => {
  return batchStore.batches || []
})

const filteredBatches = computed(() => {
  let filtered = batches.value

  // Filter out pending batches
  filtered = filtered.filter(batch => batch.status !== 'pending')
  
  // Apply status filter
  if (selectedStatus.value) {
    filtered = filtered.filter(batch => batch.status === selectedStatus.value)
  }
  
  // Apply search filter
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    filtered = filtered.filter(batch =>
      batch.batchId.toLowerCase().includes(search) ||
      (batch.createdBy && batch.createdBy.toLowerCase().includes(search))
    )
  }
  
  // Sort by creation date (newest first)
  return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
})

// Transfer list with processing results
const transferList = computed(() => {
  if (!selectedBatch.value) return []
  return getTransferListWithResults(selectedBatch.value)
})

// Filtered transfer list
const filteredTransferList = computed(() => {
  let list = transferList.value
  
  // Apply search filter
  if (transferSearchText.value) {
    const search = transferSearchText.value.toLowerCase()
    list = list.filter(item => {
      const senderName = (item.Sender_name || item.senderName || '').toLowerCase()
      const receiverName = (item.Receiver_name || item.receiverName || '').toLowerCase()
      const accountNo = (item.Account_no || item.accountNo || '').toLowerCase()
      return senderName.includes(search) || 
             receiverName.includes(search) || 
             accountNo.includes(search)
    })
  }
  
  // Apply status filter
  if (transferStatusFilter.value) {
    list = list.filter(item => 
      (item.processingStatus || item.status || 'pending') === transferStatusFilter.value
    )
  }
  
  return list
})

// Statistics Computed
const totalSuccess = computed(() => {
  return batches.value.reduce((total, batch) => total + getSuccessCount(batch), 0)
})

const totalFailed = computed(() => {
  return batches.value.reduce((total, batch) => total + getFailedCount(batch), 0)
})

const totalError = computed(() => {
  return batches.value.reduce((total, batch) => total + getErrorCount(batch), 0)
})

const totalTransfers = computed(() => {
  return batches.value.reduce((total, batch) => total + batch.totalRows, 0)
})

const totalBatchAmount = computed(() => {
  return batches.value.reduce((total, batch) => total + (batch.totalAmount || 0), 0)
})

const avgBatchAmount = computed(() => {
  const processedBatches = batches.value.filter(b => b.status !== 'pending')
  if (processedBatches.length === 0) return '0'
  const avg = processedBatches.reduce((sum, batch) => sum + (batch.totalAmount || 0), 0) / processedBatches.length
  return formatCurrency(avg)
})

const successRate = computed(() => {
  if (totalTransfers.value === 0) return 0
  return Math.round((totalSuccess.value / totalTransfers.value) * 100)
})

const failureRate = computed(() => {
  if (totalTransfers.value === 0) return 0
  return Math.round((totalFailed.value / totalTransfers.value) * 100)
})

// Methods
function getSuccessCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'success').length
}

function getFailedCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'failed').length
}

function getErrorCount(batch) {
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'error').length
}

function getSuccessRate(batch) {
  if (!batch.processingResults || batch.processingResults.length === 0) return 0
  const success = getSuccessCount(batch)
  return Math.round((success / batch.processingResults.length) * 100)
}

// Helper function to combine transfers with processing results
function getTransferListWithResults(batch) {
  if (!batch) return []
  
  // Get transfers array
  const transfers = batch.transfers || []
  
  // Create a map of processing results by transfer key/index
  const resultsMap = {}
  if (batch.processingResults && Array.isArray(batch.processingResults)) {
    batch.processingResults.forEach(result => {
      const key = result.transferKey !== undefined ? result.transferKey : result.key
      resultsMap[key] = result
    })
  }
  
  // Combine transfers with their processing results
  return transfers.map((transfer, index) => {
    const transferKey = transfer.key !== undefined ? transfer.key : index + 1
    const result = resultsMap[transferKey] || resultsMap[index] || {}
    
    return {
      ...transfer,
      key: transfer._id || transferKey,
      no: transfer.NO || transferKey,
      processingStatus: result.status || transfer.status || 'pending',
      message: result.message || '',
      attempts: result.attempts || 1,
      processedAt: result.processedAt || transfer.processedAt || batch.processedAt,
      errorMessage: result.errorMessage || '',
      data: result.data || {}
    }
  })
}

// Transfer status functions
function getTransferStatusColor(status) {
  const colors = {
    'success': 'green',
    'failed': 'red',
    'error': 'orange',
    'pending': 'blue',
    'processing': 'blue',
    'deleted': 'red',
    'rejected': 'red'
  }
  return colors[status?.toLowerCase()] || 'default'
}

function getTransferStatusText(status) {
  const texts = {
    'success': 'Success',
    'failed': 'Failed',
    'error': 'Error',
    'pending': 'Pending',
    'processing': 'Processing',
    'deleted': 'Deleted',
    'rejected': 'Rejected'
  }
  return texts[status?.toLowerCase()] || status || 'Pending'
}

function getTransferStatusIcon(status) {
  const icons = {
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'error': ExclamationCircleOutlined,
    'pending': ClockCircleOutlined,
    'processing': ClockCircleOutlined,
    'deleted': CloseOutlined,
    'rejected': CloseOutlined
  }
  return icons[status?.toLowerCase()] || ClockCircleOutlined
}

// View transfer details
function viewTransferDetails(transfer) {
  selectedTransfer.value = transfer
  showTransferDetailModal.value = true
}

// Handle transfer table change
function handleTransferTableChange(pagination) {
  transferPageSize.value = pagination.pageSize
}

// Truncate text
function truncateText(text, maxLength) {
  if (!text) return 'N/A'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

async function loadBatches() {
  try {
    loading.value = true
    await batchStore.fetchAllBatches()
    message.success('Batch data refreshed')
  } catch (error) {
    console.error('Failed to load batches:', error)
    message.error('Failed to refresh batch data')
  } finally {
    loading.value = false
  }
}

function handleRefresh() {
  loadBatches()
}

function handleSearch() {
  // Search logic handled in computed property
}

function toggleAdvancedFilters() {
  message.info('Advanced filters coming soon')
}

async function exportBatchReport() {
  try {
    exportLoading.value = true
    
    if (!filteredBatches.value.length) {
      message.warning('No data available for export')
      return
    }
    
    // Simulate export
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    message.success(`Exported ${filteredBatches.value.length} batches`)
  } catch (error) {
    message.error('Export failed')
  } finally {
    exportLoading.value = false
  }
}

function handleViewDetails(batch) {
  selectedBatch.value = batch
  showDetailsModal.value = true
  // Reset filters when opening new batch
  transferSearchText.value = ''
  transferStatusFilter.value = ''
  activeTab.value = 'transfers'
}

async function handleAuthorizeBatch(batch) {
  try {
    authorizingBatchId.value = batch.batchId
    
    const userInfo = {
      userId: authStore.user?.USERAD || authStore.user?.username || 'system',
      userName: authStore.user?.EMPNAME || authStore.user?.displayName || 'System User'
    }
    
    const response = await batchStore.authorizeBatchTransfers(
      batch.batchId, 
      userInfo.userId
    )
    
    if (response.error === '0') {
      message.success(`Batch ${batch.batchId} authorized successfully`)
      
      const successCount = response.data?.successCount || 0
      const failedCount = response.data?.failedCount || 0
      
      if (successCount > 0) {
        message.info(`Success: ${successCount}, Failed: ${failedCount}`)
      }
      
      // Refresh data and close modal if open
      await loadBatches()
      if (showDetailsModal.value && selectedBatch.value?.batchId === batch.batchId) {
        // Update selected batch with new data
        const updatedBatch = batches.value.find(b => b.batchId === batch.batchId)
        if (updatedBatch) {
          selectedBatch.value = updatedBatch
        }
      }
    } else {
      message.error(`Authorization failed: ${response.message}`)
    }
    
  } catch (error) {
    console.error('Authorization failed:', error)
    message.error(`Authorization failed: ${error.message}`)
  } finally {
    authorizingBatchId.value = null
  }
}

function handleRejectBatch(batch) {
  Modal.confirm({
    title: 'Reject Batch',
    content: `Are you sure you want to reject batch ${batch.batchId}?`,
    okText: 'Reject',
    okType: 'danger',
    cancelText: 'Cancel',
    onOk: async () => {
      try {
        const response = await batchStore.updateBatchStatus(batch.batchId, 'rejected')
        if (response.error === '0') {
          message.success('Batch rejected successfully')
          await loadBatches()
          if (showDetailsModal.value && selectedBatch.value?.batchId === batch.batchId) {
            showDetailsModal.value = false
          }
        }
      } catch (error) {
        message.error('Failed to reject batch')
      }
    }
  })
}

function canAuthorize(batch) {
  return batch?.status === 'partially_completed' || batch?.status === 'processing'
}

function canReject(batch) {
  return batch?.status === 'partially_completed' || batch?.status === 'processing'
}

function getAuthorizeTooltip(batch) {
  if (batch.status === 'partially_completed') {
    return 'Authorize remaining transfers'
  }
  return 'Authorize batch'
}

// แก้ไขฟังก์ชัน getStatusColor
function getStatusColor(status) {
  const colors = {
    'processing': 'blue',
    'partially_completed': 'purple',
    'completed': 'green',
    'failed': 'red',
    'deleted': 'red',        
    'rejected': 'orange'      
  }
  return colors[status] || 'default'
}

// แก้ไขฟังก์ชัน getStatusText
function getStatusText(status) {
  const texts = {
    'processing': 'Processing',
    'partially_completed': 'Partial',
    'completed': 'Completed',
    'failed': 'Failed',
    'deleted': 'Deleted',      
    'rejected': 'Rejected'     
  }
  return texts[status] || status
}

// แก้ไขฟังก์ชัน getStatusIcon ด้วย (ถ้าต้องการ)
function getStatusIcon(status) {
  const icons = {
    'processing': ClockCircleOutlined,
    'partially_completed': ClockCircleOutlined,
    'completed': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'deleted': CloseCircleOutlined,       
    'rejected': CloseCircleOutlined   
  }
  return icons[status] || ClockCircleOutlined
}

function getResultStatusColor(status) {
  const colors = {
    'success': 'green',
    'failed': 'red',
    'error': 'orange'
  }
  return colors[status] || 'default'
}

// Formatting functions
function formatCurrency(amount) {
  if (!amount) return '0'
  const num = parseFloat(amount)
  if (isNaN(num)) return '0'
  
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(2) + 'B'
  } else if (num >= 1000000) {
    return (num / 1000000).toFixed(2) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })
}

function formatDateShort(dateString) {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch (error) {
    return dateString
  }
}

function formatTimeShort(dateString) {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } catch (error) {
    return ''
  }
}

function formatDateTimeShort(dateString) {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateString
  }
}

function formatFullDateTime(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return dateString
  }
}

// Table Columns
const columns = [
  {
    title: 'Batch ID',
    key: 'batchId',
    width: 180,
    fixed: 'left'
  },
  {
    title: 'Status',
    key: 'status',
    width: 120
  },
  {
    title: 'Statistics',
    key: 'statistics',
    width: 140
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    sorter: (a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)
  },
  {
    title: 'Processed At',
    key: 'processedAt',
    width: 140
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 100,
    fixed: 'right'
  }
]

// Transfer Table Columns - แสดงรายละเอียดครบถ้วน
const transferColumns = [
  {
    title: 'No.',
    key: 'no',
    width: 60,
    fixed: 'left',
    align: 'center'
  },
  {
    title: 'Sender Information',
    key: 'sender',
    width: 300,
    fixed: 'left'
  },
  {
    title: 'Receiver Information',
    key: 'receiver',
    width: 300
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    align: 'right',
    sorter: (a, b) => (a.Transfer_amount || a.amount || 0) - (b.Transfer_amount || b.amount || 0)
  },
  {
    title: 'Status',
    key: 'processingStatus',
    width: 120
  },
  {
    title: 'Message',
    key: 'message',
    width: 250,
    ellipsis: true
  },
  {
    title: 'Attempts',
    key: 'attempts',
    width: 90,
    align: 'center',
    sorter: (a, b) => (a.attempts || 0) - (b.attempts || 0)
  },
  {
    title: 'Processed At',
    key: 'processedAt',
    width: 140,
    sorter: (a, b) => {
      const dateA = new Date(a.processedAt || a.processed_at || 0)
      const dateB = new Date(b.processedAt || b.processed_at || 0)
      return dateA - dateB
    }
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 70,
    fixed: 'right',
    align: 'center'
  }
];

const currentUserRole = computed(() => {
  try {
    const user = authStore.user || JSON.parse(localStorage.getItem('user') || '{}')
    return user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
  } catch (error) {
    console.error('Error getting user role:', error)
    return 'maker'
  }
})

const isChecker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'checker'
})

const isMaker = computed(() => {
  const role = currentUserRole.value?.toString().toLowerCase() || ''
  return role === 'maker'
})

// เพิ่มฟังก์ชัน handleDeleteBatch
async function handleDeleteBatch(batch) {
  try {
    Modal.confirm({
      title: 'Delete Batch',
      content: `Are you sure you want to delete batch ${batch.batchId}? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          const userInfo = {
            userId: authStore.user?.USERAD || authStore.user?.username || 'system',
            userName: authStore.user?.EMPNAME || authStore.user?.displayName || 'System User'
          }
          
          const response = await batchStore.deleteBatch(batch.batchId, userInfo)
          
          if (response.error === '0') {
            message.success(`Batch ${batch.batchId} deleted successfully`)
            await loadBatches()
            
            if (showDetailsModal.value && selectedBatch.value?.batchId === batch.batchId) {
              showDetailsModal.value = false
            }
          } else {
            message.error(`Delete failed: ${response.message}`)
          }
        } catch (error) {
          console.error('Delete failed:', error)
          message.error(`Delete failed: ${error.message}`)
        }
      }
    })
  } catch (error) {
    console.error('Delete error:', error)
    message.error('Failed to delete batch')
  }
}

function canDelete(batch) {
  return isMaker.value && batch?.status === 'pending'
}


onMounted(() => {
  loadBatches()
})
</script>

<style scoped>
/* Banking Professional Theme - ปรับปรุงเพิ่มเติม */
.batch-authorization-container {
  padding: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif;
}

/* Banking Header */
.banking-header {
  background: linear-gradient(135deg, #0A146E 0%, #1a237e 100%);
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  color: white;
  box-shadow: 0 4px 20px rgba(10, 20, 110, 0.15);
}

.header-left {
  flex: 1;
}

.module-tag {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 4px 0;
  color: white;
  letter-spacing: -0.3px;
}

.sub-title {
  font-size: 13px;
  opacity: 0.9;
  margin: 0;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-controls {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.quick-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  cursor: default;
}

.stat-icon {
  font-size: 14px;
  opacity: 0.9;
}

.stat-number {
  font-weight: 700;
  font-size: 14px;
}

.divider {
  height: 20px;
  border-left: 1px solid rgba(255, 255, 255, 0.3);
  margin: 0 8px;
}

.status-filter :deep(.ant-select-selector) {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(10, 20, 110, 0.1) !important;
  border-radius: 6px !important;
}

.refresh-btn {
  background: white;
  color: #0A146E;
  border: 1px solid white;
  font-weight: 600;
  padding: 4px 12px;
  height: 28px;
}

.refresh-btn:hover {
  background: #f8fafc;
  color: #0A146E;
  border-color: white;
}

/* Metrics Dashboard */
.metrics-dashboard {
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.04);
  transition: all 0.3s ease;
  height: 100%;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(10, 20, 110, 0.12);
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.metric-card.success .metric-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.metric-card.warning .metric-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.metric-card.info .metric-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.metric-card.total .metric-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-bottom: 2px;
}

.metric-trend {
  font-size: 11px;
  font-weight: 600;
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 2px;
}

.metric-trend.negative {
  color: #ef4444;
}

.metric-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

/* Main Content */
.main-content {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(10, 20, 110, 0.06);
  border: 1px solid rgba(10, 20, 110, 0.04);
}

.quick-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.quick-btn {
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  height: 30px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  transition: all 0.2s ease;
  width: auto !important;
  min-width: auto !important;
}

.quick-btn.refresh {
  border-color: #0A146E;
  color: #0A146E;
}

.quick-btn.refresh:hover {
  background: #f0f5ff;
  color: #0A146E;
  border-color: #0A146E;
}

.quick-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.quick-btn.export:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

.quick-btn.export:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-search {
  font-size: 12px;
}

.filter-toggle {
  color: #64748b;
}

.filter-toggle:hover {
  color: #0A146E;
}

/* Batch Table */
.batch-table-container {
  overflow-x: auto;
}

.banking-table {
  font-size: 12px;
}

:deep(.banking-table .ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  color: #1e293b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e2e8f0;
  padding: 10px 12px;
  white-space: nowrap;
}

:deep(.banking-table .ant-table-tbody > tr > td) {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.2s ease;
}

:deep(.banking-table .ant-table-tbody > tr:hover > td) {
  background: #f8fafc !important;
}

/* Cell Styles */
.batch-id-cell {
  line-height: 1.2;
}

.batch-id-code {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #0A146E;
  margin-bottom: 2px;
}

.batch-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.batch-creator {
  font-size: 11px;
  color: #475569;
  font-weight: 500;
}

.batch-date {
  font-size: 10px;
  color: #94a3b8;
}

.status-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-tag {
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
  font-size: 10px;
}

.auth-info {
  font-size: 10px;
}

.auth-time {
  color: #64748b;
  margin-bottom: 1px;
}

.auth-user {
  color: #0A146E;
  font-weight: 500;
}

.stats-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stats-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.stats-numbers {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.success-count {
  color: #10b981;
}

.total-count {
  color: #64748b;
}

.stats-details {
  display: flex;
  gap: 8px;
  font-size: 10px;
}

.stat-detail {
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
}

.stat-detail.success {
  background: #f0fdf4;
  color: #059669;
}

.stat-detail.failed {
  background: #fef2f2;
  color: #dc2626;
}

.amount-cell {
  line-height: 1.2;
}

.amount-main {
  font-size: 13px;
  font-weight: 700;
  color: #0A146E;
  margin-bottom: 2px;
}

.amount-details {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #64748b;
}

.currency {
  font-weight: 600;
}

.transfer-count {
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 2px;
}

.time-cell {
  line-height: 1.2;
}

.processed-time {
  font-size: 11px;
  color: #1e293b;
  font-weight: 500;
  margin-bottom: 2px;
}

.not-processed {
  font-size: 11px;
  color: #94a3b8;
  font-style: italic;
}

.duration {
  font-size: 10px;
  color: #64748b;
  background: #f8fafc;
  padding: 1px 4px;
  border-radius: 2px;
  display: inline-block;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
}

.action-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.1);
}

.action-btn.view:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #eff6ff;
}

.action-btn.authorize:hover {
  border-color: #10b981;
  color: #10b981;
  background: #f0fdf4;
}

.action-btn.reject:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: #fef2f2;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-state.small {
  padding: 24px;
}

.empty-icon {
  font-size: 48px;
  color: #cbd5e1;
  margin-bottom: 16px;
}

.empty-state.small .empty-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.empty-text h3 {
  color: #64748b;
  font-size: 16px;
  margin-bottom: 8px;
}

.empty-text p {
  color: #94a3b8;
  font-size: 13px;
  margin: 0;
}

/* Batch Details Modal */
.batch-details-modal :deep(.ant-modal) {
  max-width: 100%;
  margin: 20px auto;
}

.batch-details-modal :deep(.ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 40px rgba(10, 20, 110, 0.2);
}

.batch-details-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
}

.batch-details-modal :deep(.ant-modal-title) {
  color: #0A146E;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

.batch-details-modal :deep(.ant-modal-body) {
  padding: 24px;
  background: white;
}

.batch-details-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Batch Header */
.batch-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 20px;
  border-bottom: 2px solid #f1f5f9;
  margin-bottom: 8px;
}

.batch-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.batch-status-tag {
  font-size: 13px;
  font-weight: 600;
  padding: 6px 16px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.batch-id-large {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 20px;
  font-weight: 700;
  color: #0A146E;
  letter-spacing: -0.5px;
}

.batch-metrics {
  display: flex;
  gap: 32px;
  background: #f8fafc;
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.metric-item {
  text-align: center;
}

.metric-item .metric-value {
  font-size: 24px;
  font-weight: 800;
  color: #0A146E;
  margin-bottom: 4px;
}

.metric-item .metric-label {
  font-size: 11px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

/* Batch Tabs */
.batch-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 20px;
}

.batch-tabs :deep(.ant-tabs-tab) {
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
}

.batch-tabs :deep(.ant-tabs-tab-active) {
  font-weight: 600;
}

.batch-tabs :deep(.ant-tabs-ink-bar) {
  background: #0A146E;
  height: 3px;
}

/* Results Summary */
.results-summary {
  margin-bottom: 20px;
}

.result-stat {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  height: 100%;
  transition: all 0.2s ease;
}

.result-stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.result-stat.success {
  border-left: 4px solid #10b981;
}

.result-stat.failed {
  border-left: 4px solid #ef4444;
}

.result-stat.error {
  border-left: 4px solid #f59e0b;
}

.result-stat.total {
  border-left: 4px solid #3b82f6;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.result-stat.success .stat-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.result-stat.failed .stat-icon {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.result-stat.error .stat-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.result-stat.total .stat-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: 800;
  color: #1e293b;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

/* Transfer Filter Bar */
.transfer-filter-bar {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

/* Transfers Table */
.transfers-table-container {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.transfer-table :deep(.ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #1e293b;
  font-weight: 600;
  font-size: 12px;
  padding: 12px 8px;
  white-space: nowrap;
  border-bottom: 2px solid #e2e8f0;
}

.transfer-table :deep(.ant-table-tbody > tr > td) {
  padding: 12px 8px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: top;
}

/* Sender/Receiver Info */
.sender-info, .receiver-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sender-name, .receiver-name {
  font-weight: 700;
  color: #0A146E;
  font-size: 13px;
  margin-bottom: 2px;
}

.sender-detail, .receiver-detail {
  font-size: 11px;
  color: #475569;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sender-address, .receiver-address {
  font-size: 10px;
  color: #64748b;
  background: #f8fafc;
  padding: 3px 6px;
  border-radius: 4px;
  margin-top: 2px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Processing Status */
.processing-status-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.processing-status-cell .status-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
}

.attempts-badge {
  font-size: 10px;
  color: #64748b;
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  width: fit-content;
}

/* Message Content */
.message-content {
  font-size: 11px;
  line-height: 1.5;
  max-width: 300px;
}

.success-message {
  color: #059669;
  background: #f0fdf4;
  padding: 4px 8px;
  border-radius: 4px;
}

.error-detail {
  color: #dc2626;
  background: #fef2f2;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 10px;
}

.no-message {
  color: #94a3b8;
  font-style: italic;
}

.no-attempts {
  color: #94a3b8;
}

/* Transfer Actions */
.transfer-actions {
  display: flex;
  gap: 4px;
  justify-content: center;
}

.transfer-action-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.transfer-action-btn:hover {
  color: #3b82f6;
  background: #eff6ff;
}

/* Info Cards */
.info-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  height: 100%;
}

.info-card :deep(.ant-card-head) {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 16px;
  min-height: auto;
}

.info-card :deep(.ant-card-head-title) {
  font-size: 14px;
  font-weight: 600;
  color: #0A146E;
  padding: 0;
}

.info-card :deep(.ant-card-body) {
  padding: 20px;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 8px;
  border-bottom: 1px dashed #f1f5f9;
}

.info-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-row .label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.info-row .value {
  font-size: 13px;
  color: #1e293b;
  font-weight: 600;
  text-align: right;
  max-width: 60%;
  word-break: break-word;
}

.info-row .value.highlight {
  color: #0A146E;
  font-size: 16px;
}

.info-row .value.success {
  color: #10b981;
}

.info-row .value.error {
  color: #dc2626;
}

/* Timeline */
.timeline {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 16px;
}

.timeline-item {
  display: flex;
  gap: 16px;
  position: relative;
}

.timeline-item:not(:last-child):before {
  content: '';
  position: absolute;
  left: 20px;
  top: 40px;
  bottom: -24px;
  width: 2px;
  background: linear-gradient(to bottom, #e2e8f0, transparent);
}

.timeline-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  flex-shrink: 0;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.timeline-icon.created {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.timeline-icon.processed {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.timeline-icon.authorized {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.timeline-content {
  flex: 1;
  padding-bottom: 8px;
}

.timeline-title {
  font-weight: 700;
  color: #1e293b;
  font-size: 15px;
  margin-bottom: 4px;
}

.timeline-time {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 4px;
}

.timeline-user {
  font-size: 12px;
  color: #0A146E;
  font-weight: 500;
  margin-bottom: 4px;
}

.timeline-status {
  font-size: 12px;
  margin-bottom: 4px;
}

.timeline-error {
  font-size: 12px;
  color: #dc2626;
  background: #fef2f2;
  padding: 6px 10px;
  border-radius: 6px;
  margin-top: 4px;
}

/* Modal Footer */
.modal-footer {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}

/* Transfer Detail Modal */
.transfer-detail-modal :deep(.ant-modal-content) {
  border-radius: 12px;
}

.transfer-detail-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
}

.transfer-detail-modal :deep(.ant-modal-title) {
  color: #0A146E;
  font-size: 16px;
  font-weight: 600;
}

.transfer-detail-content {
  padding: 8px 0;
}

.amount-highlight {
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
}

.error-message {
  color: #dc2626;
  background: #fef2f2;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
}

.success-message {
  color: #059669;
  background: #f0fdf4;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .batch-metrics {
    gap: 16px;
    padding: 8px 16px;
  }
  
  .metric-item .metric-value {
    font-size: 20px;
  }
}

@media (max-width: 992px) {
  .batch-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .batch-metrics {
    width: 100%;
    justify-content: space-around;
  }
}

@media (max-width: 768px) {
  .batch-authorization-container {
    padding: 12px;
  }
  
  .banking-header {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }
  
  .header-controls {
    flex-wrap: wrap;
  }
  
  .main-title {
    font-size: 20px;
  }
  
  .sub-title {
    font-size: 12px;
  }
  
  .metrics-dashboard {
    gap: 12px;
  }
  
  .metric-card {
    padding: 12px;
  }
  
  .metric-icon {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
  
  .metric-value {
    font-size: 20px;
  }
  
  .quick-actions-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .filter-section {
    width: 100%;
    flex-direction: column;
  }
  
  .batch-search {
    width: 100% !important;
  }
  
  .transfer-filter-bar {
    flex-direction: column;
  }
  
  .batch-metrics {
    flex-wrap: wrap;
  }
  
  .metric-item {
    min-width: calc(50% - 8px);
  }
  
  .results-summary .ant-col {
    width: 50%;
  }
}

@media (max-width: 480px) {
  .batch-authorization-container {
    padding: 8px;
  }
  
  .main-title {
    font-size: 18px;
  }
  
  .metric-value {
    font-size: 18px;
  }
  
  .batch-id-code {
    font-size: 10px;
  }
  
  .amount-main {
    font-size: 12px;
  }
  
  .action-btn {
    width: 26px;
    height: 26px;
  }
  
  .results-summary .ant-col {
    width: 100%;
  }
  
  .metric-item .metric-value {
    font-size: 18px;
  }
}
</style>