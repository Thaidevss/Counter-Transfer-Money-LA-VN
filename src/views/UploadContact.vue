<template>
  <div class="upload-container">
    <!-- Main Content Card -->
    <a-card class="main-card" :bordered="false">
      <div class="form-container">
        <!-- Settings Button -->
        <div class="settings-header">
          <a-button
            type="default"
            @click="showSettings"
            class="settings-btn"
            size="medium"
          >
            <template #icon><SettingOutlined /></template>
            Settings
          </a-button>
        </div>

        <!-- Debit and Credit Information -->
        <a-row :gutter="24">
          <!-- Left Column - Debit Information -->
          <a-col :span="12">
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon">
                  <BankOutlined />
                </div>
                <div class="section-title">
                  <h3>Debit Information</h3>
                  <div class="section-badge">Source</div>
                </div>
              </div>

              <a-form layout="vertical" class="compact-form">
                <!-- Product and Currency (1 row 2 columns) -->
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item label="Product" class="form-item">
                      <a-input
                        value="OS30"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <TagOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="Debit Currency" class="form-item">
                      <a-input
                        value="VND"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <DollarOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                </a-row>

                <!-- Debit Branch -->
                <a-form-item label="Debit Branch" required class="form-item">
                  <div class="input-hint">
                    Select branch for debit transaction
                  </div>
                  <a-select
                    v-model:value="form.debitBranch"
                    placeholder="Select Branch"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option
                      v-for="branch in debitBranches"
                      :key="branch.id"
                      :value="branch.value"
                    >
                      <div class="option-content">
                        <div class="option-main">{{ branch.label }}</div>
                        <div class="option-hint" v-if="branch.isDefault">
                          Default
                        </div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <!-- Debit Account -->
                <a-form-item
                  label="Debit GL Account"
                  required
                  class="form-item"
                >
                  <div class="input-hint">
                    Select account for debit transaction
                  </div>
                  <a-select
                    v-model:value="form.debitAccount"
                    placeholder="Select Account"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option
                      v-for="account in debitAccounts"
                      :key="account.id"
                      :value="account.accountNumber"
                    >
                      <div class="option-content">
                        <div class="option-main">
                          {{ account.accountNumber }}
                        </div>
                        <div class="option-hint" v-if="account.description">
                          {{ account.description }}
                        </div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <!-- BIC and Country Code (1 row 2 columns) -->
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item label="Ordering BIC" class="form-item">
                      <a-input
                        value="LAOVLALAXXX"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <BankOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="Country Code" class="form-item">
                      <a-input
                        value="LA"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <GlobalOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
          </a-col>

          <!-- Right Column - Credit Information -->
          <a-col :span="12">
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon">
                  <BankOutlined />
                </div>
                <div class="section-title">
                  <h3>Credit Information</h3>
                  <div class="section-badge">Destination</div>
                </div>
              </div>

              <a-form layout="vertical" class="compact-form">
                <!-- Currency and Branch (1 row 2 columns) -->
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item label="Credit Currency" class="form-item">
                      <a-input
                        value="VND"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <DollarOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item
                      label="Credit Branch"
                      required
                      class="form-item"
                    >
                      <div class="input-hint">
                        Select branch for credit transaction
                      </div>
                      <a-select
                        v-model:value="form.creditBranch"
                        placeholder="Select Branch"
                        show-search
                        class="custom-select"
                        size="small"
                      >
                        <a-select-option
                          v-for="branch in creditBranches"
                          :key="branch.id"
                          :value="branch.value"
                        >
                          <div class="option-content">
                            <div class="option-main">{{ branch.label }}</div>
                            <div class="option-hint" v-if="branch.isDefault">
                              Default
                            </div>
                          </div>
                        </a-select-option>
                      </a-select>
                    </a-form-item>
                  </a-col>
                </a-row>

                <!-- Credit Account -->
                <a-form-item label="Credit Account" required class="form-item">
                  <div class="input-hint">
                    Select account for credit transaction
                  </div>
                  <a-select
                    v-model:value="form.creditAccount"
                    placeholder="Select Account"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option
                      v-for="account in creditAccounts"
                      :key="account.id"
                      :value="account.accountNumber"
                    >
                      <div class="option-content">
                        <div class="option-main">
                          {{ account.accountNumber }}
                        </div>
                        <div class="option-hint" v-if="account.description">
                          {{ account.description }}
                        </div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <!-- BIC and Country Code (1 row 2 columns) -->
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item label="Receiving BIC" class="form-item">
                      <a-input
                        value="BIDVVNVXXXX"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <BankOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item label="Country Code" class="form-item">
                      <a-input
                        value="VN"
                        disabled
                        class="disabled-input"
                        size="small"
                      >
                        <template #prefix>
                          <GlobalOutlined style="color: #666" />
                        </template>
                      </a-input>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
          </a-col>
        </a-row>

        <!-- File Upload and Controls Section -->
        <div class="control-section">
          <a-row :gutter="24">
            <!-- File Upload Section -->
            <a-col :span="12">
              <div class="upload-section">
                <div class="upload-header">
                  <h4>File Uploads</h4>
                  <div class="file-format">Supports: .xlsx, .xls</div>
                </div>

                <div class="upload-area">
                  <a-form-item label="Choose Excel File" required>
                    <a-upload
                      v-model:file-list="fileList"
                      :before-upload="beforeUpload"
                      :max-count="1"
                      accept=".xlsx,.xls"
                      @change="handleFileChange"
                      class="file-upload"
                    >
                      <a-button size="small" class="upload-btn">
                        <div class="upload-btn-content">
                          <UploadOutlined />
                          <span>Choose File</span>
                        </div>
                      </a-button>
                    </a-upload>
                  </a-form-item>

                  <!-- Sheet Selection -->
                  <a-form-item
                    label="Sheet Selection"
                    v-if="sheets.length > 0"
                    required
                    class="sheet-select"
                  >
                    <div class="input-hint">
                      Select worksheet from the uploaded file
                    </div>
                    <a-select
                      v-model:value="selectedSheet"
                      placeholder="Select Sheet"
                      @change="handleSheetChange"
                      class="custom-select"
                      size="small"
                    >
                      <a-select-option
                        v-for="sheet in sheets"
                        :key="sheet"
                        :value="sheet"
                      >
                        <div class="option-content">
                          <div class="option-main">{{ sheet }}</div>
                          <div class="option-hint">Worksheet</div>
                        </div>
                      </a-select-option>
                    </a-select>
                  </a-form-item>
                </div>
              </div>
            </a-col>

            <!-- Action Section -->
            <a-col :span="12">
              <div class="action-section">
                <!-- Transaction Summary -->
                <div class="summary-card">
                  <div class="summary-header">
                    <div class="summary-title">Transaction Summary</div>
                    <div class="summary-badge" v-if="tableData.length > 0">
                      {{ tableData.length }} rows
                    </div>
                  </div>
                  <div class="summary-content">
                    <div class="summary-item">
                      <span class="summary-label">Total Amount:</span>
                      <span class="summary-value">{{
                        formatCurrency(totalAmount)
                      }}</span>
                    </div>
                    <div class="summary-item">
                      <span class="summary-label">Currency:</span>
                      <span class="summary-currency">VND</span>
                    </div>
                  </div>
                </div>

                <!-- Remittance Information -->
                <div class="remittance-section">
                  <a-form-item label="Remittance Information" required>
                    <a-textarea
                      v-model:value="form.remittanceInfo"
                      :rows="2"
                      placeholder="Enter remittance information..."
                      size="small"
                      class="remittance-textarea"
                      :maxlength="200"
                      show-count
                    />
                  </a-form-item>
                </div>

                <!-- Action Button -->
                <a-button
                  type="primary"
                  size="small"
                  class="check-file-btn"
                  :disabled="!selectedSheet || tableData.length === 0"
                  @click="handleCheckFile"
                  :loading="checkingFile"
                  block
                >
                  <div class="btn-content">
                    <SearchOutlined />
                    <span>Preview & Validate File</span>
                    <div class="btn-subtext">
                      Check {{ tableData.length }} rows
                    </div>
                  </div>
                </a-button>
              </div>
            </a-col>
          </a-row>
        </div>
      </div>
    </a-card>

    <!-- Status Bar -->
    <div class="status-bar" v-if="fileList.length > 0">
      <div class="status-content">
        <div class="status-item">
          <CheckCircleOutlined
            v-if="selectedSheet"
            class="status-icon success"
          />
          <ClockCircleOutlined v-else class="status-icon waiting" />
          <span class="status-text">
            {{
              selectedSheet
                ? "File loaded successfully"
                : "Please select a worksheet"
            }}
          </span>
        </div>
        <div class="status-item">
          <DatabaseOutlined class="status-icon" />
          <span class="status-text">{{ tableData.length }} records ready</span>
        </div>
        <div class="status-item">
          <DollarOutlined class="status-icon" />
          <span class="status-text"
            >Total: {{ formatCurrency(totalAmount) }}</span
          >
        </div>
      </div>
    </div>

    <!-- Preview Modal -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="modalWidth"
      :footer="null"
      wrap-class-name="fullscreen-modal"
      @cancel="handleModalCancel"
      class="preview-modal"
    >
      <div class="modal-content">
        <!-- Action buttons in modal -->
        <div class="modal-actions">
          <div class="modal-actions-left">
            <a-button type="primary" @click="selectAll" size="small">
              <template #icon><CheckSquareOutlined /></template>
              Select All
            </a-button>
            <a-button @click="clearSelection" size="small" class="ml-2">
              <template #icon><ClearOutlined /></template>
              Clear Selection
            </a-button>
          </div>
          <div class="selection-info">
            <span class="selected-count">{{ selectedRows.length }}</span>
            <span class="selection-text"
              >of {{ tableData.length }} rows selected</span
            >
          </div>
        </div>

        <!-- Table in modal -->
        <div class="modal-table-container">
          <a-table
            :columns="columns"
            :data-source="tableData"
            :row-selection="{
              selectedRowKeys: selectedRowKeys,
              onChange: onSelectChange,
            }"
            :pagination="false"
            :scroll="{ x: 1500, y: tableHeight }"
            bordered
            size="small"
            class="modal-table"
          >
            <template #headerCell="{ column }">
              <div class="table-header-cell">
                {{ column.title }}
              </div>
            </template>
            <template #bodyCell="{ column, text }">
              <template v-if="column.key === 'Transfer_amount'">
                <div class="amount-cell">
                  {{ formatCurrency(text) }}
                </div>
              </template>
              <template v-else>
                <div class="table-cell">
                  {{ text }}
                </div>
              </template>
            </template>
          </a-table>
        </div>

        <!-- Modal footer with upload button -->
        <div class="modal-footer">
          <div class="footer-info">
            <div class="footer-summary">
              <div class="summary-item">
                <span class="summary-label">Selected Amount:</span>
                <span class="summary-value">
                  {{ formatCurrency(selectedTotalAmount) }}
                </span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Selected Rows:</span>
                <span class="summary-count">{{ selectedRows.length }}</span>
              </div>
            </div>
          </div>
          <div class="footer-actions">
            <a-button @click="handleModalCancel" size="small">
              Cancel
            </a-button>
            <a-button
              type="primary"
              @click="handleUpload"
              :disabled="selectedRows.length === 0"
              :loading="uploading"
              size="small"
              class="upload-confirm-btn"
            >
              <template #icon><UploadOutlined /></template>
              Upload ({{ selectedRows.length }} selected)
            </a-button>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- Modal Settings -->
    <a-modal
      v-model:open="settingsVisible"
      title="Settings"
      :width="800"
      :footer="null"
      class="settings-modal"
    >
      <div class="settings-container">
        <a-tabs v-model:activeKey="activeTab">
          <!-- Tab Debit Settings -->
          <a-tab-pane key="debit" tab="Debit Settings">
            <div class="settings-section">
              <div class="section-header">
                <h3>
                  <BankOutlined class="section-icon" />
                  Debit Branches
                </h3>
                <a-button
                  type="primary"
                  size="small"
                  @click="showAddDebitBranchModal"
                  class="add-btn"
                >
                  <template #icon><PlusOutlined /></template>
                  Add Branch
                </a-button>
              </div>

              <a-table
                :columns="debitBranchColumns"
                :data-source="debitBranches"
                size="small"
                :pagination="{ pageSize: 5 }"
                class="settings-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button
                        type="link"
                        size="small"
                        @click="editDebitBranch(record)"
                        class="edit-btn"
                      >
                        <EditOutlined />
                      </a-button>
                      <a-button
                        type="link"
                        size="small"
                        danger
                        @click="deleteDebitBranch(record.id)"
                        :disabled="record.isDefault"
                        class="delete-btn"
                      >
                        <DeleteOutlined />
                      </a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag
                      :color="record.isDefault ? 'green' : 'default'"
                      class="default-tag"
                      size="small"
                    >
                      {{ record.isDefault ? "Default" : "" }}
                    </a-tag>
                  </template>
                </template>
              </a-table>

              <div class="section-header mt-3">
                <h3>
                  <CreditCardOutlined class="section-icon" />
                  Debit Accounts
                </h3>
                <a-button
                  type="primary"
                  size="small"
                  @click="showAddDebitAccountModal"
                  class="add-btn"
                >
                  <template #icon><PlusOutlined /></template>
                  Add Account
                </a-button>
              </div>

              <a-table
                :columns="accountColumns"
                :data-source="debitAccounts"
                size="small"
                :pagination="{ pageSize: 5 }"
                class="settings-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button
                        type="link"
                        size="small"
                        @click="editDebitAccount(record)"
                        class="edit-btn"
                      >
                        <EditOutlined />
                      </a-button>
                      <a-button
                        type="link"
                        size="small"
                        danger
                        @click="deleteDebitAccount(record.id)"
                        :disabled="record.isDefault"
                        class="delete-btn"
                      >
                        <DeleteOutlined />
                      </a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag
                      :color="record.isDefault ? 'green' : 'default'"
                      class="default-tag"
                      size="small"
                    >
                      {{ record.isDefault ? "Default" : "" }}
                    </a-tag>
                  </template>
                </template>
              </a-table>
            </div>
          </a-tab-pane>

          <!-- Tab  Credit Settings -->
          <a-tab-pane key="credit" tab="Credit Settings">
            <div class="settings-section">
              <div class="section-header">
                <h3>
                  <BankOutlined class="section-icon" />
                  Credit Branches
                </h3>
                <a-button
                  type="primary"
                  size="small"
                  @click="showAddCreditBranchModal"
                  class="add-btn"
                >
                  <template #icon><PlusOutlined /></template>
                  Add Branch
                </a-button>
              </div>

              <a-table
                :columns="creditBranchColumns"
                :data-source="creditBranches"
                size="small"
                :pagination="{ pageSize: 5 }"
                class="settings-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button
                        type="link"
                        size="small"
                        @click="editCreditBranch(record)"
                        class="edit-btn"
                      >
                        <EditOutlined />
                      </a-button>
                      <a-button
                        type="link"
                        size="small"
                        danger
                        @click="deleteCreditBranch(record.id)"
                        :disabled="record.isDefault"
                        class="delete-btn"
                      >
                        <DeleteOutlined />
                      </a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag
                      :color="record.isDefault ? 'green' : 'default'"
                      class="default-tag"
                      size="small"
                    >
                      {{ record.isDefault ? "Default" : "" }}
                    </a-tag>
                  </template>
                </template>
              </a-table>

              <div class="section-header mt-3">
                <h3>
                  <CreditCardOutlined class="section-icon" />
                  Credit Accounts
                </h3>
                <a-button
                  type="primary"
                  size="small"
                  @click="showAddCreditAccountModal"
                  class="add-btn"
                >
                  <template #icon><PlusOutlined /></template>
                  Add Account
                </a-button>
              </div>

              <a-table
                :columns="accountColumns"
                :data-source="creditAccounts"
                size="small"
                :pagination="{ pageSize: 5 }"
                class="settings-table"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button
                        type="link"
                        size="small"
                        @click="editCreditAccount(record)"
                        class="edit-btn"
                      >
                        <EditOutlined />
                      </a-button>
                      <a-button
                        type="link"
                        size="small"
                        danger
                        @click="deleteCreditAccount(record.id)"
                        :disabled="record.isDefault"
                        class="delete-btn"
                      >
                        <DeleteOutlined />
                      </a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag
                      :color="record.isDefault ? 'green' : 'default'"
                      class="default-tag"
                      size="small"
                    >
                      {{ record.isDefault ? "Default" : "" }}
                    </a-tag>
                  </template>
                </template>
              </a-table>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>

    <!-- Modal Branch -->
    <a-modal
      v-model:open="branchModalVisible"
      :title="branchModalTitle"
      @ok="saveBranch"
      @cancel="closeBranchModal"
      class="branch-modal"
    >
      <a-form layout="vertical" :model="branchForm" ref="branchFormRef">
        <a-form-item
          label="Branch Value"
          name="value"
          :rules="[{ required: true, message: 'Please enter branch value' }]"
        >
          <div class="input-hint">Format: Code [ Branch Name</div>
          <a-input
            v-model:value="branchForm.value"
            placeholder="e.g., 010 [ LAO - VIET BANK HEAD OFFICE"
            size="small"
            class="modal-input"
          />
        </a-form-item>
        <a-form-item name="isDefault">
          <a-checkbox
            v-model:checked="branchForm.isDefault"
            class="default-checkbox"
          >
            Set as Default Branch
          </a-checkbox>
          <div class="checkbox-hint">
            This branch will be selected by default
          </div>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- Modal Account -->
    <a-modal
      v-model:open="accountModalVisible"
      :title="accountModalTitle"
      @ok="saveAccount"
      @cancel="closeAccountModal"
      class="account-modal"
    >
      <a-form layout="vertical" :model="accountForm" ref="accountFormRef">
        <a-form-item
          label="Account Number"
          name="accountNumber"
          :rules="[{ required: true, message: 'Please enter account number' }]"
        >
          <a-input
            v-model:value="accountForm.accountNumber"
            placeholder="e.g., 280701002"
            size="small"
            class="modal-input"
          />
        </a-form-item>
        <a-form-item name="isDefault">
          <a-checkbox
            v-model:checked="accountForm.isDefault"
            class="default-checkbox"
          >
            Set as Default Account
          </a-checkbox>
          <div class="checkbox-hint">
            This account will be selected by default
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, reactive } from "vue";
import {
  UploadOutlined,
  SettingOutlined,
  PlusOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  DollarOutlined,
  BankOutlined,
  GlobalOutlined,
  TagOutlined,
  CheckSquareOutlined,
  ClearOutlined,
  EditOutlined,
  DeleteOutlined,
  CreditCardOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import * as XLSX from "xlsx";
import { useBatchStore } from "../stores/uploadContact";
import { useAuthStore } from "../stores/auth";

// Form data
const form = ref({
  debitBranch: "",
  debitAccount: "",
  creditBranch: "",
  creditAccount: "",
  remittanceInfo: "",
});

// Initialize stores
const batchStore = useBatchStore();
const authStore = useAuthStore();

// Settings
const settingsVisible = ref(false);
const activeTab = ref("debit");

// Branch และ Account data
const debitBranches = ref([]);
const creditBranches = ref([]);
const debitAccounts = ref([]);
const creditAccounts = ref([]);

// Default values
const defaultDebitBranch = {
  id: 1,
  code: "010",
  name: "LAO - VIET BANK HEAD OFFICE",
  value: "010 [ LAO - VIET BANK HEAD OFFICE",
  label: "010 [ LAO - VIET BANK HEAD OFFICE",
  isDefault: true,
};

const defaultDebitAccount = {
  id: 1,
  accountNumber: "280701002",
  description: "intermediate payable Fund Transfers Module",
  isDefault: true,
};

const defaultCreditAccount = {
  id: 2,
  accountNumber: "01013030083608",
  description: "LVB.HO DEPOSIT IN BIDV",
  isDefault: true,
};

// File upload
const fileList = ref([]);
const sheets = ref([]);
const selectedSheet = ref(null);
const workbook = ref(null);
const checkingFile = ref(false);

// Table data
const tableData = ref([]);
const selectedRowKeys = ref([]);
const selectedRows = ref([]);

// Modal
const modalVisible = ref(false);
const uploading = ref(false);
const modalWidth = ref("100%");
const tableHeight = ref(400);

// Settings Modals
const branchModalVisible = ref(false);
const accountModalVisible = ref(false);
const branchFormRef = ref();
const accountFormRef = ref();

const totalRows = ref(0);

const branchForm = reactive({
  id: null,
  code: "",
  name: "",
  value: "",
  isDefault: false,
});

const accountForm = reactive({
  id: null,
  accountNumber: "",
  description: "",
  isDefault: false,
});

const isEditingBranch = ref(false);
const isEditingAccount = ref(false);
const currentBranchType = ref("debit");
const currentAccountType = ref("debit");

// Computed values
const rowsAmount = computed(() => tableData.value.length);
const totalAmount = computed(() => {
  return tableData.value.reduce(
    (sum, row) => sum + (parseFloat(row.Transfer_amount) || 0),
    0,
  );
});

const selectedTotalAmount = computed(() => {
  return selectedRows.value.reduce(
    (sum, row) => sum + (parseFloat(row.Transfer_amount) || 0),
    0,
  );
});

const modalTitle = computed(() => {
  return `File Preview - ${selectedSheet.value || "No Sheet"} (${rowsAmount.value} rows)`;
});

const branchModalTitle = computed(() => {
  return `${isEditingBranch.value ? "Edit" : "Add"} ${currentBranchType.value === "debit" ? "Debit" : "Credit"} Branch`;
});

const accountModalTitle = computed(() => {
  return `${isEditingAccount.value ? "Edit" : "Add"} ${currentAccountType.value === "debit" ? "Debit" : "Credit"} Account`;
});

// Get current user
const currentUser = computed(() => {
  // return authStore.user || JSON.parse(localStorage.getItem("user")) || {};
  const user = JSON.parse(localStorage.getItem('user')) || {}
  const username = `${user.EMPNAME || 'TELLER'}${user.BRN_CODE ? ' (' + user.BRN_CODE + ')' : ''}`
});

// Table columns สำหรับ settings
const debitBranchColumns = [
  { title: "Branch Value", dataIndex: "value", key: "value" },
  { title: "Default", key: "isDefault", width: 80 },
  { title: "Actions", key: "actions", width: 120 },
];

const creditBranchColumns = [
  { title: "Branch Value", dataIndex: "value", key: "value" },
  { title: "Default", key: "isDefault", width: 80 },
  { title: "Actions", key: "actions", width: 120 },
];

const accountColumns = [
  { title: "Account Number", dataIndex: "accountNumber", key: "accountNumber" },
  { title: "Default", key: "isDefault", width: 80 },
  { title: "Actions", key: "actions", width: 120 },
];

// Table columns สำหรับ file preview
const columns = [
  { title: "NO", dataIndex: "NO", key: "NO", width: 50, fixed: "left" },
  {
    title: "Sender Name",
    dataIndex: "Sender_name",
    key: "Sender_name",
    width: 120,
  },
  {
    title: "Sender Address",
    dataIndex: "Sender_address",
    key: "Sender_address",
    width: 120,
  },
  // เพิ่ม 3 columns ใหม่
  {
    title: "ID Type",
    dataIndex: "Sender_identity_type",
    key: "Sender_identity_type",
    width: 80,
  },
  {
    title: "ID Number",
    dataIndex: "Sender_identity_no",
    key: "Sender_identity_no",
    width: 100,
  },
  {
    title: "Date of Birth",
    dataIndex: "Sender_date_of_birth",
    key: "Sender_date_of_birth",
    width: 100,
  },
  {
    title: "Receiver Name",
    dataIndex: "Receiver_name",
    key: "Receiver_name",
    width: 120,
  },
  {
    title: "Receiver Address",
    dataIndex: "Receiver_address",
    key: "Receiver_address",
    width: 120,
  },
  {
    title: "Account No",
    dataIndex: "Account_no",
    key: "Account_no",
    width: 100,
  },
  {
    title: "Country Code",
    dataIndex: "Country_code",
    key: "Country_code",
    width: 70,
  },
  {
    title: "BIC Receiver",
    dataIndex: "BIC_Receiver",
    key: "BIC_Receiver",
    width: 100,
  },
  {
    title: "Transfer Amount",
    dataIndex: "Transfer_amount",
    key: "Transfer_amount",
    width: 110,
    align: "right",
  },
];

// Utility Functions
const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return "0.00 VND";
  const num = parseFloat(amount);
  return isNaN(num)
    ? "0.00 VND"
    : num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + " VND";
};

// Settings Functions
const showSettings = () => {
  loadSettingsFromStorage();
  settingsVisible.value = true;
};

const loadSettingsFromStorage = () => {
  const savedDebitBranches = localStorage.getItem("debitBranches");
  const savedCreditBranches = localStorage.getItem("creditBranches");
  const savedDebitAccounts = localStorage.getItem("debitAccounts");
  const savedCreditAccounts = localStorage.getItem("creditAccounts");

  if (!savedDebitBranches) {
    debitBranches.value = [defaultDebitBranch];
    saveDebitBranchesToStorage();
  } else {
    debitBranches.value = JSON.parse(savedDebitBranches);
  }

  if (!savedCreditBranches) {
    creditBranches.value = [defaultDebitBranch];
    saveCreditBranchesToStorage();
  } else {
    creditBranches.value = JSON.parse(savedCreditBranches);
  }

  if (!savedDebitAccounts) {
    debitAccounts.value = [defaultDebitAccount];
    saveDebitAccountsToStorage();
  } else {
    debitAccounts.value = JSON.parse(savedDebitAccounts);
  }

  if (!savedCreditAccounts) {
    creditAccounts.value = [defaultCreditAccount];
    saveCreditAccountsToStorage();
  } else {
    creditAccounts.value = JSON.parse(savedCreditAccounts);
  }

  // Set default values
  const defaultDebitBranchItem = debitBranches.value.find((b) => b.isDefault);
  const defaultDebitAccountItem = debitAccounts.value.find((a) => a.isDefault);
  const defaultCreditBranchItem = creditBranches.value.find((b) => b.isDefault);
  const defaultCreditAccountItem = creditAccounts.value.find(
    (a) => a.isDefault,
  );

  if (defaultDebitBranchItem)
    form.value.debitBranch = defaultDebitBranchItem.value;
  if (defaultDebitAccountItem)
    form.value.debitAccount = defaultDebitAccountItem.accountNumber;
  if (defaultCreditBranchItem)
    form.value.creditBranch = defaultCreditBranchItem.value;
  if (defaultCreditAccountItem)
    form.value.creditAccount = defaultCreditAccountItem.accountNumber;
};

const saveDebitBranchesToStorage = () => {
  localStorage.setItem("debitBranches", JSON.stringify(debitBranches.value));
};

const saveCreditBranchesToStorage = () => {
  localStorage.setItem("creditBranches", JSON.stringify(creditBranches.value));
};

const saveDebitAccountsToStorage = () => {
  localStorage.setItem("debitAccounts", JSON.stringify(debitAccounts.value));
};

const saveCreditAccountsToStorage = () => {
  localStorage.setItem("creditAccounts", JSON.stringify(creditAccounts.value));
};

// Branch functions
const showAddDebitBranchModal = () => {
  currentBranchType.value = "debit";
  isEditingBranch.value = false;
  resetBranchForm();
  branchModalVisible.value = true;
};

const showAddCreditBranchModal = () => {
  currentBranchType.value = "credit";
  isEditingBranch.value = false;
  resetBranchForm();
  branchModalVisible.value = true;
};

const editDebitBranch = (branch) => {
  currentBranchType.value = "debit";
  isEditingBranch.value = true;
  Object.assign(branchForm, branch);
  branchModalVisible.value = true;
};

const editCreditBranch = (branch) => {
  currentBranchType.value = "credit";
  isEditingBranch.value = true;
  Object.assign(branchForm, branch);
  branchModalVisible.value = true;
};

const saveBranch = async () => {
  try {
    await branchFormRef.value.validate();

    if (branchForm.isDefault) {
      if (currentBranchType.value === "debit") {
        debitBranches.value.forEach((b) => (b.isDefault = false));
      } else {
        creditBranches.value.forEach((b) => (b.isDefault = false));
      }
    }

    if (isEditingBranch.value) {
      if (currentBranchType.value === "debit") {
        const index = debitBranches.value.findIndex(
          (b) => b.id === branchForm.id,
        );
        if (index !== -1) {
          debitBranches.value[index] = {
            ...branchForm,
            label: branchForm.value,
          };
        }
        saveDebitBranchesToStorage();
      } else {
        const index = creditBranches.value.findIndex(
          (b) => b.id === branchForm.id,
        );
        if (index !== -1) {
          creditBranches.value[index] = {
            ...branchForm,
            label: branchForm.value,
          };
        }
        saveCreditBranchesToStorage();
      }
    } else {
      const newBranch = {
        id: Date.now(),
        ...branchForm,
        label: branchForm.value,
      };

      if (currentBranchType.value === "debit") {
        debitBranches.value.push(newBranch);
        saveDebitBranchesToStorage();
      } else {
        creditBranches.value.push(newBranch);
        saveCreditBranchesToStorage();
      }
    }

    message.success(
      `Branch ${isEditingBranch.value ? "updated" : "added"} successfully!`,
    );
    closeBranchModal();
    loadSettingsFromStorage();
  } catch (error) {
    console.error("Validation failed:", error);
  }
};

const deleteDebitBranch = (id) => {
  if (debitBranches.value.length <= 1) {
    message.error("Cannot delete the last branch!");
    return;
  }

  const branch = debitBranches.value.find((b) => b.id === id);
  if (branch?.isDefault) {
    message.error("Cannot delete default branch!");
    return;
  }

  debitBranches.value = debitBranches.value.filter((b) => b.id !== id);
  saveDebitBranchesToStorage();
  message.success("Branch deleted successfully!");
};

const deleteCreditBranch = (id) => {
  if (creditBranches.value.length <= 1) {
    message.error("Cannot delete the last branch!");
    return;
  }

  const branch = creditBranches.value.find((b) => b.id === id);
  if (branch?.isDefault) {
    message.error("Cannot delete default branch!");
    return;
  }

  creditBranches.value = creditBranches.value.filter((b) => b.id !== id);
  saveCreditBranchesToStorage();
  message.success("Branch deleted successfully!");
};

const closeBranchModal = () => {
  branchModalVisible.value = false;
  resetBranchForm();
};

const resetBranchForm = () => {
  branchForm.id = null;
  branchForm.code = "";
  branchForm.name = "";
  branchForm.value = "";
  branchForm.isDefault = false;
};

// Account functions
const showAddDebitAccountModal = () => {
  currentAccountType.value = "debit";
  isEditingAccount.value = false;
  resetAccountForm();
  accountModalVisible.value = true;
};

const showAddCreditAccountModal = () => {
  currentAccountType.value = "credit";
  isEditingAccount.value = false;
  resetAccountForm();
  accountModalVisible.value = true;
};

const editDebitAccount = (account) => {
  currentAccountType.value = "debit";
  isEditingAccount.value = true;
  Object.assign(accountForm, account);
  accountModalVisible.value = true;
};

const editCreditAccount = (account) => {
  currentAccountType.value = "credit";
  isEditingAccount.value = true;
  Object.assign(accountForm, account);
  accountModalVisible.value = true;
};

const saveAccount = async () => {
  try {
    await accountFormRef.value.validate();

    if (accountForm.isDefault) {
      if (currentAccountType.value === "debit") {
        debitAccounts.value.forEach((a) => (a.isDefault = false));
      } else {
        creditAccounts.value.forEach((a) => (a.isDefault = false));
      }
    }

    if (isEditingAccount.value) {
      if (currentAccountType.value === "debit") {
        const index = debitAccounts.value.findIndex(
          (a) => a.id === accountForm.id,
        );
        if (index !== -1) {
          debitAccounts.value[index] = accountForm;
        }
        saveDebitAccountsToStorage();
      } else {
        const index = creditAccounts.value.findIndex(
          (a) => a.id === accountForm.id,
        );
        if (index !== -1) {
          creditAccounts.value[index] = accountForm;
        }
        saveCreditAccountsToStorage();
      }
    } else {
      const newAccount = {
        id: Date.now(),
        ...accountForm,
      };

      if (currentAccountType.value === "debit") {
        debitAccounts.value.push(newAccount);
        saveDebitAccountsToStorage();
      } else {
        creditAccounts.value.push(newAccount);
        saveCreditAccountsToStorage();
      }
    }

    message.success(
      `Account ${isEditingAccount.value ? "updated" : "added"} successfully!`,
    );
    closeAccountModal();
    loadSettingsFromStorage();
  } catch (error) {
    console.error("Validation failed:", error);
  }
};

const deleteDebitAccount = (id) => {
  if (debitAccounts.value.length <= 1) {
    message.error("Cannot delete the last account!");
    return;
  }

  const account = debitAccounts.value.find((a) => a.id === id);
  if (account?.isDefault) {
    message.error("Cannot delete default account!");
    return;
  }

  debitAccounts.value = debitAccounts.value.filter((a) => a.id !== id);
  saveDebitAccountsToStorage();
  message.success("Account deleted successfully!");
};

const deleteCreditAccount = (id) => {
  if (creditAccounts.value.length <= 1) {
    message.error("Cannot delete the last account!");
    return;
  }

  const account = creditAccounts.value.find((a) => a.id === id);
  if (account?.isDefault) {
    message.error("Cannot delete default account!");
    return;
  }

  creditAccounts.value = creditAccounts.value.filter((a) => a.id !== id);
  saveCreditAccountsToStorage();
  message.success("Account deleted successfully!");
};

const closeAccountModal = () => {
  accountModalVisible.value = false;
  resetAccountForm();
};

const resetAccountForm = () => {
  accountForm.id = null;
  accountForm.accountNumber = "";
  accountForm.description = "";
  accountForm.isDefault = false;
};

// File handling functions
const beforeUpload = (file) => {
  const isExcel =
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel";
  if (!isExcel) {
    message.error("You can only upload Excel files!");
  }
  return false;
};

const handleFileChange = (info) => {
  if (info.fileList.length > 0) {
    const file = info.fileList[0].originFileObj;
    readExcelFile(file);
    message.success("File selected successfully!");
  } else {
    sheets.value = [];
    selectedSheet.value = null;
    tableData.value = [];
    selectedRowKeys.value = [];
    selectedRows.value = [];
  }
};

const readExcelFile = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      workbook.value = XLSX.read(data, { type: "array" });
      sheets.value = workbook.value.SheetNames;
      message.success("File loaded successfully! Please select a sheet.");
    } catch (error) {
      message.error(
        "Error reading file. Please make sure it is a valid Excel file.",
      );
      console.error("File read error:", error);
    }
  };
  reader.readAsArrayBuffer(file);
};

const handleSheetChange = (sheetName) => {
  if (!workbook.value) return;

  try {
    const worksheet = workbook.value.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    tableData.value = jsonData.map((row, index) => ({
      key: index,
      NO: index + 1,
      // Ensure all fields exist with fallbacks
      Sender_name: row.Sender_name || row["Sender name"] || "",
      Sender_address: row.Sender_address || row["Sender address"] || "",
      // เพิ่มฟิลด์ใหม่
      Sender_identity_type: 
        row.Sender_identity_type || 
        row["Sender identity type"] || 
        row["Sender Identity Type"] ||
        "",
      Sender_identity_no: 
        row.Sender_identity_no || 
        row["Sender identity no"] || 
        row["Sender Identity No"] ||
        "",
      Sender_date_of_birth: 
        row.Sender_date_of_birth || 
        row["Sender date of birth"] || 
        row["Sender Date of Birth"] ||
        "",
      Receiver_name: row.Receiver_name || row["Receiver name"] || "",
      Receiver_address: row.Receiver_address || row["Receiver address"] || "",
      Account_no: row.Account_no || row["Account no"] || row.AccountNo || "",
      BIC_Receiver: row.BIC_Receiver || row["BIC Receiver"] || "",
      Country_code: row.Country_code || row["Country code"] || "",
      Transfer_amount: row.Transfer_amount || row["Transfer amount"] || 0,
    }));

    selectedRowKeys.value = [];
    selectedRows.value = [];

    message.success(
      `Loaded ${tableData.value.length} rows from sheet: ${sheetName}`,
    );
  } catch (error) {
    message.error("Error reading sheet data. Please check the file format.");
    console.error("Sheet read error:", error);
  }
};

const handleCheckFile = async () => {
  if (tableData.value.length === 0) {
    message.warning("Please select a sheet first!");
    return;
  }

  checkingFile.value = true;

  try {
    if (
      !form.value.debitBranch ||
      !form.value.debitAccount ||
      !form.value.creditBranch ||
      !form.value.creditAccount
    ) {
      message.warning(
        "Please fill in all required fields before checking file.",
      );
      return;
    }

    const windowHeight = window.innerHeight;
    const modalHeaderHeight = 55;
    const modalFooterHeight = 53;
    const modalActionsHeight = 50;
    const padding = 32;

    tableHeight.value =
      windowHeight -
      modalHeaderHeight -
      modalFooterHeight -
      modalActionsHeight -
      padding -
      100;

    modalVisible.value = true;
  } finally {
    checkingFile.value = false;
  }
};

// Selection handling
const onSelectChange = (keys, rows) => {
  selectedRowKeys.value = keys;
  selectedRows.value = rows;
};

const selectAll = () => {
  selectedRowKeys.value = tableData.value.map((row) => row.key);
  selectedRows.value = [...tableData.value];
  message.info(`Selected all ${tableData.value.length} rows`);
};

const clearSelection = () => {
  selectedRowKeys.value = [];
  selectedRows.value = [];
  message.info("Selection cleared");
};

const handleModalCancel = () => {
  modalVisible.value = false;
};

const handleUpload = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    message.error("Please select at least one record to upload.");
    return;
  }

  try {
    uploading.value = true;

    const user = JSON.parse(localStorage.getItem('user')) || {}
    const username = `${user.EMPNAME || 'TELLER'}${user.BRN_CODE ? ' (' + user.BRN_CODE + ')' : ''}`
    
    const uploadData = {
      selectedRows: selectedRows.value,
      totalAmount: totalAmount.value,
      totalRows: totalRows.value,
      totalSelected: selectedRows.value.length,
      createBy: username,
      debitBranch: form.value.debitBranch,
      debitAccount: form.value.debitAccount,
      creditBranch: form.value.creditBranch,
      creditAccount: form.value.creditAccount,
      remittanceInfo: form.value.remittanceInfo
    };

    console.log("Uploading data:", uploadData);
    
    // Call store upload method
    await batchStore.uploadContact(uploadData);
    
    // Show success message
    message.success(`Successfully uploaded ${selectedRows.value.length} records!`);
    
    // Close the modal
    modalVisible.value = false;
    
    // Reset selection
    selectedRowKeys.value = [];
    selectedRows.value = [];
    
    // Optional: Clear file data
    // fileList.value = [];
    // sheets.value = [];
    // selectedSheet.value = null;
    // tableData.value = [];
    
  } catch (error) {
    console.error("Upload failed:", error);
    message.error("Upload failed: " + (error.message || "Unknown error"));
  } finally {
    uploading.value = false;
  }
};

// Responsive modal width
const updateModalWidth = () => {
  modalWidth.value = "100%";
};

onMounted(() => {
  loadSettingsFromStorage();
  updateModalWidth();
  window.addEventListener("resize", updateModalWidth);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateModalWidth);
});
</script>

<style scoped>
.upload-container {
  /* max-width: 1000px; */
  margin: 0 auto;
  padding: 16px;
}

.main-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8e8e8;
}

.form-container {
  padding: 20px;
}

.settings-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.settings-btn {
  background: #0a146e;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 16px;
  height: 32px;
  font-size: 13px;
  font-weight: 500;
}

.settings-btn:hover {
  background: #1a2ba5;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.2);
}

/* Form Sections */
.form-section {
  background: #ffffff;
  border-radius: 10px;
  padding: 20px;
  border: 1px solid #e8e8e8;
  height: 100%;
  transition: all 0.2s ease;
}

.form-section:hover {
  border-color: #0a146e;
  box-shadow: 0 2px 10px rgba(10, 20, 110, 0.1);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-icon {
  width: 36px;
  height: 36px;
  background: #0a146e;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.section-title {
  flex: 1;
}

.section-title h3 {
  margin: 0 0 4px 0;
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.section-badge {
  background: #f0f5ff;
  color: #0a146e;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  display: inline-block;
}

/* Form Items */
.compact-form {
  margin-top: 0;
}

.form-item {
  margin-bottom: 16px;
}

.form-item :deep(.ant-form-item-label) {
  padding-bottom: 4px;
}

.form-item :deep(.ant-form-item-label > label) {
  font-size: 12px;
  font-weight: 600;
  color: #333;
  height: auto;
}

.input-hint {
  font-size: 11px;
  color: #666;
  margin-bottom: 4px;
  display: block;
}

/* Inputs and Selects */
.disabled-input {
  background: #fafafa;
  border-radius: 6px;
}

.disabled-input :deep(.ant-input) {
  color: #666;
  cursor: not-allowed;
  background: transparent;
  font-size: 13px;
}

.disabled-input :deep(.ant-input-prefix) {
  color: #999;
  margin-right: 6px;
}

.custom-select {
  width: 100%;
}

.custom-select :deep(.ant-select-selector) {
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  padding: 3px 11px;
  font-size: 13px;
  min-height: 32px;
}

.custom-select :deep(.ant-select-selector:hover) {
  border-color: #0a146e;
}

.custom-select :deep(.ant-select-arrow) {
  color: #666;
}

.option-content {
  padding: 6px 0;
  font-size: 13px;
}

.option-main {
  font-weight: 500;
  color: #333;
}

.option-hint {
  font-size: 11px;
  color: #666;
  margin-top: 2px;
}

/* Control Section */
.control-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.upload-section {
  background: #fafafa;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e8e8e8;
}

.upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.upload-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.file-format {
  font-size: 11px;
  color: #666;
  background: #f0f0f0;
  padding: 3px 8px;
  border-radius: 4px;
}

.file-upload {
  width: 100%;
}

.upload-btn {
  width: 100%;
  height: 80px;
  border: 2px dashed #d9d9d9;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #666;
}

.upload-btn :deep(.anticon) {
  font-size: 24px;
  color: #0a146e;
}

.upload-btn :deep(span) {
  font-size: 13px;
  font-weight: 500;
}

.upload-btn:hover {
  border-color: #0a146e;
  background: #f8f9ff;
}

.sheet-select {
  margin-top: 16px;
}

/* Action Section */
.action-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-card {
  background: #f8f9ff;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e8e8e8;
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.summary-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.summary-badge {
  background: #0a146e;
  color: white;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
}

.summary-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 12px;
  color: #666;
}

.summary-value {
  font-size: 16px;
  font-weight: 700;
  color: #10b981;
}

.summary-currency {
  font-size: 12px;
  font-weight: 600;
  color: #0a146e;
  background: #f0f5ff;
  padding: 3px 8px;
  border-radius: 4px;
}

.remittance-section {
  margin-top: 4px;
}

.remittance-textarea :deep(textarea) {
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  resize: vertical;
  font-size: 13px;
  padding: 8px 12px;
}

.remittance-textarea :deep(textarea:focus) {
  border-color: #0a146e;
  box-shadow: 0 0 0 2px rgba(10, 20, 110, 0.1);
}

.check-file-btn {
  height: 40px;
  border-radius: 6px;
  background: #0a146e;
  border: none;
  font-weight: 600;
  margin-top: 8px;
}

.check-file-btn:hover:not(:disabled) {
  background: #1a2ba5;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.2);
}

.check-file-btn:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-content :deep(.anticon) {
  font-size: 14px;
}

.btn-content span {
  font-size: 13px;
}

.btn-subtext {
  font-size: 11px;
  font-weight: 400;
  opacity: 0.8;
  margin-left: 4px;
}

/* Status Bar */
.status-bar {
  margin-top: 16px;
  background: white;
  border-radius: 8px;
  padding: 12px 20px;
  border: 1px solid #e8e8e8;
  animation: slideUp 0.2s ease-out;
}

.status-content {
  display: flex;
  align-items: center;
  gap: 24px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-icon {
  font-size: 14px;
}

.status-icon.success {
  color: #10b981;
}

.status-icon.waiting {
  color: #f59e0b;
}

.status-text {
  font-size: 13px;
  color: #333;
  font-weight: 500;
}

/* Modal Styles */
.preview-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
}

.preview-modal :deep(.ant-modal-header) {
  background: #0a146e;
  color: white;
  border-radius: 0;
  padding: 16px 24px;
}

.preview-modal :deep(.ant-modal-title) {
  color: white;
  font-weight: 600;
  font-size: 16px;
}

.modal-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 120px);
  max-height: 80vh;
}

.modal-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.modal-actions-left {
  display: flex;
  gap: 8px;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.selected-count {
  background: #0a146e;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 12px;
}

.selection-text {
  color: #333;
  font-size: 13px;
}

.modal-table-container {
  flex: 1;
  overflow: auto;
  margin-bottom: 12px;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
}

.modal-table {
  height: 100%;
}

.modal-table :deep(.ant-table-container) {
  height: 100%;
}

.modal-table :deep(.ant-table-body) {
  overflow-y: auto !important;
}

.table-header-cell {
  font-weight: 600;
  color: #333;
  background: #fafafa;
  padding: 8px;
  font-size: 12px;
}

.table-cell {
  padding: 4px 8px;
  font-size: 12px;
  line-height: 1.4;
}

.amount-cell {
  text-align: right;
  font-weight: 500;
  color: #10b981;
  padding: 4px 8px;
  font-size: 12px;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
}

.footer-info {
  flex: 1;
}

.footer-summary {
  display: flex;
  gap: 16px;
  align-items: center;
}

.summary-label {
  color: #666;
  font-size: 13px;
}

.summary-value {
  font-weight: 600;
  color: #10b981;
  font-size: 15px;
}

.summary-count {
  background: #0a146e;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 12px;
}

.footer-actions {
  display: flex;
  gap: 8px;
}

.upload-confirm-btn {
  background: #0a146e;
  border: none;
  border-radius: 6px;
  padding: 0 16px;
  font-size: 13px;
}

.upload-confirm-btn:hover:not(:disabled) {
  background: #1a2ba5;
}

/* Settings Modal */
.settings-modal :deep(.ant-modal-content) {
  border-radius: 12px;
}

.settings-container {
  max-height: 500px;
  overflow-y: auto;
}

.settings-section {
  padding: 12px 0;
}

.settings-section .section-header {
  padding: 0;
  border-bottom: none;
  margin-bottom: 16px;
  align-items: center;
}

.settings-section .section-header h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
  margin: 0;
  flex: 1;
}

.settings-section .section-icon {
  width: 24px;
  height: 24px;
  font-size: 14px;
  background: #0a146e;
  color: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn {
  border-radius: 6px;
  padding: 0 12px;
  height: 28px;
  font-size: 12px;
  background: #0a146e;
  border: none;
}

.settings-table :deep(.ant-table) {
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  font-size: 12px;
}

.settings-table :deep(.ant-table-thead > tr > th) {
  background: #fafafa;
  font-weight: 600;
  padding: 8px 12px;
  font-size: 12px;
}

.settings-table :deep(.ant-table-tbody > tr > td) {
  padding: 8px 12px;
}

.edit-btn {
  color: #0a146e;
  padding: 0;
  height: auto;
  font-size: 12px;
}

.delete-btn {
  color: #ef4444;
  padding: 0;
  height: auto;
  font-size: 12px;
}

.delete-btn:disabled {
  color: #d9d9d9;
  cursor: not-allowed;
}

.default-tag {
  border-radius: 4px;
  padding: 1px 6px;
  font-size: 11px;
  margin: 0;
}

/* Branch and Account Modals */
.branch-modal :deep(.ant-modal-content),
.account-modal :deep(.ant-modal-content) {
  border-radius: 12px;
}

.modal-input {
  border-radius: 6px;
  padding: 6px 11px;
  font-size: 13px;
}

.default-checkbox {
  margin-right: 8px;
}

.checkbox-hint {
  font-size: 11px;
  color: #888;
  margin-top: 4px;
  margin-left: 24px;
}

/* Animations */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-bar {
  animation: slideUp 0.2s ease-out;
}

/* Responsive Design */
@media (max-width: 768px) {
  .upload-container {
    padding: 12px;
  }

  .form-container {
    padding: 16px;
  }

  .settings-header {
    margin-bottom: 16px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding-bottom: 12px;
    margin-bottom: 16px;
  }

  .status-content {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .modal-actions {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .modal-footer {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .footer-summary {
    flex-direction: column;
    gap: 8px;
  }

  .footer-actions {
    width: 100%;
  }

  .footer-actions button {
    flex: 1;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>