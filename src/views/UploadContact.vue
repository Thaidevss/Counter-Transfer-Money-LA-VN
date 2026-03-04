<template>
  <div class="upload-container">
    <!-- Header Bar -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="7" width="20" height="14" rx="2"/>
            <path d="M16 7V5a2 2 0 0 0-4 0v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
          </svg>
        </div>
        <div>
          <div class="page-title">Batch Transfer Upload</div>
          <div class="page-subtitle">International Wire Transfer — OS30 Module</div>
        </div>
      </div>
      <div class="header-right">
        <button class="settings-btn" @click="showSettings">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          Settings
        </button>
      </div>
    </div>

    <!-- Main Card -->
    <a-card class="main-card" :bordered="false">
      <div class="form-container">

        <!-- Two Column Layout -->
        <a-row :gutter="20">
          <!-- Left Column - Debit Information -->
          <a-col :span="12">
            <div class="form-section debit-section">
              <div class="section-stripe debit-stripe"></div>
              <div class="section-header">
                <div class="section-label debit-label">DEBIT</div>
                <div class="section-title-text">Source Account</div>
                <div class="section-tag">Ordering Party</div>
              </div>

              <a-form layout="vertical" class="compact-form">
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Product</span></template>
                      <div class="static-field">
                        <span class="static-icon">
                          <TagOutlined />
                        </span>
                        <span class="static-value">OS30</span>
                        <span class="static-badge">Fixed</span>
                      </div>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Currency</span></template>
                      <div class="static-field">
                        <span class="static-icon"><DollarOutlined /></span>
                        <span class="static-value">VND</span>
                        <span class="currency-dot vnd"></span>
                      </div>
                    </a-form-item>
                  </a-col>
                </a-row>

                <a-form-item class="form-item" required>
                  <template #label><span class="field-label">Debit Branch <span class="required-star">*</span></span></template>
                  <a-select
                    v-model:value="form.debitBranch"
                    placeholder="Select Branch"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option v-for="branch in debitBranches" :key="branch.id" :value="branch.value">
                      <div class="option-content">
                        <div class="option-main">{{ branch.label }}</div>
                        <div class="option-hint" v-if="branch.isDefault">Default</div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <a-form-item class="form-item" required>
                  <template #label><span class="field-label">Debit GL Account <span class="required-star">*</span></span></template>
                  <a-select
                    v-model:value="form.debitAccount"
                    placeholder="Select Account"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option v-for="account in debitAccounts" :key="account.id" :value="account.accountNumber">
                      <div class="option-content">
                        <div class="option-main">{{ account.accountNumber }}</div>
                        <div class="option-hint" v-if="account.description">{{ account.description }}</div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Ordering BIC</span></template>
                      <div class="static-field mono">
                        <span class="static-icon"><BankOutlined /></span>
                        <span class="static-value">LAOVLALAXXX</span>
                      </div>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Country</span></template>
                      <div class="static-field">
                        <span class="country-flag">🇱🇦</span>
                        <span class="static-value">LA — Lao PDR</span>
                      </div>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
          </a-col>

          <!-- Right Column - Credit Information -->
          <a-col :span="12">
            <div class="form-section credit-section">
              <div class="section-stripe credit-stripe"></div>
              <div class="section-header">
                <div class="section-label credit-label">CREDIT</div>
                <div class="section-title-text">Destination Account</div>
                <div class="section-tag">Beneficiary</div>
              </div>

              <a-form layout="vertical" class="compact-form">
                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Currency</span></template>
                      <div class="static-field">
                        <span class="static-icon"><DollarOutlined /></span>
                        <span class="static-value">VND</span>
                        <span class="currency-dot vnd"></span>
                      </div>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item class="form-item" required>
                      <template #label><span class="field-label">Credit Branch <span class="required-star">*</span></span></template>
                      <a-select
                        v-model:value="form.creditBranch"
                        placeholder="Select Branch"
                        show-search
                        class="custom-select"
                        size="small"
                      >
                        <a-select-option v-for="branch in creditBranches" :key="branch.id" :value="branch.value">
                          <div class="option-content">
                            <div class="option-main">{{ branch.label }}</div>
                            <div class="option-hint" v-if="branch.isDefault">Default</div>
                          </div>
                        </a-select-option>
                      </a-select>
                    </a-form-item>
                  </a-col>
                </a-row>

                <a-form-item class="form-item" required>
                  <template #label><span class="field-label">Credit Account <span class="required-star">*</span></span></template>
                  <a-select
                    v-model:value="form.creditAccount"
                    placeholder="Select Account"
                    show-search
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option v-for="account in creditAccounts" :key="account.id" :value="account.accountNumber">
                      <div class="option-content">
                        <div class="option-main">{{ account.accountNumber }}</div>
                        <div class="option-hint" v-if="account.description">{{ account.description }}</div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <a-row :gutter="12">
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Receiving BIC</span></template>
                      <div class="static-field mono">
                        <span class="static-icon"><BankOutlined /></span>
                        <span class="static-value">BIDVVNVXXXX</span>
                      </div>
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item class="form-item">
                      <template #label><span class="field-label">Country</span></template>
                      <div class="static-field">
                        <span class="country-flag">🇻🇳</span>
                        <span class="static-value">VN — Vietnam</span>
                      </div>
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
            </div>
          </a-col>
        </a-row>

        <!-- Transfer Arrow Divider -->
        <div class="transfer-arrow">
          <div class="arrow-line"></div>
          <div class="arrow-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
            <span>SWIFT TRANSFER</span>
          </div>
          <div class="arrow-line"></div>
        </div>

        <!-- Bottom Section: Upload + Summary + Action -->
        <a-row :gutter="20" class="bottom-row">
          <!-- File Upload -->
          <a-col :span="10">
            <div class="panel upload-panel">
              <div class="panel-header">
                <span class="panel-title">File Import</span>
                <span class="panel-tag">.xlsx / .xls</span>
              </div>

              <a-form layout="vertical">
                <a-form-item required>
                  <template #label><span class="field-label">Excel File <span class="required-star">*</span></span></template>
                  <a-upload
                    v-model:file-list="fileList"
                    :before-upload="beforeUpload"
                    :max-count="1"
                    accept=".xlsx,.xls"
                    @change="handleFileChange"
                    class="file-upload"
                  >
                    <div class="upload-dropzone">
                      <div class="upload-icon-wrap">
                        <UploadOutlined />
                      </div>
                      <div class="upload-text">Drop file or click to browse</div>
                      <div class="upload-subtext">Supports .xlsx and .xls formats</div>
                    </div>
                  </a-upload>
                </a-form-item>

                <a-form-item v-if="sheets.length > 0" required>
                  <template #label><span class="field-label">Worksheet <span class="required-star">*</span></span></template>
                  <a-select
                    v-model:value="selectedSheet"
                    placeholder="Select worksheet"
                    @change="handleSheetChange"
                    class="custom-select"
                    size="small"
                  >
                    <a-select-option v-for="sheet in sheets" :key="sheet" :value="sheet">
                      <div class="option-content">
                        <div class="option-main">{{ sheet }}</div>
                        <div class="option-hint">Worksheet</div>
                      </div>
                    </a-select-option>
                  </a-select>
                </a-form-item>

                <a-form-item required>
                  <template #label><span class="field-label">Remittance Information <span class="required-star">*</span></span></template>
                  <a-textarea
                    v-model:value="form.remittanceInfo"
                    :rows="3"
                    placeholder="Enter remittance / payment details..."
                    size="small"
                    class="remittance-textarea"
                    :maxlength="200"
                    show-count
                  />
                </a-form-item>
              </a-form>
            </div>
          </a-col>

          <!-- Summary + Action -->
          <a-col :span="14">
            <div class="panel summary-panel">
              <div class="panel-header">
                <span class="panel-title">Transaction Summary</span>
                <span class="live-badge" v-if="tableData.length > 0">
                  <span class="live-dot"></span>
                  LIVE
                </span>
              </div>

              <div class="summary-grid">
                <div class="summary-metric">
                  <div class="metric-label">TOTAL RECORDS</div>
                  <div class="metric-value large">{{ tableData.length }}</div>
                  <div class="metric-sub">rows loaded</div>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-metric center">
                  <div class="metric-label">TOTAL AMOUNT</div>
                  <div class="metric-value amount">{{ formatAmountShort(totalAmount) }}</div>
                  <div class="metric-sub">{{ formatCurrencyFull(totalAmount) }}</div>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-metric">
                  <div class="metric-label">CURRENCY</div>
                  <div class="metric-value currency-val">VND</div>
                  <div class="metric-sub">Vietnamese Đồng</div>
                </div>
              </div>

              <!-- Routing Info -->
              <div class="routing-info">
                <div class="routing-row">
                  <span class="routing-label">Route</span>
                  <span class="routing-path">
                    <span class="route-node">LAOVLALAXXX</span>
                    <span class="route-arrow">→</span>
                    <span class="route-node">BIDVVNVXXXX</span>
                  </span>
                </div>
                <div class="routing-row">
                  <span class="routing-label">Channel</span>
                  <span class="routing-value">SWIFT International Wire</span>
                </div>
                <div class="routing-row">
                  <span class="routing-label">Module</span>
                  <span class="routing-value">OS30 — Outward Remittance</span>
                </div>
              </div>

              <!-- CTA Button -->
              <button
                class="cta-btn"
                :class="{ disabled: !selectedSheet || tableData.length === 0 }"
                :disabled="!selectedSheet || tableData.length === 0"
                @click="handleCheckFile"
              >
                <span class="cta-icon" v-if="!checkingFile">
                  <SearchOutlined />
                </span>
                <span class="cta-spinner" v-else>⟳</span>
                <span class="cta-text">
                  <span class="cta-main">Preview & Validate</span>
                  <span class="cta-sub">{{ tableData.length > 0 ? tableData.length + ' records ready' : 'Upload file to continue' }}</span>
                </span>
                <span class="cta-arrow">→</span>
              </button>
            </div>
          </a-col>
        </a-row>
      </div>
    </a-card>

    <!-- Status Bar -->
    <transition name="slide-up">
      <div class="status-bar" v-if="fileList.length > 0">
        <div class="status-indicator" :class="selectedSheet ? 'success' : 'pending'">
          <span class="status-dot"></span>
          {{ selectedSheet ? "File loaded — Ready to validate" : "Waiting for worksheet selection" }}
        </div>
        <div class="status-metrics">
          <span class="status-chip">
            <DatabaseOutlined /> {{ tableData.length }} records
          </span>
          <span class="status-chip gold">
            <DollarOutlined /> {{ formatCurrency(totalAmount) }}
          </span>
        </div>
      </div>
    </transition>

    <!-- ==================== PREVIEW MODAL ==================== -->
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
        <div class="modal-actions">
          <div class="modal-actions-left">
            <a-button type="primary" @click="selectAll" size="small" class="modal-btn-primary">
              <template #icon><CheckSquareOutlined /></template>
              Select All
            </a-button>
            <a-button @click="clearSelection" size="small" class="modal-btn-default ml-2">
              <template #icon><ClearOutlined /></template>
              Clear
            </a-button>
          </div>
          <div class="selection-info">
            <span class="selected-count">{{ selectedRows.length }}</span>
            <span class="selection-text">of {{ tableData.length }} rows selected</span>
          </div>
        </div>

        <div class="modal-table-container">
          <a-table
            :columns="columns"
            :data-source="tableData"
            :row-selection="{ selectedRowKeys, onChange: onSelectChange }"
            :pagination="false"
            :scroll="{ x: 1500, y: tableHeight }"
            bordered
            size="small"
            class="modal-table"
          >
            <template #bodyCell="{ column, text }">
              <template v-if="column.key === 'Transfer_amount'">
                <div class="amount-cell">{{ formatCurrency(text) }}</div>
              </template>
              <template v-else>
                <div class="table-cell">{{ text }}</div>
              </template>
            </template>
          </a-table>
        </div>

        <div class="modal-footer">
          <div class="footer-summary">
            <div class="footer-metric">
              <span class="footer-label">Selected Amount</span>
              <span class="footer-value">{{ formatCurrency(selectedTotalAmount) }}</span>
            </div>
            <div class="footer-metric">
              <span class="footer-label">Selected Rows</span>
              <span class="footer-count">{{ selectedRows.length }}</span>
            </div>
          </div>
          <div class="footer-actions">
            <a-button @click="handleModalCancel" size="small" class="modal-btn-default">Cancel</a-button>
            <a-button
              type="primary"
              @click="handleUpload"
              :disabled="selectedRows.length === 0"
              :loading="uploading"
              size="small"
              class="modal-btn-upload"
            >
              <template #icon><UploadOutlined /></template>
              Upload {{ selectedRows.length > 0 ? '(' + selectedRows.length + ')' : '' }}
            </a-button>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- ==================== SETTINGS MODAL ==================== -->
    <a-modal
      v-model:open="settingsVisible"
      title="Configuration Settings"
      :width="800"
      :footer="null"
      class="settings-modal"
    >
      <div class="settings-container">
        <a-tabs v-model:activeKey="activeTab">
          <a-tab-pane key="debit" tab="Debit Settings">
            <div class="settings-section">
              <div class="settings-sub-header">
                <span>Debit Branches</span>
                <a-button type="primary" size="small" @click="showAddDebitBranchModal" class="add-btn">
                  <template #icon><PlusOutlined /></template> Add Branch
                </a-button>
              </div>
              <a-table :columns="debitBranchColumns" :data-source="debitBranches" size="small" :pagination="{ pageSize: 5 }" class="settings-table">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button type="link" size="small" @click="editDebitBranch(record)" class="edit-btn"><EditOutlined /></a-button>
                      <a-button type="link" size="small" danger @click="deleteDebitBranch(record.id)" :disabled="record.isDefault" class="delete-btn"><DeleteOutlined /></a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag :color="record.isDefault ? 'blue' : 'default'" size="small">{{ record.isDefault ? 'Default' : '' }}</a-tag>
                  </template>
                </template>
              </a-table>

              <div class="settings-sub-header mt-3">
                <span>Debit Accounts</span>
                <a-button type="primary" size="small" @click="showAddDebitAccountModal" class="add-btn">
                  <template #icon><PlusOutlined /></template> Add Account
                </a-button>
              </div>
              <a-table :columns="accountColumns" :data-source="debitAccounts" size="small" :pagination="{ pageSize: 5 }" class="settings-table">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button type="link" size="small" @click="editDebitAccount(record)" class="edit-btn"><EditOutlined /></a-button>
                      <a-button type="link" size="small" danger @click="deleteDebitAccount(record.id)" :disabled="record.isDefault" class="delete-btn"><DeleteOutlined /></a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag :color="record.isDefault ? 'blue' : 'default'" size="small">{{ record.isDefault ? 'Default' : '' }}</a-tag>
                  </template>
                </template>
              </a-table>
            </div>
          </a-tab-pane>

          <a-tab-pane key="credit" tab="Credit Settings">
            <div class="settings-section">
              <div class="settings-sub-header">
                <span>Credit Branches</span>
                <a-button type="primary" size="small" @click="showAddCreditBranchModal" class="add-btn">
                  <template #icon><PlusOutlined /></template> Add Branch
                </a-button>
              </div>
              <a-table :columns="creditBranchColumns" :data-source="creditBranches" size="small" :pagination="{ pageSize: 5 }" class="settings-table">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button type="link" size="small" @click="editCreditBranch(record)" class="edit-btn"><EditOutlined /></a-button>
                      <a-button type="link" size="small" danger @click="deleteCreditBranch(record.id)" :disabled="record.isDefault" class="delete-btn"><DeleteOutlined /></a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag :color="record.isDefault ? 'blue' : 'default'" size="small">{{ record.isDefault ? 'Default' : '' }}</a-tag>
                  </template>
                </template>
              </a-table>

              <div class="settings-sub-header mt-3">
                <span>Credit Accounts</span>
                <a-button type="primary" size="small" @click="showAddCreditAccountModal" class="add-btn">
                  <template #icon><PlusOutlined /></template> Add Account
                </a-button>
              </div>
              <a-table :columns="accountColumns" :data-source="creditAccounts" size="small" :pagination="{ pageSize: 5 }" class="settings-table">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'actions'">
                    <a-space size="small">
                      <a-button type="link" size="small" @click="editCreditAccount(record)" class="edit-btn"><EditOutlined /></a-button>
                      <a-button type="link" size="small" danger @click="deleteCreditAccount(record.id)" :disabled="record.isDefault" class="delete-btn"><DeleteOutlined /></a-button>
                    </a-space>
                  </template>
                  <template v-if="column.key === 'isDefault'">
                    <a-tag :color="record.isDefault ? 'blue' : 'default'" size="small">{{ record.isDefault ? 'Default' : '' }}</a-tag>
                  </template>
                </template>
              </a-table>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>

    <!-- Branch Modal -->
    <a-modal v-model:open="branchModalVisible" :title="branchModalTitle" @ok="saveBranch" @cancel="closeBranchModal" class="field-modal">
      <a-form layout="vertical" :model="branchForm" ref="branchFormRef">
        <a-form-item label="Branch Value" name="value" :rules="[{ required: true, message: 'Please enter branch value' }]">
          <div class="input-hint">Format: Code [ Branch Name</div>
          <a-input v-model:value="branchForm.value" placeholder="e.g., 010 [ LAO - VIET BANK HEAD OFFICE" size="small" />
        </a-form-item>
        <a-form-item name="isDefault">
          <a-checkbox v-model:checked="branchForm.isDefault">Set as Default Branch</a-checkbox>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- Account Modal -->
    <a-modal v-model:open="accountModalVisible" :title="accountModalTitle" @ok="saveAccount" @cancel="closeAccountModal" class="field-modal">
      <a-form layout="vertical" :model="accountForm" ref="accountFormRef">
        <a-form-item label="Account Number" name="accountNumber" :rules="[{ required: true, message: 'Please enter account number' }]">
          <a-input v-model:value="accountForm.accountNumber" placeholder="e.g., 280701002" size="small" />
        </a-form-item>
        <a-form-item name="isDefault">
          <a-checkbox v-model:checked="accountForm.isDefault">Set as Default Account</a-checkbox>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, reactive } from "vue";
import {
  UploadOutlined, SettingOutlined, PlusOutlined, SearchOutlined,
  CheckCircleOutlined, ClockCircleOutlined, DatabaseOutlined,
  DollarOutlined, BankOutlined, GlobalOutlined, TagOutlined,
  CheckSquareOutlined, ClearOutlined, EditOutlined, DeleteOutlined,
  CreditCardOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import * as XLSX from "xlsx";
import { useBatchStore } from "../stores/uploadContact";
import { useAuthStore } from "../stores/auth";

const form = ref({ debitBranch: "", debitAccount: "", creditBranch: "", creditAccount: "", remittanceInfo: "" });
const batchStore = useBatchStore();
const authStore = useAuthStore();

const settingsVisible = ref(false);
const activeTab = ref("debit");
const debitBranches = ref([]);
const creditBranches = ref([]);
const debitAccounts = ref([]);
const creditAccounts = ref([]);

const defaultDebitBranch = { id: 1, code: "010", name: "LAO - VIET BANK HEAD OFFICE", value: "010 [ LAO - VIET BANK HEAD OFFICE", label: "010 [ LAO - VIET BANK HEAD OFFICE", isDefault: true };
const defaultDebitAccount = { id: 1, accountNumber: "280701002", description: "intermediate payable Fund Transfers Module", isDefault: true };
const defaultCreditAccount = { id: 2, accountNumber: "01013030083608", description: "LVB.HO DEPOSIT IN BIDV", isDefault: true };

const fileList = ref([]);
const sheets = ref([]);
const selectedSheet = ref(null);
const workbook = ref(null);
const checkingFile = ref(false);
const tableData = ref([]);
const selectedRowKeys = ref([]);
const selectedRows = ref([]);
const modalVisible = ref(false);
const uploading = ref(false);
const modalWidth = ref("100%");
const tableHeight = ref(400);
const branchModalVisible = ref(false);
const accountModalVisible = ref(false);
const branchFormRef = ref();
const accountFormRef = ref();
const totalRows = ref(0);

const branchForm = reactive({ id: null, code: "", name: "", value: "", isDefault: false });
const accountForm = reactive({ id: null, accountNumber: "", description: "", isDefault: false });
const isEditingBranch = ref(false);
const isEditingAccount = ref(false);
const currentBranchType = ref("debit");
const currentAccountType = ref("debit");

const rowsAmount = computed(() => tableData.value.length);
const totalAmount = computed(() => tableData.value.reduce((sum, row) => sum + (parseFloat(row.Transfer_amount) || 0), 0));
const selectedTotalAmount = computed(() => selectedRows.value.reduce((sum, row) => sum + (parseFloat(row.Transfer_amount) || 0), 0));
const modalTitle = computed(() => `Preview — ${selectedSheet.value || "No Sheet"} (${rowsAmount.value} rows)`);
const branchModalTitle = computed(() => `${isEditingBranch.value ? "Edit" : "Add"} ${currentBranchType.value === "debit" ? "Debit" : "Credit"} Branch`);
const accountModalTitle = computed(() => `${isEditingAccount.value ? "Edit" : "Add"} ${currentAccountType.value === "debit" ? "Debit" : "Credit"} Account`);

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return "0.00 VND";
  const num = parseFloat(amount);
  return isNaN(num) ? "0.00 VND" : num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " VND";
};

const formatAmountShort = (amount) => {
  if (!amount) return "0";
  if (amount >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(2) + "B";
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(2) + "M";
  if (amount >= 1_000) return (amount / 1_000).toFixed(1) + "K";
  return amount.toLocaleString();
};

const formatCurrencyFull = (amount) => {
  if (!amount) return "0.00 VND";
  return parseFloat(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " VND";
};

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

const columns = [
  { title: "NO", dataIndex: "NO", key: "NO", width: 50, fixed: "left" },
  { title: "Sender Name", dataIndex: "Sender_name", key: "Sender_name", width: 120 },
  { title: "Sender Address", dataIndex: "Sender_address", key: "Sender_address", width: 120 },
  { title: "ID Type", dataIndex: "Sender_identity_type", key: "Sender_identity_type", width: 80 },
  { title: "Sender No", dataIndex: "Sender_identity_no", key: "Sender_identity_no", width: 100 },
  { title: "Date of Birth", dataIndex: "Sender_date_of_birth", key: "Sender_date_of_birth", width: 100 },
  { title: "Receiver Name", dataIndex: "Receiver_name", key: "Receiver_name", width: 120 },
  { title: "Receiver Address", dataIndex: "Receiver_address", key: "Receiver_address", width: 120 },
  { title: "Account No", dataIndex: "Account_no", key: "Account_no", width: 100 },
  { title: "Country Code", dataIndex: "Country_code", key: "Country_code", width: 70 },
  { title: "BIC Receiver", dataIndex: "BIC_Receiver", key: "BIC_Receiver", width: 100 },
  { title: "Transfer Amount", dataIndex: "Transfer_amount", key: "Transfer_amount", width: 110, align: "right" },
];

const showSettings = () => { loadSettingsFromStorage(); settingsVisible.value = true; };

const loadSettingsFromStorage = () => {
  const savedDebitBranches = localStorage.getItem("debitBranches");
  const savedCreditBranches = localStorage.getItem("creditBranches");
  const savedDebitAccounts = localStorage.getItem("debitAccounts");
  const savedCreditAccounts = localStorage.getItem("creditAccounts");

  if (!savedDebitBranches) { debitBranches.value = [defaultDebitBranch]; saveDebitBranchesToStorage(); }
  else debitBranches.value = JSON.parse(savedDebitBranches);

  if (!savedCreditBranches) { creditBranches.value = [defaultDebitBranch]; saveCreditBranchesToStorage(); }
  else creditBranches.value = JSON.parse(savedCreditBranches);

  if (!savedDebitAccounts) { debitAccounts.value = [defaultDebitAccount]; saveDebitAccountsToStorage(); }
  else debitAccounts.value = JSON.parse(savedDebitAccounts);

  if (!savedCreditAccounts) { creditAccounts.value = [defaultCreditAccount]; saveCreditAccountsToStorage(); }
  else creditAccounts.value = JSON.parse(savedCreditAccounts);

  const ddb = debitBranches.value.find(b => b.isDefault);
  const dda = debitAccounts.value.find(a => a.isDefault);
  const dcb = creditBranches.value.find(b => b.isDefault);
  const dca = creditAccounts.value.find(a => a.isDefault);

  if (ddb) form.value.debitBranch = ddb.value;
  if (dda) form.value.debitAccount = dda.accountNumber;
  if (dcb) form.value.creditBranch = dcb.value;
  if (dca) form.value.creditAccount = dca.accountNumber;
};

const saveDebitBranchesToStorage = () => localStorage.setItem("debitBranches", JSON.stringify(debitBranches.value));
const saveCreditBranchesToStorage = () => localStorage.setItem("creditBranches", JSON.stringify(creditBranches.value));
const saveDebitAccountsToStorage = () => localStorage.setItem("debitAccounts", JSON.stringify(debitAccounts.value));
const saveCreditAccountsToStorage = () => localStorage.setItem("creditAccounts", JSON.stringify(creditAccounts.value));

const showAddDebitBranchModal = () => { currentBranchType.value = "debit"; isEditingBranch.value = false; resetBranchForm(); branchModalVisible.value = true; };
const showAddCreditBranchModal = () => { currentBranchType.value = "credit"; isEditingBranch.value = false; resetBranchForm(); branchModalVisible.value = true; };
const editDebitBranch = (branch) => { currentBranchType.value = "debit"; isEditingBranch.value = true; Object.assign(branchForm, branch); branchModalVisible.value = true; };
const editCreditBranch = (branch) => { currentBranchType.value = "credit"; isEditingBranch.value = true; Object.assign(branchForm, branch); branchModalVisible.value = true; };

const saveBranch = async () => {
  try {
    await branchFormRef.value.validate();
    if (branchForm.isDefault) {
      if (currentBranchType.value === "debit") debitBranches.value.forEach(b => b.isDefault = false);
      else creditBranches.value.forEach(b => b.isDefault = false);
    }
    if (isEditingBranch.value) {
      if (currentBranchType.value === "debit") { const idx = debitBranches.value.findIndex(b => b.id === branchForm.id); if (idx !== -1) debitBranches.value[idx] = { ...branchForm, label: branchForm.value }; saveDebitBranchesToStorage(); }
      else { const idx = creditBranches.value.findIndex(b => b.id === branchForm.id); if (idx !== -1) creditBranches.value[idx] = { ...branchForm, label: branchForm.value }; saveCreditBranchesToStorage(); }
    } else {
      const nb = { id: Date.now(), ...branchForm, label: branchForm.value };
      if (currentBranchType.value === "debit") { debitBranches.value.push(nb); saveDebitBranchesToStorage(); }
      else { creditBranches.value.push(nb); saveCreditBranchesToStorage(); }
    }
    message.success(`Branch ${isEditingBranch.value ? "updated" : "added"} successfully!`);
    closeBranchModal(); loadSettingsFromStorage();
  } catch (e) { console.error(e); }
};

const deleteDebitBranch = (id) => {
  if (debitBranches.value.length <= 1) { message.error("Cannot delete the last branch!"); return; }
  if (debitBranches.value.find(b => b.id === id)?.isDefault) { message.error("Cannot delete default branch!"); return; }
  debitBranches.value = debitBranches.value.filter(b => b.id !== id); saveDebitBranchesToStorage(); message.success("Branch deleted!");
};
const deleteCreditBranch = (id) => {
  if (creditBranches.value.length <= 1) { message.error("Cannot delete the last branch!"); return; }
  if (creditBranches.value.find(b => b.id === id)?.isDefault) { message.error("Cannot delete default branch!"); return; }
  creditBranches.value = creditBranches.value.filter(b => b.id !== id); saveCreditBranchesToStorage(); message.success("Branch deleted!");
};
const closeBranchModal = () => { branchModalVisible.value = false; resetBranchForm(); };
const resetBranchForm = () => { branchForm.id = null; branchForm.code = ""; branchForm.name = ""; branchForm.value = ""; branchForm.isDefault = false; };

const showAddDebitAccountModal = () => { currentAccountType.value = "debit"; isEditingAccount.value = false; resetAccountForm(); accountModalVisible.value = true; };
const showAddCreditAccountModal = () => { currentAccountType.value = "credit"; isEditingAccount.value = false; resetAccountForm(); accountModalVisible.value = true; };
const editDebitAccount = (account) => { currentAccountType.value = "debit"; isEditingAccount.value = true; Object.assign(accountForm, account); accountModalVisible.value = true; };
const editCreditAccount = (account) => { currentAccountType.value = "credit"; isEditingAccount.value = true; Object.assign(accountForm, account); accountModalVisible.value = true; };

const saveAccount = async () => {
  try {
    await accountFormRef.value.validate();
    if (accountForm.isDefault) {
      if (currentAccountType.value === "debit") debitAccounts.value.forEach(a => a.isDefault = false);
      else creditAccounts.value.forEach(a => a.isDefault = false);
    }
    if (isEditingAccount.value) {
      if (currentAccountType.value === "debit") { const idx = debitAccounts.value.findIndex(a => a.id === accountForm.id); if (idx !== -1) debitAccounts.value[idx] = { ...accountForm }; saveDebitAccountsToStorage(); }
      else { const idx = creditAccounts.value.findIndex(a => a.id === accountForm.id); if (idx !== -1) creditAccounts.value[idx] = { ...accountForm }; saveCreditAccountsToStorage(); }
    } else {
      const na = { id: Date.now(), ...accountForm };
      if (currentAccountType.value === "debit") { debitAccounts.value.push(na); saveDebitAccountsToStorage(); }
      else { creditAccounts.value.push(na); saveCreditAccountsToStorage(); }
    }
    message.success(`Account ${isEditingAccount.value ? "updated" : "added"} successfully!`);
    closeAccountModal(); loadSettingsFromStorage();
  } catch (e) { console.error(e); }
};

const deleteDebitAccount = (id) => {
  if (debitAccounts.value.length <= 1) { message.error("Cannot delete the last account!"); return; }
  if (debitAccounts.value.find(a => a.id === id)?.isDefault) { message.error("Cannot delete default account!"); return; }
  debitAccounts.value = debitAccounts.value.filter(a => a.id !== id); saveDebitAccountsToStorage(); message.success("Account deleted!");
};
const deleteCreditAccount = (id) => {
  if (creditAccounts.value.length <= 1) { message.error("Cannot delete the last account!"); return; }
  if (creditAccounts.value.find(a => a.id === id)?.isDefault) { message.error("Cannot delete default account!"); return; }
  creditAccounts.value = creditAccounts.value.filter(a => a.id !== id); saveCreditAccountsToStorage(); message.success("Account deleted!");
};
const closeAccountModal = () => { accountModalVisible.value = false; resetAccountForm(); };
const resetAccountForm = () => { accountForm.id = null; accountForm.accountNumber = ""; accountForm.description = ""; accountForm.isDefault = false; };

const beforeUpload = (file) => {
  const isExcel = file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || file.type === "application/vnd.ms-excel";
  if (!isExcel) message.error("Only Excel files are supported!");
  return false;
};

const handleFileChange = (info) => {
  if (info.fileList.length > 0) { readExcelFile(info.fileList[0].originFileObj); message.success("File selected!"); }
  else { sheets.value = []; selectedSheet.value = null; tableData.value = []; selectedRowKeys.value = []; selectedRows.value = []; }
};

const readExcelFile = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      workbook.value = XLSX.read(data, { type: "array" });
      sheets.value = workbook.value.SheetNames;
      message.success("File parsed — select a worksheet.");
    } catch (err) { message.error("Error reading file."); console.error(err); }
  };
  reader.readAsArrayBuffer(file);
};

const handleSheetChange = (sheetName) => {
  if (!workbook.value) return;
  try {
    const ws = workbook.value.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(ws);
    tableData.value = jsonData.map((row, index) => ({
      key: index, NO: index + 1,
      Sender_name: row.Sender_name || row["Sender name"] || "",
      Sender_address: row.Sender_address || row["Sender address"] || "",
      Sender_identity_type: row.Sender_identity_type || row["Sender identity type"] || row["Sender Identity Type"] || "",
      Sender_identity_no: row.Sender_identity_no || row["Sender identity no"] || row["Sender Identity No"] || "",
      Sender_date_of_birth: row.Sender_date_of_birth || row["Sender date of birth"] || row["Sender Date of Birth"] || "",
      Receiver_name: row.Receiver_name || row["Receiver name"] || "",
      Receiver_address: row.Receiver_address || row["Receiver address"] || "",
      Account_no: row.Account_no || row["Account no"] || row.AccountNo || "",
      BIC_Receiver: row.BIC_Receiver || row["BIC Receiver"] || "",
      Country_code: row.Country_code || row["Country code"] || "",
      Transfer_amount: row.Transfer_amount || row["Transfer amount"] || 0,
    }));
    selectedRowKeys.value = []; selectedRows.value = [];
    message.success(`${tableData.value.length} rows loaded from "${sheetName}"`);
  } catch (err) { message.error("Error reading sheet."); console.error(err); }
};

const handleCheckFile = async () => {
  if (tableData.value.length === 0) { message.warning("Select a worksheet first!"); return; }
  checkingFile.value = true;
  try {
    if (!form.value.debitBranch || !form.value.debitAccount || !form.value.creditBranch || !form.value.creditAccount) {
      message.warning("Please complete all required fields."); return;
    }
    tableHeight.value = window.innerHeight - 55 - 53 - 50 - 32 - 100;
    modalVisible.value = true;
  } finally { checkingFile.value = false; }
};

const onSelectChange = (keys, rows) => { selectedRowKeys.value = keys; selectedRows.value = rows; };
const selectAll = () => { selectedRowKeys.value = tableData.value.map(r => r.key); selectedRows.value = [...tableData.value]; message.info(`Selected all ${tableData.value.length} rows`); };
const clearSelection = () => { selectedRowKeys.value = []; selectedRows.value = []; message.info("Selection cleared"); };
const handleModalCancel = () => { modalVisible.value = false; };

const handleUpload = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) { message.error("Select at least one record."); return; }
  try {
    uploading.value = true;
    const user = JSON.parse(localStorage.getItem("user")) || {};
    const username = `${user.EMPNAME || "TELLER"}${user.BRN_CODE ? " (" + user.BRN_CODE + ")" : ""}`;
    const uploadData = {
      selectedRows: selectedRows.value, totalAmount: totalAmount.value, totalRows: totalRows.value,
      totalSelected: selectedRows.value.length, createBy: username,
      debitBranch: form.value.debitBranch, debitAccount: form.value.debitAccount,
      creditBranch: form.value.creditBranch, creditAccount: form.value.creditAccount,
      remittanceInfo: form.value.remittanceInfo,
    };
    await batchStore.uploadContact(uploadData);
    message.success(`Successfully uploaded ${selectedRows.value.length} records!`);
    modalVisible.value = false; selectedRowKeys.value = []; selectedRows.value = [];
  } catch (err) { console.error(err); message.error("Upload failed: " + (err.message || "Unknown error")); }
  finally { uploading.value = false; }
};

const updateModalWidth = () => { modalWidth.value = "100%"; };
onMounted(() => { loadSettingsFromStorage(); updateModalWidth(); window.addEventListener("resize", updateModalWidth); });
onUnmounted(() => { window.removeEventListener("resize", updateModalWidth); });
</script>

<style scoped>
/* ============================================
   CSS VARIABLES — Professional Banking Theme
   ============================================ */
:root {
  --navy-900: #0c1426;
  --navy-800: #112240;
  --navy-700: #1a3358;
  --navy-600: #1e3a6e;
  --navy-500: #2a5298;
  --gold-400: #c9a84c;
  --gold-300: #d4b96a;
  --gold-200: #e8d49a;
  --teal-500: #0d9488;
  --teal-400: #14b8a6;
  --slate-100: #f1f5f9;
  --slate-200: #e2e8f0;
  --slate-300: #cbd5e1;
  --slate-500: #64748b;
  --slate-700: #334155;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --text-muted: #94a3b8;
  --green-500: #10b981;
  --red-500: #ef4444;
  --border: #e2e8f0;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
  --shadow-lg: 0 10px 40px rgba(0,0,0,0.12);
  --radius: 10px;
  --radius-sm: 6px;
}

/* ============================================
   GLOBAL CONTAINER
   ============================================ */
.upload-container {
  margin: 0 auto;
  padding: 0 16px 16px;
  font-family: 'DM Sans', 'Helvetica Neue', sans-serif;
  background: #f8fafc;
  min-height: 100vh;
}

/* ============================================
   PAGE HEADER
   ============================================ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
  background-color: #059669;
  padding: 16px;
  border-radius: 10px;
  color: white;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-icon {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, #112240 0%, #1e3a6e 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c9a84c;
  box-shadow: 0 2px 8px rgba(17,34,64,0.3);
  flex-shrink: 0;
}

.page-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.3px;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
  margin-top: 2px;
  letter-spacing: 0.3px;
}

.settings-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  background: rgb(5, 44, 102);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
  border-radius: 5px;
}
.settings-btn:hover {
  border-color: #112240;
  color: #112240;
  background: #f8fafc;
  box-shadow: var(--shadow-sm);
}

/* ============================================
   MAIN CARD
   ============================================ */
.main-card {
  border-radius: 14px !important;
  border: 1px solid var(--border) !important;
  box-shadow: var(--shadow-md) !important;
  background: white !important;
}

.main-card :deep(.ant-card-body) {
  padding: 0 !important;
}

.form-container {
  padding: 24px;
}

/* ============================================
   FORM SECTIONS — Debit / Credit
   ============================================ */
.form-section {
  border-radius: var(--radius);
  border: 1.5px solid var(--border);
  padding: 20px;
  position: relative;
  overflow: hidden;
  height: 100%;
  background: white;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-section:hover {
  box-shadow: var(--shadow-sm);
}

.debit-section { border-top: 3px solid #112240; }
.credit-section { border-top: 3px solid #c9a84c; }

.section-stripe {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
}
.debit-stripe { background: linear-gradient(90deg, #112240, #2a5298); }
.credit-stripe { background: linear-gradient(90deg, #c9a84c, #e8d49a); }

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--slate-100);
}

.section-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  padding: 4px 8px;
  border-radius: 4px;
}
.debit-label { background: #eef1f8; color: #112240; }
.credit-label { background: #fdf8ec; color: #9a7520; }

.section-title-text {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  flex: 1;
}

.section-tag {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  background: var(--slate-100);
  padding: 3px 8px;
  border-radius: 4px;
}

/* ============================================
   FORM FIELDS
   ============================================ */
.field-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.2px;
  text-transform: uppercase;
}

.required-star {
  color: var(--red-500);
  margin-left: 2px;
}

.form-item {
  margin-bottom: 14px !important;
}

.form-item :deep(.ant-form-item-label) {
  padding-bottom: 5px !important;
}

.form-item :deep(.ant-form-item-label > label) {
  height: auto !important;
}

/* Static Field Display */
.static-field {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  background: var(--slate-100);
  border: 1px solid var(--slate-200);
  border-radius: var(--radius-sm);
  font-size: 13px;
  height: 32px;
}

.static-field.mono .static-value {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 12px;
  letter-spacing: 0.5px;
}

.static-icon {
  color: var(--text-muted);
  font-size: 12px;
  flex-shrink: 0;
}

.static-value {
  font-weight: 600;
  color: var(--text-primary);
  flex: 1;
  font-size: 13px;
}

.static-badge {
  font-size: 10px;
  color: var(--text-muted);
  background: white;
  padding: 1px 6px;
  border-radius: 3px;
  border: 1px solid var(--slate-200);
  font-weight: 600;
}

.currency-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.currency-dot.vnd { background: #10b981; }

.country-flag {
  font-size: 14px;
  line-height: 1;
}

/* Custom Select Override */
.custom-select :deep(.ant-select-selector) {
  border-radius: var(--radius-sm) !important;
  border: 1.5px solid var(--border) !important;
  font-size: 13px !important;
  height: 32px !important;
  padding: 0 11px !important;
  transition: border-color 0.15s !important;
}
.custom-select :deep(.ant-select-selector:hover) {
  border-color: #112240 !important;
}
.custom-select :deep(.ant-select-focused .ant-select-selector) {
  border-color: #112240 !important;
  box-shadow: 0 0 0 2px rgba(17,34,64,0.1) !important;
}

.option-content { padding: 4px 0; }
.option-main { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.option-hint { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

/* ============================================
   TRANSFER ARROW
   ============================================ */
.transfer-arrow {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 20px 0;
}

.arrow-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--slate-200), transparent);
}

.arrow-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: white;
  border: 1.5px solid var(--border);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 1px;
  white-space: nowrap;
  box-shadow: var(--shadow-sm);
}

/* ============================================
   BOTTOM PANELS
   ============================================ */
.bottom-row { margin-top: 4px; }

.panel {
  border-radius: var(--radius);
  border: 1.5px solid var(--border);
  padding: 20px;
  background: rgb(238, 237, 233);
  height: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--slate-100);
}

.panel-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.2px;
  text-transform: uppercase;
}

.panel-tag {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--slate-100);
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: 500;
  font-family: monospace;
}

/* Upload Dropzone */
.upload-panel .file-upload { width: 100%; }
.upload-panel .file-upload :deep(.ant-upload) { width: 100%; }

.upload-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  border-radius: 10px;
  border: 1px dashed;
  border-radius: var(--radius-sm);
  background: var(--slate-100);
  cursor: pointer;
  transition: all 0.15s ease;
  text-align: center;
  gap: 6px;
}
.upload-dropzone:hover {
  border-color: #112240;
  background: #eef1f8;
}

.upload-icon-wrap {
  width: 36px;
  height: 36px;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  color: #112240;
  font-size: 16px;
}

.upload-text {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.upload-subtext {
  font-size: 11px;
  color: var(--text-muted);
}

/* Remittance Textarea */
.remittance-textarea :deep(textarea) {
  border: 1.5px solid var(--border) !important;
  border-radius: 10px;
  font-size: 13px !important;
  resize: vertical;
  padding: 8px 12px !important;
  transition: border-color 0.15s;
  font-family: inherit;
}
.remittance-textarea :deep(textarea:focus) {
  border-color: #112240 !important;
  box-shadow: 0 0 0 2px rgba(17,34,64,0.1) !important;
}

/* ============================================
   SUMMARY PANEL
   ============================================ */
.summary-panel {
  border-top: 3px solid #112240;
  display: flex;
  flex-direction: column;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 800;
  color: var(--green-500);
  letter-spacing: 1px;
}
.live-dot {
  width: 6px;
  height: 6px;
  background: var(--green-500);
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.8); }
}

.summary-grid {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 16px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  margin-bottom: 16px;
}

.summary-metric {
  flex: 1;
  text-align: left;
  padding: 0 16px;
}
.summary-metric:first-child { padding-left: 8px; }
.summary-metric:last-child { padding-right: 8px; }

.summary-divider {
  width: 1px;
  height: 40px;
  background: var(--border);
  flex-shrink: 0;
}

.metric-label {
  font-size: 9.5px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 1.2px;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1;
  letter-spacing: -1px;
}

.metric-value.amount {
  color: #112240;
  font-size: 22px;
}

.metric-value.currency-val {
  font-size: 22px;
  color: var(--gold-400);
  font-family: 'JetBrains Mono', monospace;
}

.metric-sub {
  font-size: 10px;
  color: var(--text-muted);
  margin-top: 3px;
  font-weight: 500;
}

/* Routing Info */
.routing-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  background: var(--slate-100);
  border-radius: var(--radius-sm);
  margin-bottom: 16px;
  border: 1px solid var(--border);
}

.routing-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.routing-label {
  width: 60px;
  font-size: 10px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.8px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.routing-path {
  display: flex;
  align-items: center;
  gap: 8px;
}

.route-node {
  background: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  color: #112240;
  border: 1px solid var(--border);
}

.route-arrow {
  color: var(--gold-400);
  font-weight: 700;
}

.routing-value {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

/* CTA Button */
.cta-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #112240 0%, #1e3a6e 100%);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: auto;
  font-family: inherit;
}

.cta-btn:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(17,34,64,0.35);
  background: linear-gradient(135deg, #1a3358 0%, #2a4a8a 100%);
}

.cta-btn.disabled {
  background: var(--slate-200);
  cursor: not-allowed;
  transform: none;
}

.cta-icon, .cta-spinner {
  width: 32px;
  height: 32px;
  background: rgba(201,168,76,0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  color: #c9a84c;
  flex-shrink: 0;
  animation-timing-function: linear;
}

.cta-spinner {
  font-size: 18px;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.cta-btn.disabled .cta-icon {
  background: rgba(0,0,0,0.05);
  color: var(--slate-500);
}

.cta-text {
  flex: 1;
  text-align: left;
}

.cta-main {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: white;
  line-height: 1.2;
}
.cta-btn.disabled .cta-main { color: var(--slate-500); }

.cta-sub {
  display: block;
  font-size: 11px;
  color: rgba(255,255,255,0.6);
  margin-top: 1px;
  font-weight: 500;
}
.cta-btn.disabled .cta-sub { color: var(--text-muted); }

.cta-arrow {
  color: #c9a84c;
  font-size: 18px;
  font-weight: 700;
  transition: transform 0.2s;
}
.cta-btn:hover:not(.disabled) .cta-arrow { transform: translateX(4px); }
.cta-btn.disabled .cta-arrow { color: var(--slate-400); }

/* ============================================
   STATUS BAR
   ============================================ */
.status-bar {
  margin-top: 12px;
  padding: 10px 20px;
  background: white;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow-sm);
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.status-indicator.success .status-dot { background: var(--green-500); box-shadow: 0 0 0 3px rgba(16,185,129,0.2); }
.status-indicator.pending .status-dot { background: #f59e0b; box-shadow: 0 0 0 3px rgba(245,158,11,0.2); }
.status-indicator.success { color: #059669; }
.status-indicator.pending { color: #d97706; }

.status-metrics {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-chip {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 4px 10px;
  background: var(--slate-100);
  border-radius: 4px;
  border: 1px solid var(--border);
}
.status-chip.gold { color: #9a7520; background: #fdf8ec; border-color: #e8d49a; }

/* ============================================
   TRANSITIONS
   ============================================ */
.slide-up-enter-active { animation: slideUp 0.25s ease-out; }
.slide-up-leave-active { animation: slideUp 0.2s ease-in reverse; }
@keyframes slideUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ============================================
   MODAL STYLES
   ============================================ */
.preview-modal :deep(.ant-modal-content) {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}
.preview-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #112240 0%, #1e3a6e 100%);
  padding: 16px 24px;
  border-radius: 0;
}
.preview-modal :deep(.ant-modal-title) {
  color: white;
  font-weight: 700;
  font-size: 15px;
}
.preview-modal :deep(.ant-modal-close) {
  color: rgba(255,255,255,0.7);
}

.modal-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 120px);
  max-height: 80vh;
  padding: 16px;
}

.modal-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.modal-actions-left { display: flex; gap: 8px; }

.selection-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.selected-count {
  background: #112240;
  color: white;
  min-width: 28px;
  height: 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  padding: 0 8px;
}

.selection-text { color: var(--text-secondary); }

.modal-btn-primary {
  background: #112240 !important;
  border: none !important;
  border-radius: 5px !important;
}

.modal-btn-default {
  border-radius: 5px !important;
  border: 1.5px solid var(--border) !important;
  font-weight: 600 !important;
}

.modal-table-container {
  flex: 1;
  overflow: auto;
  border-radius: 6px;
  border: 1px solid var(--border);
  margin-bottom: 12px;
}

.amount-cell {
  text-align: right;
  font-weight: 700;
  color: var(--green-500);
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
}

.table-cell {
  font-size: 12px;
  color: var(--text-primary);
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0 0;
  border-top: 1px solid var(--border);
}

.footer-summary {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-metric {
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 600;
}

.footer-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--green-500);
}

.footer-count {
  background: #112240;
  color: white;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
}

.footer-actions { display: flex; gap: 8px; align-items: center; }

.modal-btn-upload {
  background: #112240 !important;
  border: none !important;
  border-radius: 5px !important;
  font-weight: 600 !important;
}

/* ============================================
   SETTINGS MODAL
   ============================================ */
.settings-modal :deep(.ant-modal-content) { border-radius: 12px; }
.settings-modal :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) { color: #112240 !important; }
.settings-modal :deep(.ant-tabs-ink-bar) { background: #112240 !important; }

.settings-container { max-height: 500px; overflow-y: auto; }
.settings-section { padding: 8px 0; }

.settings-sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  margin-top: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}

.add-btn {
  background: #112240 !important;
  border: none !important;
  border-radius: 5px !important;
  font-size: 12px !important;
}

.settings-table :deep(.ant-table) {
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--border);
  font-size: 12px;
}
.settings-table :deep(.ant-table-thead > tr > th) {
  background: #f8fafc;
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--text-muted);
  padding: 8px 12px;
}
.settings-table :deep(.ant-table-tbody > tr > td) { padding: 8px 12px; }

.edit-btn { color: #112240 !important; padding: 0 !important; font-size: 12px !important; }
.delete-btn { padding: 0 !important; font-size: 12px !important; }

/* ============================================
   FIELD MODAL
   ============================================ */
.field-modal :deep(.ant-modal-content) { border-radius: 12px; }
.input-hint { font-size: 11px; color: var(--text-muted); margin-bottom: 4px; }

/* ============================================
   SCROLLBAR
   ============================================ */
::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: var(--slate-100); border-radius: 3px; }
::-webkit-scrollbar-thumb { background: var(--slate-300); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--slate-500); }

/* ============================================
   RESPONSIVE
   ============================================ */
@media (max-width: 768px) {
  .upload-container { padding: 12px; }
  .form-container { padding: 16px; }
  .page-header { flex-direction: column; align-items: flex-start; gap: 12px; }
  .status-bar { flex-direction: column; gap: 10px; align-items: flex-start; }
  .modal-footer { flex-direction: column; gap: 12px; align-items: stretch; }
  .footer-actions { width: 100%; }
  .footer-actions button { flex: 1; }
  .transfer-arrow { display: none; }
  .summary-grid { flex-direction: column; gap: 12px; }
  .summary-divider { width: 100%; height: 1px; }
}
</style>