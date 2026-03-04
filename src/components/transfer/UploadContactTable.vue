<template>
  <div class="batch-table-container">
    <!-- Progress Overlay - Banking Professional Style -->
    <BankingProgressModal
      v-model:visible="progressModalVisible"
      :title="`Batch Processing - ${progressModalData.batchId}`"
      :batchId="progressModalData.batchId"
      :status="progressModalData.status"
      :percentage="progressModalData.percentage"
      :processed="progressModalData.processed"
      :total="progressModalData.total"
      :successCount="progressModalData.successCount"
      :failedCount="progressModalData.failedCount"
      :steps="progressModalData.steps"
      :recentActivities="progressModalData.recentActivities"
      @close="progressModalVisible = false"
    />

    <!-- Success Modal -->
    <BankingSuccessModal
      :modelValue="successModalVisible"
      @update:modelValue="successModalVisible = $event"
      :title="successModalData.title"
      :message="successModalData.message"
      :details="successModalData.details"
      :transaction-ref="successModalData.transactionRef"
      :bank-response="successModalData.bankResponse"
      @confirm="closeSuccessModal"
      @refresh="refreshAfterSuccess"
    />

    <!-- Error Modal -->
    <BankingErrorModal
      v-model:open="errorModalVisible"
      :title="errorModalData.title"
      :message="errorModalData.message"
      :details="errorModalData.details"
      :transaction-ref="errorModalData.transactionRef"
      :retry-action="errorModalData.retryAction"
      @close="handleErrorClose"
      @retry="handleErrorRetry"
    />

    <!-- Banking Style Header -->
    <div class="banking-header">
      <div class="header-left">
        <div class="header-title">
          <a-tag class="module-tag" color="blue">BATCH MANAGEMENT</a-tag>
          <h1 class="main-title">{{ getPageTitle() }}</h1>
          <p class="sub-title">{{ getStepText() }}</p>
        </div>
      </div>
      <div class="header-right">
        <a-space :size="12" class="header-controls">
          <!-- Quick Stats -->
          <a-tooltip title="Total Batches">
            <div class="quick-stat">
              <database-outlined class="stat-icon" />
              <span class="stat-number">{{ filteredBatches.length }}</span>
            </div>
          </a-tooltip>
          
          <a-divider type="vertical" class="divider" />
          
          <!-- Refresh Button -->
          <a-button 
            @click="handleRefresh" 
            :loading="loading"
            class="refresh-btn"
            size="small"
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
    <a-row :gutter="[12, 12]" class="metrics-dashboard" v-if="showSummary && selectedBatch">
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card info">
          <div class="metric-icon">
            <file-text-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</div>
            <div class="metric-label">Total Items</div>
            <div class="metric-sub">{{ getStatusText(props.status) }} batch</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card total">
          <div class="metric-icon">
            <euro-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatAmountInteger(selectedBatch.totalAmount) }}</div>
            <div class="metric-label">Total Amount</div>
            <div class="metric-sub">{{ formatCurrencyShort(selectedBatch.totalAmount / (selectedBatch.totalSelected || selectedBatch.totalRows || 1)) }} avg</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card success">
          <div class="metric-icon">
            <check-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ getSuccessCount(selectedBatch) }}</div>
            <div class="metric-label">Successful</div>
            <div class="metric-trend" v-if="getSuccessRate(selectedBatch) > 0">
              <arrow-up-outlined /> {{ getSuccessRate(selectedBatch) }}%
            </div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :md="6">
        <div class="metric-card updated">
          <div class="metric-icon">
            <clock-circle-outlined />
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formatDateShort(selectedBatch.createdAt) }}</div>
            <div class="metric-label">Created Date</div>
            <div class="metric-sub">{{ formatTimeShort(selectedBatch.createdAt) }}</div>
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
            class="quick-action-btn refresh"
            size="small"
          >
            <reload-outlined />
            Refresh Data
          </a-button>

          <a-button 
            @click="handleExport" 
            v-if="showExport && selectedBatch"
            class="quick-action-btn export"
            :loading="exportLoading"
            :disabled="exportLoading"
            size="small"
          >
            <export-outlined />
            {{ exportLoading ? 'Exporting...' : 'Export Report' }}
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
        </div>
      </div>

      <!-- Batch Table -->
      <div class="batch-table-wrapper">
        <a-table
          :data-source="filteredBatchesWithIndex"
          :columns="columns"
          :loading="loading"
          :pagination="batchPagination"
          row-key="batchId"
          size="small"
          :scroll="{ x: '100%' }"
          class="banking-table"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <!-- No. -->
            <template v-if="column.key === 'index'">
              <div class="sequence-number">
                {{ record.index }}
              </div>
            </template>

            <!-- Batch ID -->
            <template v-if="column.key === 'batchId'">
              <div class="batch-id-cell">
                <div class="batch-id-code">{{ record.batchId }}</div>
                <div class="batch-meta">
                  <span class="batch-creator">{{ record.createdBy || 'N/A' }}</span>
                  <span class="batch-date">{{ formatDateShort(record.createdAt) }}</span>
                </div>
              </div>
            </template>

            <!-- Transfer Count -->
            <template v-if="column.key === 'transferCount'">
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
                    <span class="total-count">/{{ record.totalSelected || record.totalRows || 0 }}</span>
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
                <div class="amount-main">{{ formatCurrencyShort(record.totalAmount) }}</div>
                <div class="amount-details">
                  <span class="currency">{{ record.debitCurrency || 'VND' }}</span>
                  <span class="transfer-count">{{ record.totalSelected || record.totalRows || 0 }} trx</span>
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
                <div class="auth-info">
                  <div class="auth-date">{{ formatDateShort(record.createdAt) }}</div>
                </div>
              </div>
            </template>

            <!-- Actions -->
            <template v-if="column.key === 'actions'">
              <div class="action-buttons">
                <!-- View Details - แสดงทุก role ทุก status -->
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

                <!-- Authorize Button - แสดงเฉพาะ checker + status === pending เท่านั้น -->
                <a-tooltip 
                  v-if="isChecker && record.status === 'pending'"
                  title="Authorize Batch"
                  color="blue"
                >
                  <a-button
                    size="small"
                    type="primary"
                    @click="handleAuthorizeBatch(record)"
                    :loading="isAuthorizeLoading(record)"
                    class="action-btn authorize"
                  >
                    <check-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Reject Button - แสดงเฉพาะ checker + status === pending เท่านั้น -->
                <a-tooltip title="Reject Batch" v-if="isChecker && record.status === 'pending'">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleRejectBatch(record)"
                    :loading="isRejectLoading(record)"
                    class="action-btn reject"
                  >
                    <close-outlined />
                  </a-button>
                </a-tooltip>

                <!-- Delete Button - แสดงทั้ง checker (ทุก status) และ maker (ทุก status) -->
                <a-tooltip title="Delete Batch" v-if="isChecker || isMaker">
                  <a-button
                    size="small"
                    danger
                    type="text"
                    @click="handleDeleteBatch(record)"
                    :loading="isDeleteLoading(record)"
                    class="action-btn delete"
                  >
                    <delete-outlined />
                  </a-button>
                </a-tooltip>
              </div>
            </template>
          </template>

          <!-- Empty State -->
          <template #emptyText>
            <div class="empty-state">
              <file-search-outlined class="empty-icon" />
              <div class="empty-text">
                <h3>{{ emptyDescription }}</h3>
                <p v-if="searchText">
                  No batches found matching "{{ searchText }}"
                </p>
                <p v-else>
                  <a-button type="primary" @click="handleEmptyAction" class="empty-action-btn" size="small">
                    {{ emptyActionText }}
                  </a-button>
                </p>
              </div>
            </div>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Batch Details Modal - ปรับปรุงเต็มรูปแบบ -->
    <a-modal
      v-model:open="detailsModalVisible"
      :title="`Batch Details - ${selectedBatch?.batchId || ''}`"
      width="1300px"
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
              <div class="metric-value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</div>
              <div class="metric-label">Transfers</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ formatCurrencyShort(selectedBatch.totalAmount) }}</div>
              <div class="metric-label">Total Amount</div>
            </div>
            <div class="metric-item">
              <div class="metric-value">{{ getSuccessRate(selectedBatch) }}%</div>
              <div class="metric-label">Success Rate</div>
            </div>
          </div>
        </div>

        <!-- Batch Details Tabs -->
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
                      <div class="stat-number">{{ getTransferList(selectedBatch).length }}</div>
                      <div class="stat-label">Total</div>
                    </div>
                  </div>
                </a-col>
              </a-row>
            </div>

            <!-- Transfer Search and Filter -->
            <div class="transfer-filter-bar" v-if="getTransferList(selectedBatch).length > 0">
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

              <a-button size="small" @click="resetTransferFilters" class="reset-filter-btn">
                <reload-outlined /> Reset
              </a-button>
            </div>

            <!-- Transfers Table -->
            <div class="transfers-table-container">
              <a-table
                :data-source="filteredTransferList"
                :columns="transferDetailColumns"
                :pagination="{ 
                  pageSize: 10, 
                  size: 'small',
                  showSizeChanger: true,
                  pageSizeOptions: ['10', '20', '50'],
                  showTotal: (total) => `Total ${total} transfers`
                }"
                :scroll="{ x: 1600, y: 400 }"
                row-key="key"
                size="small"
                class="transfer-table"
                :loading="!selectedBatch?.transfers && !selectedBatch?.processingResults"
              >
                <!-- No. -->
                <template #bodyCell="{ column, record, index }">
                  <template v-if="column.key === 'no'">
                    <div class="transfer-no">
                      {{ record.NO || record.no || record.key || index + 1 }}
                    </div>
                  </template>
                  
                  <!-- Sender Information -->
                  <template v-if="column.key === 'sender'">
                    <div class="person-info">
                      <div class="person-name">{{ record.Sender_name || record.senderName || 'N/A' }}</div>
                      <div class="person-detail" v-if="record.Sender_identity_no">
                        ID: {{ record.Sender_identity_no }} 
                        <span class="id-type">({{ record.Sender_identity_type || 'ID' }})</span>
                      </div>
                      <div class="person-detail" v-if="record.Sender_date_of_birth">
                        DOB: {{ formatDateShort(record.Sender_date_of_birth) }}
                      </div>
                      <div class="person-address" :title="record.Sender_address || record.senderAddress">
                        {{ truncateText(record.Sender_address || record.senderAddress, 50) }}
                      </div>
                    </div>
                  </template>
                  
                  <!-- Receiver Information -->
                  <template v-if="column.key === 'receiver'">
                    <div class="person-info">
                      <div class="person-name">{{ record.Receiver_name || record.receiverName || 'N/A' }}</div>
                      <div class="person-detail" v-if="record.Account_no">
                        Acc: {{ record.Account_no }}
                      </div>
                      <div class="person-detail" v-if="record.BIC_Receiver">
                        BIC: {{ record.BIC_Receiver }}
                        <span v-if="record.Country_code" class="country-code">({{ record.Country_code }})</span>
                      </div>
                      <div class="person-address" :title="record.Receiver_address || record.receiverAddress">
                        {{ truncateText(record.Receiver_address || record.receiverAddress, 50) }}
                      </div>
                    </div>
                  </template>
                  
                  <!-- Account Info -->
                  <template v-if="column.key === 'accountInfo'">
                    <div class="account-info">
                      <div class="account-number">
                        <bank-outlined /> {{ record.Account_no || record.accountNo || 'N/A' }}
                      </div>
                      <div class="bank-bic" v-if="record.BIC_Receiver">
                        <code-outlined /> {{ record.BIC_Receiver }}
                      </div>
                    </div>
                  </template>
                  
                  <!-- Amount -->
                  <template v-if="column.key === 'amount'">
                    <div class="amount-cell">
                      <div class="amount-main">{{ formatCurrencyShort(record.Transfer_amount || record.amount || 0) }}</div>
                      <div class="currency-code">{{ selectedBatch.debitCurrency || 'VND' }}</div>
                    </div>
                  </template>

                  <!-- Status -->
                  <template v-if="column.key === 'status'">
                    <div class="status-wrapper">
                      <a-tag 
                        :color="getTransferStatusColor(record.processingStatus || record.status)"
                        size="small"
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

                  <!-- Message/Error -->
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

                  <!-- Processed At -->
                  <template v-if="column.key === 'processedAt'">
                    <div class="processed-time">
                      {{ formatDateTimeShort(record.processedAt || record.processed_at) }}
                    </div>
                  </template>

                  <!-- Actions -->
                  <template v-if="column.key === 'actions'">
                    <a-tooltip title="View Full Details">
                      <a-button 
                        size="small" 
                        type="link"
                        @click="viewTransferDetail(record)"
                        class="transfer-action-btn"
                      >
                        <eye-outlined />
                      </a-button>
                    </a-tooltip>
                  </template>
                </template>

                <!-- Empty State -->
                <template #emptyText>
                  <div class="empty-state small">
                    <file-search-outlined class="empty-icon" />
                    <div class="empty-text">
                      <p v-if="!selectedBatch?.transfers && !selectedBatch?.processingResults">Loading transfer data...</p>
                      <p v-else-if="getTransferList(selectedBatch).length === 0">No transfer records found in this batch</p>
                      <p v-else>No matching transfers found</p>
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
                        <a-tag :color="getStatusColor(selectedBatch.status)" size="small">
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
                      <span class="value">{{ formatFullDateTime(selectedBatch.updatedAt || selectedBatch.processedAt) }}</span>
                    </div>
                  </div>
                </a-card>
              </a-col>
              
              <a-col :span="12">
                <a-card size="small" title="Financial Information" class="info-card">
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">Total Amount:</span>
                      <span class="value highlight">{{ formatCurrencyShort(selectedBatch.totalAmount) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Currency:</span>
                      <span class="value">{{ selectedBatch.debitCurrency || 'VND' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Total Transfers:</span>
                      <span class="value">{{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Processed Count:</span>
                      <span class="value success">{{ getSuccessCount(selectedBatch) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Failed Count:</span>
                      <span class="value error">{{ getFailedCount(selectedBatch) }}</span>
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
              </div>
            </a-card>
          </a-tab-pane>
        </a-tabs>
      </div>

      <!-- Modal Footer -->
      <div class="modal-footer">
        <a-space>
          <a-button @click="detailsModalVisible = false">
            Close
          </a-button>
          <a-button 
            v-if="canAuthorize(selectedBatch)"
            type="primary"
            @click="handleAuthorizeBatch(selectedBatch)"
            :loading="isAuthorizeLoading(selectedBatch)"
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
      :title="`Transfer Detail #${selectedTransfer?.NO || selectedTransfer?.no || selectedTransfer?.key || ''}`"
      width="800px"
      :footer="null"
      class="transfer-detail-modal"
      centered
    >
      <div v-if="selectedTransfer" class="transfer-detail-content">
        <a-descriptions bordered :column="2" size="small">
          <a-descriptions-item label="Transfer No." span="1">
            {{ selectedTransfer.NO || selectedTransfer.no || selectedTransfer.key || 'N/A' }}
          </a-descriptions-item>
          <a-descriptions-item label="Status" span="1">
            <a-tag :color="getTransferStatusColor(selectedTransfer.processingStatus || selectedTransfer.status)">
              {{ getTransferStatusText(selectedTransfer.processingStatus || selectedTransfer.status) }}
            </a-tag>
          </a-descriptions-item>

          <!-- Sender Information -->
          <a-descriptions-item label="Sender Name" span="2">
            <span class="highlight-text">{{ selectedTransfer.Sender_name || selectedTransfer.senderName || 'N/A' }}</span>
          </a-descriptions-item>
          
          <a-descriptions-item label="Sender ID" span="1">
            {{ selectedTransfer.Sender_identity_no || selectedTransfer.senderIdentityNo || 'N/A' }}
          </a-descriptions-item>
          
          <a-descriptions-item label="ID Type" span="1">
            {{ selectedTransfer.Sender_identity_type || selectedTransfer.senderIdentityType || 'ID' }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Date of Birth" span="1">
            {{ formatDateShort(selectedTransfer.Sender_date_of_birth || selectedTransfer.senderDob) }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Sender Address" span="2">
            {{ selectedTransfer.Sender_address || selectedTransfer.senderAddress || 'N/A' }}
          </a-descriptions-item>

          <!-- Receiver Information -->
          <a-descriptions-item label="Receiver Name" span="2">
            <span class="highlight-text">{{ selectedTransfer.Receiver_name || selectedTransfer.receiverName || 'N/A' }}</span>
          </a-descriptions-item>
          
          <a-descriptions-item label="Account No." span="1">
            {{ selectedTransfer.Account_no || selectedTransfer.accountNo || 'N/A' }}
          </a-descriptions-item>
          
          <a-descriptions-item label="BIC" span="1">
            {{ selectedTransfer.BIC_Receiver || selectedTransfer.bicReceiver || 'N/A' }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Country" span="1">
            {{ selectedTransfer.Country_code || selectedTransfer.countryCode || 'N/A' }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Receiver Address" span="2">
            {{ selectedTransfer.Receiver_address || selectedTransfer.receiverAddress || 'N/A' }}
          </a-descriptions-item>

          <!-- Transfer Details -->
          <a-descriptions-item label="Transfer Amount" span="2">
            <span class="amount-highlight">
              {{ formatCurrencyShort(selectedTransfer.Transfer_amount || selectedTransfer.amount || 0) }}
              {{ selectedBatch?.debitCurrency || 'VND' }}
            </span>
          </a-descriptions-item>

          <a-descriptions-item label="Processed At" span="1">
            {{ formatFullDateTime(selectedTransfer.processedAt || selectedTransfer.processed_at) }}
          </a-descriptions-item>
          
          <a-descriptions-item label="Attempts" span="1">
            {{ selectedTransfer.attempts || 1 }}
          </a-descriptions-item>

          <!-- Error/Message -->
          <a-descriptions-item v-if="selectedTransfer.message || selectedTransfer.errorMessage" 
                               label="Message" span="2">
            <div :class="selectedTransfer.errorMessage ? 'error-message-box' : 'success-message-box'">
              {{ selectedTransfer.message || selectedTransfer.errorMessage }}
            </div>
          </a-descriptions-item>

          <a-descriptions-item v-if="selectedTransfer.data" label="Additional Data" span="2">
            <pre class="json-data">{{ JSON.stringify(selectedTransfer.data, null, 2) }}</pre>
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>

    <!-- Authorize Modal -->
    <a-modal
      v-model:open="authorizeModalVisible"
      :title="`Authorize Batch - ${selectedBatch?.batchId}`"
      @ok="confirmAuthorize"
      @cancel="cancelAuthorize"
      :confirm-loading="authorizeLoading"
      ok-text="Authorize"
      cancel-text="Cancel"
      ok-type="primary"
    >
      <div v-if="selectedBatch" class="authorize-modal-content">
        <a-alert
          message="Batch Authorization"
          description="You are about to authorize this batch for processing."
          type="info"
          show-icon
          style="margin-bottom: 16px;"
        />

        <div class="batch-summary">
          <a-descriptions :column="1" size="small" bordered>
            <a-descriptions-item label="Batch ID">
              {{ selectedBatch.batchId }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Transfers">
              {{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Amount">
              {{ formatCurrencyShort(selectedBatch.totalAmount) }}
            </a-descriptions-item>
            <a-descriptions-item label="Created By">
              {{ selectedBatch.createdBy }}
            </a-descriptions-item>
          </a-descriptions>
        </div>

        <div class="authorization-level" v-if="showAuthorizationLevel">
          <a-form-item label="Authorization Level" class="auth-level-input">
            <a-select v-model:value="authorizationLevel" placeholder="Select level">
              <a-select-option value="level1">Level 1</a-select-option>
              <a-select-option value="level2">Level 2</a-select-option>
            </a-select>
          </a-form-item>
        </div>
      </div>
    </a-modal>

    <!-- Reject Modal -->
    <a-modal
      v-model:open="rejectModalVisible"
      title="Reject Batch"
      @ok="confirmReject"
      @cancel="cancelReject"
      :confirm-loading="rejectLoading"
      ok-text="Reject"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedBatch" class="reject-modal-content">
        <p>Are you sure you want to reject batch <strong>{{ selectedBatch.batchId }}</strong>?</p>
        
        <div class="reject-reason-section">
          <label for="reject-reason" class="reason-label">Rejection Reason:</label>
          <a-textarea
            id="reject-reason"
            v-model:value="rejectReason"
            placeholder="Please provide the reason for rejection..."
            :rows="4"
            :maxlength="500"
            show-count
            class="reject-reason-input"
          />
        </div>
        
        <p class="reject-warning">This action cannot be undone.</p>
      </div>
    </a-modal>

    <!-- Delete Modal -->
    <a-modal
      v-model:open="deleteModalVisible"
      title="Delete Batch"
      @ok="confirmDelete"
      @cancel="cancelDelete"
      :confirm-loading="deleteLoading"
      ok-text="Delete"
      cancel-text="Cancel"
      ok-type="danger"
    >
      <div v-if="selectedBatch" class="delete-modal-content">
        <a-alert
          message="Warning"
          description="This action cannot be undone."
          type="warning"
          show-icon
          style="margin-bottom: 16px;"
        />
        
        <p>Are you sure you want to delete batch <strong>{{ selectedBatch.batchId }}</strong>?</p>
        
        <div class="batch-summary">
          <a-descriptions :column="1" size="small" bordered>
            <a-descriptions-item label="Batch ID">
              {{ selectedBatch.batchId }}
            </a-descriptions-item>
            <a-descriptions-item label="Total Transfers">
              {{ selectedBatch.totalSelected || selectedBatch.totalRows || 0 }}
            </a-descriptions-item>
            <a-descriptions-item label="Created By">
              {{ selectedBatch.createdBy }}
            </a-descriptions-item>
          </a-descriptions>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  EyeOutlined,
  CloseOutlined,
  CheckOutlined,
  ReloadOutlined,
  ExportOutlined,
  FileTextOutlined,
  EuroOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  DatabaseOutlined,
  ArrowUpOutlined,
  FileSearchOutlined,
  BankOutlined,
  CodeOutlined,
  DeleteOutlined,
  FileAddOutlined,
  SafetyCertificateOutlined,
  SyncOutlined
} from '@ant-design/icons-vue'
import { useBatchStore } from '../../stores/uploadContact'

// Import Component Modals
import BankingProgressModal from '../modals/ProgressModal.vue'
import BankingSuccessModal from '../modals/SuccessModal.vue'
import BankingErrorModal from '../modals/ErrorModal.vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'pending'
  },
  showAuthorizationLevel: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'refresh',
  'authorize',
  'reject',
  'view-details',
  'export',
  'delete'
])

const router = useRouter()
const batchStore = useBatchStore()

// State
const searchText = ref('')
const detailsModalVisible = ref(false)
const authorizeModalVisible = ref(false)
const rejectModalVisible = ref(false)
const deleteModalVisible = ref(false)
const selectedBatch = ref(null)
const rejectReason = ref('')
const authorizeLoading = ref(false)
const rejectLoading = ref(false)
const deleteLoading = ref(false)
const exportLoading = ref(false)
const authorizationLevel = ref('level1')
const activeTab = ref('transfers')

// Transfer table state สำหรับ details modal
const transferSearchText = ref('')
const transferStatusFilter = ref('')
const showTransferDetailModal = ref(false)
const selectedTransfer = ref(null)

// Progress Modal State
const progressModalVisible = ref(false)
const progressModalData = ref({
  batchId: '',
  status: 'processing',
  percentage: 0,
  processed: 0,
  total: 0,
  successCount: 0,
  failedCount: 0,
  steps: [],
  recentActivities: []
})

// Success Modal State
const successModalVisible = ref(false)
const successModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  bankResponse: null
})

// Error Modal State
const errorModalVisible = ref(false)
const errorModalData = ref({
  title: '',
  message: '',
  details: null,
  transactionRef: '',
  retryAction: null
})

// Loading states for individual batches
const authorizeLoadingStates = ref({})
const rejectLoadingStates = ref({})
const deleteLoadingStates = ref({})

// Pagination
const batchPagination = ref({
  current: 1,
  pageSize: 12,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} batches`,
  size: 'small'
})

// Computed
const showSummary = computed(() => filteredBatches.value?.length > 0 && selectedBatch.value)
const showExport = computed(() => filteredBatches.value?.length > 0)

const emptyDescription = computed(() => {
  const descriptions = {
    'pending': 'No pending batches',
    'authorized': 'No authorized batches',
    'processing': 'No processing batches',
    'completed': 'No completed batches',
    'rejected': 'No rejected batches'
  }
  return descriptions[props.status] || 'No batches found'
})

const emptyActionText = computed(() => {
  return 'Create New Batch'
})

// Table Columns
// const columns = computed(() => [
//   {
//     title: 'No.',
//     key: 'index',
//     width: 60,
//     fixed: 'left',
//     align: 'center'
//   },
//   {
//     title: 'Batch ID',
//     key: 'batchId',
//     width: 180,
//   },
//   {
//     title: 'Statistics',
//     key: 'transferCount',
//     width: 140
//   },
//   {
//     title: 'Amount',
//     key: 'amount',
//     width: 120,
//     sorter: (a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)
//   },
//   {
//     title: 'Status',
//     key: 'status',
//     width: 120,
//     filters: [
//       { text: 'Pending', value: 'pending' },
//       { text: 'Authorized', value: 'authorized' },
//       { text: 'Processing', value: 'processing' },
//       { text: 'Completed', value: 'completed' },
//       { text: 'Rejected', value: 'rejected' }
//     ]
//   },
//   {
//     title: 'Reject Reason',
//     key: 'rejectReason',
//     width: 140
//   },
//   {
//     title: 'Actions',
//     key: 'actions',
//     width: 120,
//     fixed: 'right'
//   }
// ])

// Table Columns - แก้ไข computed columns
const columns = computed(() => {
  const baseColumns = [
    {
      title: 'No.',
      key: 'index',
      width: 60,
      fixed: 'left',
      align: 'center'
    },
    {
      title: 'Batch ID',
      key: 'batchId',
      width: 180,
    },
    {
      title: 'Statistics',
      key: 'transferCount',
      width: 140
    },
    {
      title: 'Amount',
      key: 'amount',
      width: 120,
      sorter: (a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'Authorized', value: 'authorized' },
        { text: 'Processing', value: 'processing' },
        { text: 'Completed', value: 'completed' },
        { text: 'Rejected', value: 'rejected' }
      ]
    }
  ]
  if (props.status === 'rejected') {
    baseColumns.push({
      title: 'Reject Reason',
      key: 'rejectReason',
      width: 140,
      customRender: ({ record }) => {
        return record.rejectReason || record.reject_reason || '-'
      }
    })
  }

  // เพิ่ม Actions column เสมอ
  baseColumns.push({
    title: 'Actions',
    key: 'actions',
    width: 120,
    fixed: 'right'
  })

  return baseColumns
})

// Transfer Detail Columns
const transferDetailColumns = computed(() => [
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
    width: 280,
    fixed: 'left'
  },
  {
    title: 'Receiver Information',
    key: 'receiver',
    width: 280
  },
  {
    title: 'Account Info',
    key: 'accountInfo',
    width: 180
  },
  {
    title: 'Amount',
    key: 'amount',
    width: 120,
    align: 'right'
  },
  {
    title: 'Status',
    key: 'status',
    width: 100
  },
  {
    title: 'Message',
    key: 'message',
    width: 200,
    ellipsis: true
  },
  {
    title: 'Processed',
    key: 'processedAt',
    width: 120
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 70,
    fixed: 'right',
    align: 'center'
  }
])

// Filtered batches
const filteredBatches = computed(() => {
  const status = props.status
  
  let batches = []
  switch(status) {
    case 'pending':
      batches = batchStore.pendingBatches
      break
    case 'authorized_level1':
      batches = batchStore.authorizedLevel1Batches
      break
    case 'processing':
      batches = batchStore.processingBatches
      break
    case 'completed':
      batches = batchStore.completedBatches
      break
    case 'failed':
      batches = batchStore.failedBatches
      break
    case 'rejected':
      batches = batchStore.rejectedBatches
      break
    default:
      batches = batchStore.batches
  }

  // Apply search filter
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    return batches.filter(batch =>
      batch.batchId.toLowerCase().includes(search) ||
      (batch.createdBy && batch.createdBy.toLowerCase().includes(search))
    )
  }
  
  return batches
})

const filteredBatchesWithIndex = computed(() => {
  const startIndex = (batchPagination.value.current - 1) * batchPagination.value.pageSize + 1
  return filteredBatches.value.map((batch, index) => ({
    ...batch,
    index: startIndex + index
  }))
})

function getTransferList(batch) {
  if (!batch) return []

  const transfers = batch.transfers || []

  // ถ้าไม่มี transfers เลย fallback ไป processingResults
  if (transfers.length === 0) {
    return (batch.processingResults || []).map((result, index) => ({
      key: result.transferKey ?? index,
      NO: index + 1,
      no: index + 1,
      processingStatus: result.status || 'pending',
      message: result.message || '',
      attempts: result.attempts || 1,
      processedAt: result.processedAt || batch.processedAt,
      errorMessage: result.errorMessage || '',
      data: result.data || {}
    }))
  }

  // สร้าง map จาก processingResults โดยใช้ transferKey
  const resultsMap = {}
  if (Array.isArray(batch.processingResults)) {
    batch.processingResults.forEach(result => {
      // ✅ รองรับทั้ง transferKey และ key
      const key = result.transferKey ?? result.key
      if (key !== undefined && key !== null) {
        resultsMap[String(key)] = result
      }
    })
  }

  console.log('📦 transfers count:', transfers.length)
  console.log('📊 resultsMap keys:', Object.keys(resultsMap))

  return transfers.map((transfer, index) => {
    // ✅ หา key ของ transfer ให้ครบทุกรูปแบบ
    const transferKey = transfer.key ?? transfer.NO ?? transfer.no ?? index

    // ✅ lookup ด้วย String เพื่อป้องกัน "0" vs 0
    const result = resultsMap[String(transferKey)] || {}

    console.log(`Transfer key: ${transferKey}, found result:`, !!result.status)

    return {
      ...transfer,
      key: transfer._id || transferKey,
      NO: transfer.NO || transfer.no || transferKey,
      no: transfer.NO || transfer.no || transferKey,
      // ✅ ใช้ status จาก result ถ้าไม่มีค่อย fallback
      processingStatus: result.status || transfer.status || 'pending',
      message: result.message || transfer.message || '',
      attempts: result.attempts || transfer.attempts || 1,
      processedAt: result.processedAt || transfer.processedAt || batch.processedAt || null,
      errorMessage: result.errorMessage || transfer.errorMessage || '',
      data: result.data || transfer.data || {}
    }
  })
}

// Helper function รวม transfers กับ processing results
// function getTransferList(batch) {
//   if (!batch) return []
  
//   // ดึงข้อมูล transfers
//   let transfers = batch.transfers || []
  
//   // ถ้าไม่มี transfers ให้ลองดูจาก processingResults
//   if (transfers.length === 0 && batch.processingResults) {
//     transfers = batch.processingResults.map((result, index) => ({
//       NO: index + 1,
//       key: index + 1,
//       ...result,
//       processingStatus: result.status,
//       message: result.message,
//       attempts: result.attempts,
//       processedAt: result.processedAt
//     }))
//   }
  
//   // สร้าง map ของ processing results
//   const resultsMap = {}
//   if (batch.processingResults && Array.isArray(batch.processingResults)) {
//     batch.processingResults.forEach(result => {
//       const key = result.transferKey !== undefined ? result.transferKey : result.key
//       resultsMap[key] = result
//     })
//   }
  
//   // รวมข้อมูล transfers กับ processing results
//   return transfers.map((transfer, index) => {
//     const transferKey = transfer.key !== undefined ? transfer.key : index + 1
//     const result = resultsMap[transferKey] || resultsMap[index] || {}
    
//     return {
//       ...transfer,
//       key: transfer._id || transferKey,
//       NO: transfer.NO || transferKey,
//       no: transfer.NO || transferKey,
//       processingStatus: result.status || transfer.status || batch.status || 'pending',
//       message: result.message || transfer.message || '',
//       attempts: result.attempts || transfer.attempts || 1,
//       processedAt: result.processedAt || transfer.processedAt || batch.processedAt,
//       errorMessage: result.errorMessage || transfer.errorMessage || '',
//       data: result.data || transfer.data || {}
//     }
//   })
// }

// Filtered transfer list
const filteredTransferList = computed(() => {
  const list = getTransferList(selectedBatch.value)
  
  // Apply search filter
  if (transferSearchText.value) {
    const search = transferSearchText.value.toLowerCase()
    return list.filter(item => {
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
    return list.filter(item => 
      (item.processingStatus || item.status || 'pending').toLowerCase() === transferStatusFilter.value.toLowerCase()
    )
  }
  
  return list
})

// Current user role
const currentUserRole = computed(() => {
  try {
    const user = JSON.parse(localStorage.getItem('user')) || {}
    return user.ROLE_NAME || user.ROLE_CODE || user.role || 'maker'
  } catch (error) {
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

// Functions
function getPageTitle() {
  const titles = {
    'pending': 'Review Pending Batches',
    'authorized': 'Authorized Batches',
    'processing': 'Processing Batches',
    'completed': 'Completed Batches',
    'rejected': 'Rejected Batches'
  }
  return titles[props.status] || 'Batch Management'
}

function getStepText() {
  const texts = {
    'pending': 'Monitor and authorize transfer batches with detailed processing results',
    'authorized': 'Review authorized batches ready for processing',
    'processing': 'Track batch processing progress and results',
    'completed': 'View completed batch processing history',
    'rejected': 'Review rejected batches and reasons'
  }
  return texts[props.status] || 'Batch processing management'
}

function getStatusColor(status) {
  const colors = {
    'pending': 'orange',
    'authorized': 'blue',
    'processing': 'purple',
    'completed': 'green',
    'rejected': 'red',
    'failed': 'red',
    'deleted': 'red',
  }
  return colors[status] || 'default'
}

function getStatusText(status) {
  const texts = {
    'pending': 'Pending',
    'authorized': 'Authorized',
    'processing': 'Processing',
    'completed': 'Completed',
    'rejected': 'Rejected',
    'failed': 'Failed'
  }
  return texts[status] || status
}

function getStatusIcon(status) {
  const icons = {
    'pending': ClockCircleOutlined,
    'authorized': CheckCircleOutlined,
    'processing': ClockCircleOutlined,
    'completed': CheckCircleOutlined,
    'rejected': CloseCircleOutlined,
    'failed': CloseCircleOutlined
  }
  return icons[status] || ClockCircleOutlined
}

function getSuccessCount(batch) {
  if (!batch) return 0
  if (!batch.processingResults || !Array.isArray(batch.processingResults)) {
    return batch.totalSelected || batch.totalRows || 0
  }
  return batch.processingResults.filter(r => r.status === 'success').length
}

function getFailedCount(batch) {
  if (!batch || !batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'failed' || r.status === 'error').length
}

function getErrorCount(batch) {
  if (!batch || !batch.processingResults || !Array.isArray(batch.processingResults)) return 0
  return batch.processingResults.filter(r => r.status === 'error').length
}

function getSuccessRate(batch) {
  if (!batch) return 0
  const total = batch.totalSelected || batch.totalRows || 0
  if (total === 0) return 0
  const success = getSuccessCount(batch)
  return Math.round((success / total) * 100)
}

// Transfer status functions
function getTransferStatusColor(status) {
  const colors = {
    'success': 'green',
    'failed': 'red',
    'error': 'orange',
    'pending': 'blue',
    'processing': 'purple'
  }
  return colors[status?.toLowerCase()] || 'default'
}

function getTransferStatusText(status) {
  const texts = {
    'success': 'Success',
    'failed': 'Failed',
    'error': 'Error',
    'pending': 'Pending',
    'processing': 'Processing'
  }
  return texts[status?.toLowerCase()] || status || 'Pending'
}

function getTransferStatusIcon(status) {
  const icons = {
    'success': CheckCircleOutlined,
    'failed': CloseCircleOutlined,
    'error': ExclamationCircleOutlined,
    'pending': ClockCircleOutlined,
    'processing': ClockCircleOutlined
  }
  return icons[status?.toLowerCase()] || ClockCircleOutlined
}

// View transfer detail
function viewTransferDetail(transfer) {
  selectedTransfer.value = transfer
  showTransferDetailModal.value = true
}

// Reset transfer filters
function resetTransferFilters() {
  transferSearchText.value = ''
  transferStatusFilter.value = ''
}

// Truncate text
function truncateText(text, maxLength) {
  if (!text) return 'N/A'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

function formatCurrencyShort(amount) {
  if (!amount && amount !== 0) return '0'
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

function formatAmountInteger(amount) {
  if (!amount && amount !== 0) return '0'
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return '0'
  
  if (typeof amount === 'string' && amount.includes('M')) {
    const millionValue = parseFloat(amount.replace('M', '')) * 1000000
    return Math.round(millionValue).toLocaleString('en-US')
  }
  
  if (typeof amount === 'string' && amount.includes('K')) {
    const thousandValue = parseFloat(amount.replace('K', '')) * 1000
    return Math.round(thousandValue).toLocaleString('en-US')
  }
  
  return Math.round(numAmount).toLocaleString('en-US')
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

function canAuthorize(batch) {
  return isChecker.value && batch?.status === 'pending'
}

function canReject(batch) {
  return isChecker.value && batch?.status === 'pending'
}

function canDelete(batch) {
  return isMaker.value && ['pending', 'rejected', 'failed'].includes(batch?.status)
}

function getAuthorizeTooltip(batch) {
  if (batch.status === 'pending') {
    return 'Authorize batch for processing'
  }
  return 'Already authorized'
}

function isAuthorizeLoading(batch) {
  return batch ? !!authorizeLoadingStates.value[batch.batchId] : false
}

function isRejectLoading(batch) {
  return batch ? !!rejectLoadingStates.value[batch.batchId] : false
}

function isDeleteLoading(batch) {
  return batch ? !!deleteLoadingStates.value[batch.batchId] : false
}

function startAuthorizeLoading(batch) {
  if (batch && batch.batchId) {
    authorizeLoadingStates.value[batch.batchId] = true
  }
}

function stopAuthorizeLoading(batch) {
  if (batch && batch.batchId) {
    authorizeLoadingStates.value[batch.batchId] = false
  }
}

function startRejectLoading(batch) {
  if (batch && batch.batchId) {
    rejectLoadingStates.value[batch.batchId] = true
  }
}

function stopRejectLoading(batch) {
  if (batch && batch.batchId) {
    rejectLoadingStates.value[batch.batchId] = false
  }
}

function startDeleteLoading(batch) {
  if (batch && batch.batchId) {
    deleteLoadingStates.value[batch.batchId] = true
  }
}

function stopDeleteLoading(batch) {
  if (batch && batch.batchId) {
    deleteLoadingStates.value[batch.batchId] = false
  }
}

// Helper function สำหรับอัพเดท steps
function updateProcessingSteps(processed, total) {
  const steps = progressModalData.value.steps
  
  if (!steps || steps.length === 0) return
  
  const progress = (processed / total) * 100
  
  // Step 1: Starting (0-10%)
  if (processed === 0) {
    steps[0].status = 'completed'
    if (steps[1]) steps[1].status = 'processing'
  }
  
  // Step 2: Creating documents (10-30%)
  if (progress > 10 && progress <= 30) {
    steps[1].status = 'completed'
    if (steps[2]) steps[2].status = 'processing'
  }
  
  // Step 3: Authorizing (30-60%)
  if (progress > 30 && progress <= 60) {
    steps[2].status = 'completed'
    if (steps[3]) steps[3].status = 'processing'
  }
  
  // Step 4: Bank API (60-90%)
  if (progress > 60 && progress <= 90) {
    steps[3].status = 'completed'
    if (steps[4]) steps[4].status = 'processing'
  }
  
  // Step 5: Updating results (90-100%)
  if (progress > 90 && progress <= 100) {
    steps[4].status = 'completed'
    if (steps[5]) steps[5].status = 'processing'
  }
}

// Helper function สำหรับเพิ่ม activity log
function addRecentActivity(message) {
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
  
  progressModalData.value.recentActivities.unshift({
    time,
    message
  })
  
  // จำกัดจำนวน activity ให้ไม่เกิน 10
  if (progressModalData.value.recentActivities.length > 10) {
    progressModalData.value.recentActivities.pop()
  }
}

// อัพเดทฟังก์ชัน updateBatchInTable
function updateBatchInTable(batchDetails) {
  // อัพเดทข้อมูล batch ใน store
  if (batchStore.updateBatch) {
    batchStore.updateBatch(batchDetails.batchId, batchDetails)
  }
  
  // Refresh table
  emit('refresh')
}

// Public functions for parent component
function updateBatchProgress(progressUpdate) {
  if (!progressModalVisible.value) return
  
  const { batchId, status, progress, processed, total, successCount, failedCount, message: msg } = progressUpdate
  
  console.log('📊 Updating progress:', progressUpdate)
  
  // อัพเดท progress data
  progressModalData.value = {
    ...progressModalData.value,
    status: status || progressModalData.value.status,
    percentage: progress || progressModalData.value.percentage,
    processed: processed !== undefined ? processed : progressModalData.value.processed,
    total: total || progressModalData.value.total,
    successCount: successCount !== undefined ? successCount : progressModalData.value.successCount,
    failedCount: failedCount !== undefined ? failedCount : progressModalData.value.failedCount
  }
  
  // อัพเดท steps
  if (progress && processed !== undefined && total) {
    updateProcessingSteps(processed, total)
  }
  
  // เพิ่ม activity log
  if (msg) {
    addRecentActivity(msg)
  }
}

function completeBatchProcessing(batchDetails) {
  if (!progressModalVisible.value) return
  
  console.log('✅ Completing batch processing:', batchDetails)
  
  // อัพเดทขั้นตอนสุดท้าย
  progressModalData.value.steps.forEach(step => {
    step.status = 'completed'
  })
  progressModalData.value.percentage = 100
  progressModalData.value.status = 'completed'
  
  addRecentActivity('Batch processing completed successfully')
  
  // อัพเดทข้อมูลใน table
  updateBatchInTable(batchDetails)
}

function handleBatchProcessingError(error) {
  if (!progressModalVisible.value) return
  
  console.error('❌ Batch processing error:', error)
  
  progressModalData.value.status = 'failed'
  progressModalData.value.steps.forEach(step => {
    if (step.status === 'processing') step.status = 'failed'
  })
  
  addRecentActivity(`Error: ${error.message || 'Processing failed'}`)
}

// Success Modal Functions
function showSuccessModal(title, messageText, details = null, transactionRef = '', bankResponse = null) {
  successModalData.value = {
    title: title || 'Success',
    message: messageText || 'Operation completed successfully',
    details: details,
    transactionRef: transactionRef,
    bankResponse: bankResponse
  }
  
  successModalVisible.value = true
}

function closeSuccessModal() {
  successModalVisible.value = false
  successModalData.value = {
    title: '',
    message: '',
    details: null,
    transactionRef: '',
    bankResponse: null
  }
}

function refreshAfterSuccess() {
  closeSuccessModal()
  emit('refresh')
}

// Error Modal Functions
function showErrorModal(title, messageText, error, transactionRef, retryAction = null) {
  let apiResponse = null
  let errorMessage = messageText
  
  if (error.apiResponse) {
    apiResponse = error.apiResponse
  }
  else if (error.statusCode === 400) {
    apiResponse = error
  }
  else if (error.response?.data) {
    apiResponse = error.response.data
  }
  else if (error.data?.statusCode === 400) {
    apiResponse = error.data
  }
  
  let errorCode = 'UNKNOWN'
  let bankResponse = null
  
  if (apiResponse) {
    errorCode = apiResponse.error || 'UNKNOWN'
    errorMessage = apiResponse.message || messageText
    bankResponse = apiResponse.data?.bank_response
  } else {
    errorMessage = error.message || messageText
  }
  
  const errorDetails = {
    response_code: errorCode,
    response_time: bankResponse?.response_time || new Date().toISOString(),
    response_id: bankResponse?.response_id || 
                apiResponse?.data?.TRANSACTION_REF || 
                `RES_${Date.now()}`,
    response_message: bankResponse?.response_message || errorMessage
  }

  if (bankResponse) {
    Object.assign(errorDetails, bankResponse)
  }

  const finalTransactionRef = transactionRef || apiResponse?.data?.batchId
  
  errorModalData.value = {
    title: title || 'Error',
    message: errorMessage,
    details: errorDetails,
    transactionRef: finalTransactionRef,
    retryAction: retryAction
  }
  
  errorModalVisible.value = true
}

function handleErrorClose() {
  errorModalVisible.value = false
  errorModalData.value = {
    title: '',
    message: '',
    details: null,
    transactionRef: '',
    retryAction: null
  }
}

function handleErrorRetry() {
  if (errorModalData.value.retryAction) {
    errorModalVisible.value = false
    errorModalData.value.retryAction()
  }
}

// Event Handlers
function handleRefresh() {
  emit('refresh')
}

async function handleExport() {
  try {
    exportLoading.value = true
    emit('export', selectedBatch.value)
  } catch (error) {
    console.error('Export error:', error)
    message.error('Export failed. Please try again.')
  } finally {
    exportLoading.value = false
  }
}

function handleSearch() {
  batchPagination.value.current = 1
}

function handleTableChange(pag) {
  batchPagination.value = { ...batchPagination.value, ...pag }
}

function handleViewDetails(batch) {
  selectedBatch.value = batch
  detailsModalVisible.value = true
  resetTransferFilters()
  activeTab.value = 'transfers'
  emit('view-details', batch)
}

function handleAuthorizeBatch(batch) {
  selectedBatch.value = batch
  authorizeModalVisible.value = true
}

function handleRejectBatch(batch) {
  selectedBatch.value = batch
  rejectReason.value = ''
  rejectModalVisible.value = true
}

function handleDeleteBatch(batch) {
  selectedBatch.value = batch
  deleteModalVisible.value = true
}

// Confirm Authorize
async function confirmAuthorize() {
  if (!selectedBatch.value) return

  const batchToAuthorize = { ...selectedBatch.value }

  try {
    authorizeLoading.value = true
    startAuthorizeLoading(batchToAuthorize)

    authorizeModalVisible.value = false
    
    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const authData = {
      batchId: batchToAuthorize.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      authorizationLevel: authorizationLevel.value,
      authorizedAt: new Date().toISOString()
    }

    progressModalData.value = {
      batchId: batchToAuthorize.batchId,
      status: 'processing',
      percentage: 0,
      processed: 0,
      total: batchToAuthorize.totalSelected || batchToAuthorize.totalRows || 0,
      successCount: 0,
      failedCount: 0,
      steps: [
        { label: 'Starting batch processing', status: 'processing' },
        { label: 'Creating transfer documents', status: 'pending' },
        { label: 'Authorizing transfers', status: 'pending' },
        { label: 'Calling bank API', status: 'pending' },
        { label: 'Updating results', status: 'pending' },
        { label: 'Finalizing batch', status: 'pending' }
      ],
      recentActivities: [
        {
          time: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }),
          message: 'Batch authorization started'
        }
      ]
    }
    
    progressModalVisible.value = true
    emit('authorize', authData)
    
  } catch (error) {
    console.error('Authorization failed:', error)
    progressModalVisible.value = false
    message.error(`Authorization failed: ${error.message}`)
    
    showErrorModal(
      'Authorization Failed',
      `Failed to authorize batch: ${batchToAuthorize.batchId}`,
      error,
      batchToAuthorize.batchId,
      () => {
        authorizeModalVisible.value = true
      }
    )
    
  } finally {
    authorizeLoading.value = false
    stopAuthorizeLoading(batchToAuthorize)
  }
}

function cancelAuthorize() {
  authorizeModalVisible.value = false
  selectedBatch.value = null
  authorizationLevel.value = 'level1'
}

async function confirmReject() {
  if (!selectedBatch.value || !rejectReason.value.trim()) {
    message.warning('Please provide a rejection reason')
    return
  }

  const batchToReject = { ...selectedBatch.value }

  try {
    rejectLoading.value = true
    startRejectLoading(batchToReject)

    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const rejectData = {
      batchId: batchToReject.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      reason: rejectReason.value.trim(),
      rejectedAt: new Date().toISOString()
    }

    emit('reject', rejectData)
    
    rejectModalVisible.value = false
    selectedBatch.value = null
    rejectReason.value = ''
    
    message.success('Batch rejected successfully')
    
  } catch (error) {
    console.error('Rejection failed:', error)
    message.error(`Rejection failed: ${error.message}`)
  } finally {
    rejectLoading.value = false
    stopRejectLoading(batchToReject)
  }
}

function cancelReject() {
  rejectModalVisible.value = false
  selectedBatch.value = null
  rejectReason.value = ''
}

async function confirmDelete() {
  if (!selectedBatch.value) return

  const batchToDelete = { ...selectedBatch.value }

  try {
    deleteLoading.value = true
    startDeleteLoading(batchToDelete)
    
    const currentUser = JSON.parse(localStorage.getItem('user')) || {}
    const deleteData = {
      batchId: batchToDelete.batchId,
      userId: currentUser.USERAD || currentUser.username || 'system',
      userName: currentUser.EMPNAME || currentUser.displayName || 'System',
      deletedAt: new Date().toISOString()
    }
    
    emit('delete', deleteData)
    
    deleteModalVisible.value = false
    selectedBatch.value = null
    
    message.success(`Batch ${batchToDelete.batchId} deleted successfully`)
    
  } catch (error) {
    console.error('Deletion failed:', error)
    message.error(`Deletion failed: ${error.message}`)
  } finally {
    deleteLoading.value = false
    stopDeleteLoading(batchToDelete)
  }
}

function cancelDelete() {
  deleteModalVisible.value = false
  selectedBatch.value = null
}

function handleEmptyAction() {
  router.push('/upload/contact')
}

// Watch for batch store changes
watch(() => batchStore.batches, () => {
  batchPagination.value.total = filteredBatches.value?.length || 0
}, { deep: true })

// Expose functions สำหรับให้ parent component เรียกใช้
defineExpose({
  updateBatchProgress,
  completeBatchProcessing,
  handleBatchProcessingError
})

onMounted(() => {
  batchPagination.value.total = filteredBatches.value?.length || 0
})
</script>

<style scoped>
/* Banking Professional Theme - Full Updated */

/* ============================================
   MODAL BASE - Premium Banking Style
   ============================================ */

/* Authorize Modal */
:deep(.authorize-modal .ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: none;
  box-shadow: 0 24px 60px rgba(10, 20, 110, 0.2), 0 8px 20px rgba(0, 0, 0, 0.1);
}

:deep(.authorize-modal .ant-modal-header) {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border-bottom: none;
  padding: 20px 28px;
}

:deep(.authorize-modal .ant-modal-title) {
  color: white;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

:deep(.authorize-modal .ant-modal-close) {
  color: rgba(255, 255, 255, 0.7);
  top: 16px;
  right: 20px;
}

:deep(.authorize-modal .ant-modal-close:hover) {
  color: white;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 6px;
}

:deep(.authorize-modal .ant-modal-body) {
  padding: 28px;
}

:deep(.authorize-modal .ant-modal-footer) {
  padding: 16px 28px 24px;
  border-top: 1px solid #f1f5f9;
  background: #fafbff;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.authorize-modal .ant-modal-footer .ant-btn) {
  height: 40px;
  min-width: 120px;
  font-weight: 600;
  font-size: 13px;
  border-radius: 8px;
  padding: 0 20px;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

:deep(.authorize-modal .ant-modal-footer .ant-btn-default) {
  background: white;
  border: 1.5px solid #e2e8f0;
  color: #475569;
}

:deep(.authorize-modal .ant-modal-footer .ant-btn-default:hover) {
  border-color: #94a3b8;
  color: #1e293b;
  background: #f8fafc;
}

:deep(.authorize-modal .ant-modal-footer .ant-btn-primary) {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  color: white;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.3);
}

:deep(.authorize-modal .ant-modal-footer .ant-btn-primary:hover) {
  background: linear-gradient(135deg, #1a2ba5 0%, #2237c9 100%);
  box-shadow: 0 6px 16px rgba(10, 20, 110, 0.4);
  transform: translateY(-1px);
}

/* Reject Modal */
:deep(.reject-modal .ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: none;
  box-shadow: 0 24px 60px rgba(220, 38, 38, 0.15), 0 8px 20px rgba(0, 0, 0, 0.1);
}

:deep(.reject-modal .ant-modal-header) {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border-bottom: none;
  padding: 20px 28px;
}

:deep(.reject-modal .ant-modal-title) {
  color: white;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

:deep(.reject-modal .ant-modal-close) {
  color: rgba(255, 255, 255, 0.7);
  top: 16px;
  right: 20px;
}

:deep(.reject-modal .ant-modal-close:hover) {
  color: white;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 6px;
}

:deep(.reject-modal .ant-modal-body) {
  padding: 28px;
}

:deep(.reject-modal .ant-modal-footer) {
  padding: 16px 28px 24px;
  border-top: 1px solid #fef2f2;
  background: #fffafa;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.reject-modal .ant-modal-footer .ant-btn) {
  height: 40px;
  min-width: 120px;
  font-weight: 600;
  font-size: 13px;
  border-radius: 8px;
  padding: 0 20px;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

:deep(.reject-modal .ant-modal-footer .ant-btn-default) {
  background: white;
  border: 1.5px solid #e2e8f0;
  color: #475569;
}

:deep(.reject-modal .ant-modal-footer .ant-btn-default:hover) {
  border-color: #94a3b8;
  color: #1e293b;
  background: #f8fafc;
}

:deep(.reject-modal .ant-modal-footer .ant-btn-dangerous) {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border: none;
  color: white;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

:deep(.reject-modal .ant-modal-footer .ant-btn-dangerous:hover) {
  background: linear-gradient(135deg, #b91c1c 0%, #dc2626 100%);
  box-shadow: 0 6px 16px rgba(220, 38, 38, 0.4);
  transform: translateY(-1px);
}

/* Delete Modal */
:deep(.delete-modal .ant-modal-content) {
  border-radius: 16px;
  overflow: hidden;
  border: none;
  box-shadow: 0 24px 60px rgba(161, 98, 7, 0.15), 0 8px 20px rgba(0, 0, 0, 0.1);
}

:deep(.delete-modal .ant-modal-header) {
  background: linear-gradient(135deg, #b45309 0%, #d97706 100%);
  border-bottom: none;
  padding: 20px 28px;
}

:deep(.delete-modal .ant-modal-title) {
  color: white;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

:deep(.delete-modal .ant-modal-close) {
  color: rgba(255, 255, 255, 0.7);
  top: 16px;
  right: 20px;
}

:deep(.delete-modal .ant-modal-close:hover) {
  color: white;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 6px;
}

:deep(.delete-modal .ant-modal-body) {
  padding: 28px;
}

:deep(.delete-modal .ant-modal-footer) {
  padding: 16px 28px 24px;
  border-top: 1px solid #fffbeb;
  background: #fffdf5;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.delete-modal .ant-modal-footer .ant-btn) {
  height: 40px;
  min-width: 120px;
  font-weight: 600;
  font-size: 13px;
  border-radius: 8px;
  padding: 0 20px;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

:deep(.delete-modal .ant-modal-footer .ant-btn-default) {
  background: white;
  border: 1.5px solid #e2e8f0;
  color: #475569;
}

:deep(.delete-modal .ant-modal-footer .ant-btn-default:hover) {
  border-color: #94a3b8;
  color: #1e293b;
  background: #f8fafc;
}

:deep(.delete-modal .ant-modal-footer .ant-btn-dangerous) {
  background: linear-gradient(135deg, #b45309 0%, #d97706 100%);
  border: none;
  color: white;
  box-shadow: 0 4px 12px rgba(180, 83, 9, 0.3);
}

:deep(.delete-modal .ant-modal-footer .ant-btn-dangerous:hover) {
  background: linear-gradient(135deg, #92400e 0%, #b45309 100%);
  box-shadow: 0 6px 16px rgba(180, 83, 9, 0.4);
  transform: translateY(-1px);
}

/* ============================================
   MODAL CONTENT - Inner Styling
   ============================================ */

.authorize-modal-content,
.reject-modal-content,
.delete-modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Alert override */
.authorize-modal-content :deep(.ant-alert),
.reject-modal-content :deep(.ant-alert),
.delete-modal-content :deep(.ant-alert) {
  border-radius: 10px;
  border: none;
  padding: 14px 16px;
}

.authorize-modal-content :deep(.ant-alert-info) {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
}

.authorize-modal-content :deep(.ant-alert-message),
.reject-modal-content :deep(.ant-alert-message),
.delete-modal-content :deep(.ant-alert-message) {
  font-weight: 700;
  font-size: 14px;
}

.authorize-modal-content :deep(.ant-alert-description),
.reject-modal-content :deep(.ant-alert-description),
.delete-modal-content :deep(.ant-alert-description) {
  font-size: 13px;
  color: #475569;
}

/* Descriptions table */
.batch-summary :deep(.ant-descriptions-bordered .ant-descriptions-item-label) {
  background: #f8fafc;
  font-weight: 600;
  font-size: 12px;
  color: #64748b;
  padding: 10px 16px;
  width: 40%;
}

.batch-summary :deep(.ant-descriptions-bordered .ant-descriptions-item-content) {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  padding: 10px 16px;
}

.batch-summary :deep(.ant-descriptions-bordered) {
  border-radius: 10px;
  overflow: hidden;
  border: 1.5px solid #e2e8f0;
}

/* Reject reason textarea */
.reason-label {
  display: block;
  font-weight: 700;
  font-size: 13px;
  margin-bottom: 8px;
  color: #dc2626;
}

.reject-reason-input {
  border-radius: 8px;
  border: 1.5px solid #fecaca;
  font-size: 13px;
  transition: all 0.2s ease;
}

.reject-reason-input:focus,
:deep(.reject-reason-input.ant-input:focus) {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.reject-warning {
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #fef2f2;
  border-radius: 6px;
  margin-top: 0;
}

.reject-warning::before {
  content: '⚠️';
  font-size: 13px;
}

/* Delete warning alert */
.delete-modal-content :deep(.ant-alert-warning) {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
}

/* Auth level select */
.auth-level-input {
  margin-top: 8px;
  margin-bottom: 0;
}

.auth-level-input :deep(.ant-select-selector) {
  border-radius: 8px !important;
  border: 1.5px solid #e2e8f0 !important;
  height: 38px !important;
  font-size: 13px;
}

.auth-level-input :deep(.ant-select-focused .ant-select-selector) {
  border-color: #0A146E !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

.batch-table-container {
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

.metric-card.info .metric-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.metric-card.total .metric-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.metric-card.updated .metric-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

.quick-action-btn {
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

.quick-action-btn.refresh {
  border-color: #0A146E;
  color: #0A146E;
}

.quick-action-btn.refresh:hover {
  background: #f0f5ff;
  color: #0A146E;
  border-color: #0A146E;
}

.quick-action-btn.export {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  color: white;
  border: none;
}

.quick-action-btn.export:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-search {
  font-size: 12px;
}

/* Batch Table */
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
.sequence-number {
  text-align: center;
  font-weight: 600;
  color: #64748b;
  font-size: 12px;
}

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

.auth-date {
  color: #64748b;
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

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
  justify-content: center;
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

.action-btn.reject:hover,
.action-btn.delete:hover {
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

.empty-action-btn {
  margin-top: 16px;
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
}

.empty-action-btn:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0A146E 100%);
}

/* Batch Details Modal */
.batch-details-modal :deep(.ant-modal) {
  max-width: 1300px;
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

.reset-filter-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Transfers Table */
.transfers-table-container {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.transfer-table {
  font-size: 12px;
}

.transfer-table :deep(.ant-table-thead > tr > th) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #1e293b;
  font-weight: 600;
  font-size: 11px;
  padding: 12px 8px;
  white-space: nowrap;
  border-bottom: 2px solid #e2e8f0;
}

.transfer-table :deep(.ant-table-tbody > tr > td) {
  padding: 12px 8px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: top;
}

/* Transfer No */
.transfer-no {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #0A146E;
  text-align: center;
}

/* Person Info */
.person-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.person-name {
  font-weight: 700;
  color: #0A146E;
  font-size: 13px;
  margin-bottom: 2px;
}

.person-detail {
  font-size: 11px;
  color: #475569;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.id-type, .country-code {
  color: #64748b;
  font-style: italic;
}

.person-address {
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

/* Account Info */
.account-info {
  line-height: 1.5;
}

.account-info > div {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  margin-bottom: 4px;
}

.account-info .account-number {
  font-weight: 600;
  color: #0A146E;
}

.account-info .bank-bic {
  color: #6b7280;
}

/* Status Wrapper */
.status-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  max-width: 250px;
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
  word-break: break-word;
}

.no-message {
  color: #94a3b8;
  font-style: italic;
}

/* Processed Time */
.processed-time {
  font-size: 11px;
  color: #64748b;
}

/* Transfer Action Button */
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

.timeline-icon.authorized {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.timeline-icon.processed {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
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

.highlight-text {
  font-weight: 600;
  color: #0A146E;
}

.amount-highlight {
  font-size: 18px;
  font-weight: 700;
  color: #0A146E;
}

.error-message-box {
  color: #dc2626;
  background: #fef2f2;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  word-break: break-word;
}

.success-message-box {
  color: #059669;
  background: #f0fdf4;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  word-break: break-word;
}

.json-data {
  background: #1e293b;
  color: #e2e8f0;
  padding: 12px;
  border-radius: 6px;
  font-size: 11px;
  font-family: 'Monaco', 'Menlo', monospace;
  overflow-x: auto;
  margin: 0;
}

/* Authorize/Reject/Delete Modals */
.authorize-modal-content,
.reject-modal-content,
.delete-modal-content {
  padding: 8px 0;
}

.batch-summary {
  margin-top: 16px;
}

.auth-level-input {
  margin-top: 16px;
}

.reason-label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: #0A146E;
}

.reject-reason-input {
  margin-bottom: 12px;
}

.reject-warning {
  color: #dc2626;
  font-size: 11px;
  font-weight: 600;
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
  .batch-table-container {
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
  
  .batch-details-modal :deep(.ant-modal) {
    width: 95% !important;
    max-width: 95%;
  }
}

@media (max-width: 480px) {
  .batch-table-container {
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
  
  .stat-number {
    font-size: 24px;
  }
}
</style>