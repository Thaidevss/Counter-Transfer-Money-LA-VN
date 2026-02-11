<template>
  <div class="step3-container">
    <a-form
      layout="vertical"
      :model="formState"
      @finish="handleSubmit"
      class="transfer-form"
    >
      <!-- Header Section -->
      <div class="header-section">
        <div class="step-indicator">
          <span class="step-number">3</span>
          <span class="step-text">{{ $t('step3.title') }}</span>
        </div>
        <h2 class="page-title">
          {{ $t(`step3.pageTitle.${mode}`) }}
        </h2>
        <p class="page-subtitle">
          {{ $t(`step3.pageSubtitle.${mode}`) }}
        </p>
      </div>

      <!-- Sender Account Information (จาก Step 0) -->
      <!-- <a-card v-if="senderAccount" class="sender-account-card" :bordered="false">
        <template #title>
          <div class="section-header">
            <bank-outlined class="section-icon" />
            <span>Sender Account Information</span>
          </div>
        </template>
        
        <div class="account-info-grid">
          <div class="info-item">
            <span class="info-label">Account Number:</span>
            <span class="info-value">{{ senderAccount.ACC_FCC }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Account Name:</span>
            <span class="info-value">{{ step0CustomerInfo?.FULLNAME || senderAccount.FULLNAME }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Currency:</span>
            <span class="info-value">{{ senderAccount.CCY }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Available Balance:</span>
            <span class="info-value">{{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">CIF:</span>
            <span class="info-value">{{ step0CustomerInfo?.CIF_FCC || step0Data.value.cif }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Status:</span>
            <a-tag :color="getAccountStatusColor(senderAccount.AC_STATUS)" class="status-tag">
              {{ formatAccountStatus(senderAccount.AC_STATUS) }}
            </a-tag>
          </div>
        </div>
        <div class="account-actions">
          <a-button type="primary" size="small" @click="fillAllFromStep0" class="auto-fill-btn">
            <sync-outlined />
            Fill All Information from Sender Account
          </a-button>
        </div>
      </a-card> -->

      <!-- Main Form Grid -->
      <div class="form-grid">
        <!-- Left Column - Sender Information -->
        <div class="form-column">
          <a-card class="form-section" :bordered="false">
            <template #title>
              <div class="section-header">
                <user-outlined class="section-icon" />
                <span>{{ $t('step3.sections.senderInfo.title') }}</span>
              </div>
            </template>

            <div class="compact-form">
              <!-- Account Number (Read-only) -->
              <div v-if="senderAccount" class="read-only-field">
                <div class="field-label">Sender Account Number:</div>
                <div class="field-value">ACC: {{ senderAccount.ACC_FCC }}</div>
                <div class="field-value">CIF: {{ senderAccount.CIF_FCC }}</div>
                <div class="field-value">CCY: {{ senderAccount.CCY }}</div>
                <div class="field-value">Available Balance: {{ senderAccount.ACY_AVL_BAL }}</div>
              </div>
              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.fullName.label')"
                name="SENDER_NAME"
                :rules="[
                  { required: true, message: $t('step3.validation.required.senderName') },
                ]"
                class="form-item"
              >
                <a-input
                  v-model:value="formState.SENDER_NAME"
                  :placeholder="$t('step3.sections.senderInfo.fields.fullName.placeholder')"
                  size="large"
                  class="custom-input"
                >
                  <template #prefix>
                    <user-outlined class="input-icon" />
                  </template>
                  <template #suffix>
                    <a-tooltip v-if="step0CustomerInfo?.FULLNAME" title="Fill from Sender Account">
                      <a-button 
                        type="link" 
                        size="small" 
                        @click="fillField('SENDER_NAME', step0CustomerInfo.FULLNAME)"
                        class="fill-btn"
                      >
                        <arrow-left-outlined />
                      </a-button>
                    </a-tooltip>
                  </template>
                </a-input>
              </a-form-item>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.nationality.label')"
                    name="SENDER_NATIONALITY"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.nationality') },
                    ]"
                    class="form-item"
                  >
                    <a-select
                      v-model:value="formState.SENDER_NATIONALITY"
                      :placeholder="$t('step3.sections.senderInfo.fields.nationality.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="LA">
                        <span class="flag">🇱🇦</span> Lao
                      </a-select-option>
                      <a-select-option value="VN">
                        <span class="flag">🇻🇳</span> Vietnamese
                      </a-select-option>
                      <a-select-option value="TH">
                        <span class="flag">🇹🇭</span> Thai
                      </a-select-option>
                      <a-select-option value="CN">
                        <span class="flag">🇨🇳</span> Chinese
                      </a-select-option>
                      <a-select-option value="OTHER">Other</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.idType.label')"
                    name="SENDER_IDENTITY_TYPE"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.idType') },
                    ]"
                    class="form-item"
                  >
                    <a-select
                      v-model:value="formState.SENDER_IDENTITY_TYPE"
                      :placeholder="$t('step3.sections.senderInfo.fields.idType.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="ID">National ID</a-select-option>
                      <a-select-option value="PP">Passport</a-select-option>
                      <a-select-option value="DL">Driver License</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.idNumber.label')"
                name="SENDER_IDENTITY_NO"
                :rules="[{ required: true, message: $t('step3.validation.required.idNumber') }]"
                class="form-item"
              >
                <a-input
                  v-model:value="formState.SENDER_IDENTITY_NO"
                  :placeholder="$t('step3.sections.senderInfo.fields.idNumber.placeholder')"
                  size="large"
                  class="custom-input"
                >
                  <template #prefix>
                    <idcard-outlined class="input-icon" />
                  </template>
                  <template #suffix>
                    <a-tooltip v-if="step0CustomerInfo?.CIF_FCC" title="Fill CIF from Sender Account">
                      <a-button 
                        type="link" 
                        size="small" 
                        @click="fillField('SENDER_IDENTITY_NO', step0CustomerInfo.CIF_FCC); formState.SENDER_IDENTITY_TYPE = 'CIF'"
                        class="fill-btn"
                      >
                        <arrow-left-outlined />
                      </a-button>
                    </a-tooltip>
                  </template>
                </a-input>
              </a-form-item>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.dateOfBirth.label')"
                    name="SENDER_DOB"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.dob') },
                    ]"
                    class="form-item"
                  >
                    <a-date-picker
                      v-model:value="formState.SENDER_DOB"
                      :placeholder="$t('step3.sections.senderInfo.fields.dateOfBirth.placeholder')"
                      size="large"
                      class="custom-datepicker"
                      format="YYYY-MM-DD"
                    />
                    <template #suffix>
                      <a-tooltip v-if="step0CustomerInfo?.DATE_OF_BIRTH" title="Fill Date of Birth from Sender Account">
                        <a-button 
                          type="link" 
                          size="small" 
                          @click="fillDOBFromStep0"
                          class="fill-btn"
                        >
                          <arrow-left-outlined />
                        </a-button>
                      </a-tooltip>
                    </template>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item 
                    :label="$t('step3.sections.senderInfo.fields.senderNo.label')" 
                    name="SENDER_NO" 
                    class="form-item"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.phone') },
                    ]"
                  >
                    <a-input
                      v-model:value="formState.SENDER_NO"
                      :placeholder="$t('step3.sections.senderInfo.fields.senderNo.placeholder')"
                      size="large"
                      class="custom-input"
                    >
                      <template #prefix>
                         <phone-outlined class="input-icon" />
                      </template>
                      <template #suffix>
                        <a-tooltip v-if="step0CustomerInfo?.TELEPHONE || step0CustomerInfo?.MOBILE_NUMBER" 
                                 :title="`Fill Phone: ${step0CustomerInfo.TELEPHONE || step0CustomerInfo.MOBILE_NUMBER}`">
                          <a-button 
                            type="link" 
                            size="small" 
                            @click="fillField('SENDER_NO', step0CustomerInfo.TELEPHONE || step0CustomerInfo.MOBILE_NUMBER)"
                            class="fill-btn"
                          >
                            <arrow-left-outlined />
                          </a-button>
                        </a-tooltip>
                      </template>
                    </a-input>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.address.label')"
                name="SENDER_ADDRESS"
                class="form-item"
                :rules="[
                  { required: true, message: $t('step3.validation.required.address') },
                ]"
              >
                <a-textarea
                  v-model:value="formState.SENDER_ADDRESS"
                  :placeholder="$t('step3.sections.senderInfo.fields.address.placeholder')"
                  :rows="2"
                  class="custom-textarea"
                  show-count
                  :maxlength="200"
                >
                  <template #suffix>
                    <a-tooltip v-if="step0CustomerInfo?.ADDRESS_LINE1" 
                             :title="`Fill Address: ${step0CustomerInfo.ADDRESS_LINE1}`">
                      <a-button 
                        type="link" 
                        size="small" 
                        @click="fillField('SENDER_ADDRESS', step0CustomerInfo.ADDRESS_LINE1)"
                        class="fill-btn"
                      >
                        <arrow-left-outlined />
                      </a-button>
                    </a-tooltip>
                  </template>
                </a-textarea>
              </a-form-item>
              <a-col :span="12">
                  <a-form-item
                    label="Sender Type"
                    name="SENDER_TYPE"
                    class="form-item"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.serviceType') },
                    ]"
                  >
                    <a-select
                      v-model:value="formState.SENDER_TYPE"
                      :placeholder="'Select Sender Type'"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="P">Personal</a-select-option>
                      <a-select-option value="E">Enterprise</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
            </div>
          </a-card>
        </div>

        <!-- Right Column - Transfer & Additional Info -->
        <div class="form-column">
          <!-- Balance Alert -->
          <!-- <div v-if="senderAccount && formState.SENDING_CURRENCY === senderAccount.CCY" class="balance-alert">
            <a-alert
              message="Balance Information"
              :description="`Available Balance: ${formatCurrency(senderAccount.ACY_AVL_BAL)} ${senderAccount.CCY}`"
              type="info"
              show-icon
              :closable="false"
            />
          </div> -->

          <!-- Transfer Amount -->
          <a-card class="form-section" :bordered="false">
            <template #title>
              <div class="section-header">
                <dollar-circle-outlined class="section-icon" />
                <span>{{ $t('step3.sections.transferAmount.title') }}</span>
              </div>
            </template>

            <div class="compact-form">
              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.sendAmount.label')"
                    name="SENDING_AMOUNT"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.sendAmount') },
                      { 
                        validator: validateSendAmount, 
                        trigger: 'change' 
                      }
                    ]"
                    class="form-item"
                  >
                    <a-input-number
                      v-model:value="formState.SENDING_AMOUNT"
                      :placeholder="$t('step3.sections.transferAmount.fields.sendAmount.placeholder')"
                      size="large"
                      :min="1"
                      :precision="2"
                      class="custom-input-number"
                      @change="calculatePayoutAmount"
                      :style="{ width: '100%' }"
                    >
                      <template #addonBefore>
                        <a-select
                          v-model:value="formState.SENDING_CURRENCY"
                          class="currency-select"
                          @change="calculatePayoutAmount"
                          :style="{ width: '80px' }"
                        >
                          <a-select-option value="LAK">LAK</a-select-option>
                          <a-select-option value="VND">VND</a-select-option>
                          <a-select-option value="EUR">EUR</a-select-option>
                          <a-select-option value="USD">USD</a-select-option>
                          <a-select-option value="THB">THB</a-select-option>
                          <a-select-option value="CNY">CNY</a-select-option>
                        </a-select>
                      </template>
                    </a-input-number>
                    <div v-if="senderAccount && formState.SENDING_CURRENCY === senderAccount.CCY" 
                         :class="['balance-check', isInsufficientBalance ? 'insufficient' : '']">
                      Available: {{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}
                      <span v-if="isInsufficientBalance" class="insufficient-text">
                        - Insufficient Balance!
                      </span>
                    </div>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.payoutAmount.label')"
                    name="PAYOUT_AMOUNT"
                    :rules="[
                      { required: true, message: $t('step3.sections.transferAmount.fields.payoutAmount.label') + ' ' + $t('form.validation.required') },
                    ]"
                    class="form-item"
                  >
                    <a-input-number
                      v-model:value="formState.PAYOUT_AMOUNT"
                      :placeholder="$t('step3.sections.transferAmount.fields.payoutAmount.placeholder')"
                      size="large"
                      :min="1"
                      :precision="0"
                      class="custom-input-number"
                      :disabled="true"
                      :style="{ width: '100%' }"
                    >
                      <template #addonAfter>
                        <span class="currency-display">{{ formState.PAYOUT_CURRENCY }}</span>
                      </template>
                    </a-input-number>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.exchangeRate.label')"
                    name="FX_RATE"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.exchangeRate') },
                      { 
                        validator: validateExchangeRate, 
                        trigger: 'change' 
                      }
                    ]"
                    class="form-item"
                  >
                    <a-input-number
                      v-model:value="formState.FX_RATE"
                      :placeholder="$t('step3.sections.transferAmount.fields.exchangeRate.placeholder')"
                      size="large"
                      :min="0"
                      :precision="4"
                      class="custom-input-number"
                      @change="calculatePayoutAmount"
                      :style="{ width: '100%' }"
                    />
                    <div class="rate-info">
                      1 {{ formState.SENDING_CURRENCY }} = {{ formState.FX_RATE || "0.0000" }} {{ formState.PAYOUT_CURRENCY }}
                    </div>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.serviceCharge.label')"
                    name="CHARGE"
                    class="form-item"
                  >
                    <a-input-number
                      v-model:value="formState.CHARGE"
                      :placeholder="$t('step3.sections.transferAmount.fields.serviceCharge.placeholder')"
                      size="large"
                      :min="0"
                      :precision="2"
                      class="custom-input-number"
                      :style="{ width: '100%' }"
                    >
                      <template #addonAfter>{{
                        formState.SENDING_CURRENCY
                      }}</template>
                    </a-input-number>
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
          </a-card>

          <!-- Beneficiary Details -->
          <a-card class="form-section" :bordered="false">
            <template #title>
              <div class="section-header">
                <user-outlined class="section-icon" />
                <span>Beneficiary Details</span>
              </div>
            </template>

            <div class="compact-form">
              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    label="Beneficiary address"
                    name="BENEFICIARY_ADDRESS"
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.BENEFICIARY_ADDRESS"
                      placeholder="enter beneficiary address"
                      size="large"
                      :maxlength="200"
                      class="custom-input"
                      :style="{ width: '100%' }"
                    />
                  </a-form-item>
                </a-col>
                
                <a-col :span="12">
                  <a-form-item
                    label="Beneficiary contact number"
                    name="BENEFICIARY_CONTACT_NUMBER"
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.BENEFICIARY_CONTACT_NUMBER"
                      placeholder="beneficiary contact number"
                      size="large"
                      :maxlength="20"
                      class="custom-input"
                      :style="{ width: '100%' }"
                    />
                  </a-form-item>
                </a-col>
              </a-row>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    label="Beneficiary Identity Type"
                    name="BENEFICIARY_IDENTITY_TYPE"
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.BENEFICIARY_IDENTITY_TYPE"
                      placeholder="beneficiary identity type"
                      size="large"
                      :maxlength="50"
                      class="custom-input"
                      :style="{ width: '100%' }"
                    />
                  </a-form-item>
                </a-col>
                
                <a-col :span="12">
                  <a-form-item
                    label="Beneficiary Identity No"
                    name="BENEFICIARY_IDENTITY_NO"
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.BENEFICIARY_IDENTITY_NO"
                      placeholder="beneficiary identity no"
                      size="large"
                      :maxlength="50"
                      class="custom-input"
                      :style="{ width: '100%' }"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
          </a-card>

          <!-- Additional Information -->
          <a-card class="form-section" :bordered="false">
            <template #title>
              <div class="section-header">
                <info-circle-outlined class="section-icon" />
                <span>{{ $t('step3.sections.additionalInfo.title') }}</span>
              </div>
            </template>

            <div class="compact-form">
              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item 
                    :label="$t('step3.sections.additionalInfo.fields.purpose.label')" 
                    name="PURPOSE" 
                    class="form-item"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.purpose') },
                    ]"
                  >
                    <!-- <a-select
                      v-model:value="formState.PURPOSE"
                      :placeholder="$t('step3.sections.additionalInfo.fields.purpose.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="12335">Family Support</a-select-option>
                      <a-select-option value="12336">Education</a-select-option>
                      <a-select-option value="12337">Business</a-select-option>
                      <a-select-option value="12338">Other</a-select-option>
                    </a-select> -->
                    <a-input
                      v-model:value="formState.PURPOSE"
                      :placeholder="$t('step3.sections.additionalInfo.fields.purpose.placeholder')"
                      size="large"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.additionalInfo.fields.serviceType.label')"
                    name="SERVICE"
                    class="form-item"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.serviceType') },
                    ]"
                  >
                    <a-select
                      v-model:value="formState.SERVICE"
                      :placeholder="$t('step3.sections.additionalInfo.fields.serviceType.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="1">Cash Pick-up</a-select-option>
                      <a-select-option value="2">Bank Deposit to BIDV</a-select-option>
                      <a-select-option value="3">Bank deposit to Other Banks</a-select-option>
                      <a-select-option value="4">Mobile Wallet</a-select-option>
                      <a-select-option value="5">Home Delivery</a-select-option>
                      <a-select-option value="6">Send money</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>

              </a-row>

              <a-form-item 
                :label="$t('step3.sections.additionalInfo.fields.remarks.label')" 
                name="REMARK" 
                class="form-item"
              >
                <a-textarea
                  v-model:value="formState.REMARK"
                  :placeholder="$t('step3.sections.additionalInfo.fields.remarks.placeholder')"
                  :rows="1"
                  class="custom-textarea"
                  :maxlength="200"
                  show-count
                />
              </a-form-item>
            </div>
          </a-card>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <a-row :gutter="[16, 16]">
          <a-col :span="12">
            <a-button
              size="large"
              block
              @click="$emit('back')"
              class="back-btn"
            >
              <arrow-left-outlined />
              {{ $t('step3.buttons.back', { type: mode === "edit" ? "Account Edit" : "Verification" }) }}
            </a-button>
          </a-col>
          <a-col :span="12">
            <a-button
              type="primary"
              size="large"
              block
              html-type="submit"
              class="submit-btn"
              :disabled="isInsufficientBalance && senderAccount && formState.SENDING_CURRENCY === senderAccount.CCY"
            >
              {{ mode === "edit" 
                ? $t('step3.buttons.submit.edit')
                : $t('step3.buttons.submit.create')
              }}
              <arrow-right-outlined />
            </a-button>
          </a-col>
        </a-row>
      </div>
    </a-form>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, computed } from "vue";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  UserOutlined,
  IdcardOutlined,
  PhoneOutlined,
  DollarCircleOutlined,
  InfoCircleOutlined,
  BankOutlined,
  SyncOutlined,
  HomeOutlined
} from "@ant-design/icons-vue";
import { useTransferStore } from "../../stores/transfer";
import { message } from "ant-design-vue";
import dayjs from "dayjs";
import { isProxy, toRaw } from "vue";

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({}),
  },
  mode: {
    type: String,
    default: "create",
  },
  senderAccountData: {  
    type: Object,
    default: () => ({}),
  },
  customerInfo: {
    type: Object,
    default: () => ({}),
  }
});

const emit = defineEmits(["submit", "back"]);

const transferStore = useTransferStore();

// Computed properties สำหรับข้อมูลจาก step0
const step0Data = computed(() => transferStore.step0);
const senderAccount = computed(() => step0Data.value.selectedAccount);
const step0CustomerInfo = computed(() => step0Data.value.customerInfo);

// Computed สำหรับตรวจสอบยอดเงินคงเหลือ
const isInsufficientBalance = computed(() => {
  if (!senderAccount.value || formState.value.SENDING_CURRENCY !== senderAccount.value.CCY) {
    return false;
  }
  
  const balance = senderAccount.value.ACY_AVL_BAL || 0;
  const sendAmount = formState.value.SENDING_AMOUNT || 0;
  const charge = formState.value.CHARGE || 0;
  const totalAmount = sendAmount + charge;
  
  return totalAmount > balance;
});

const formState = ref({
  SENDER_NAME: "",
  SENDER_TYPE: "P",
  SENDER_NATIONALITY: "LA",
  SENDER_IDENTITY_TYPE: "",
  SENDER_IDENTITY_NO: "",
  SENDER_DOB: undefined,
  SENDER_NO: "",
  SENDER_ADDRESS: "",
  BENEFICIARY_ADDRESS: '',
  BENEFICIARY_IDENTITY_NO: '',
  BENEFICIARY_IDENTITY_TYPE: '',
  BENEFICIARY_CONTACT_NUMBER: '',
  SENDING_AMOUNT: undefined,
  SENDING_CURRENCY: "LAK",
  PAYOUT_AMOUNT: undefined,
  PAYOUT_CURRENCY: "",
  FX_RATE: undefined,
  CHARGE: 0,
  PURPOSE: "ALLOWANCE",
  SERVICE: "2",
  REMARK: "ALLOWANCE",
  
  // ฟิลด์เพิ่มเติมจาก step0
  SENDER_CIF: "",
  SENDER_ACCOUNT_NO: "",
  SENDER_ACCOUNT_CURRENCY: "",
  SENDER_ACCOUNT_BALANCE: 0
});

const hasInitialized = ref(false);

// ฟังก์ชันสำหรับแปลง proxy object เป็น plain object
const convertProxyToPlain = (data) => {
  if (!data) return data;
  return isProxy(data) ? toRaw(data) : data;
};

// ฟังก์ชันจัดรูปแบบเงิน
const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '0.00';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// ฟังก์ชันสำหรับเติมข้อมูลเฉพาะฟิลด์
const fillField = (field, value) => {
  if (value) {
    formState.value[field] = value;
    message.success(`Filled ${field} from Sender Account`);
  }
};

// ฟังก์ชันสำหรับเติมวันที่เกิดจาก step0
const fillDOBFromStep0 = () => {
  if (step0CustomerInfo.value?.DATE_OF_BIRTH) {
    try {
      const parts = step0CustomerInfo.value.DATE_OF_BIRTH.split('/');
      if (parts.length === 3) {
        const dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        formState.value.SENDER_DOB = dayjs(dateStr);
        message.success("Filled Date of Birth from Sender Account");
      }
    } catch (error) {
      console.warn("Failed to parse date of birth:", error);
      message.error("Failed to fill Date of Birth");
    }
  }
};

// ฟังก์ชันสำหรับเติมข้อมูลทั้งหมดจาก step0
const fillAllFromStep0 = () => {
  if (!step0CustomerInfo.value) {
    message.warning("No customer information available from Step 0");
    return;
  }
  
  // เติมข้อมูลส่วนตัว
  formState.value.SENDER_NAME = step0CustomerInfo.value.FULLNAME || "";
  formState.value.SENDER_IDENTITY_NO = step0CustomerInfo.value.PASSPORT_NO || "";
  formState.value.SENDER_IDENTITY_TYPE = "ID";
  formState.value.SENDER_NATIONALITY = step0CustomerInfo.value.STC_NATIONALITY;
  
  // เติมวันที่เกิด
  fillDOBFromStep0();
  
  // เติมที่อยู่และเบอร์โทร
  formState.value.SENDER_ADDRESS = step0CustomerInfo.value.ADDRESS_LINE1 || "";
  formState.value.SENDER_NO = step0CustomerInfo.value.TELEPHONE || step0CustomerInfo.value.MOBILE_NUMBER || "";
  
  // เติมข้อมูลบัญชี
  if (senderAccount.value) {
    formState.value.SENDER_ACCOUNT_NO = senderAccount.value.ACC_FCC || "";
    formState.value.SENDER_ACCOUNT_CURRENCY = senderAccount.value.CCY || "";
    formState.value.SENDER_ACCOUNT_BALANCE = senderAccount.value.ACY_AVL_BAL || 0;
    formState.value.SENDER_CIF = step0Data.value.cif || "";
    
    // ตั้งค่าสกุลเงินเริ่มต้นจากบัญชีผู้ส่ง
    if (senderAccount.value.CCY) {
      formState.value.SENDING_CURRENCY = senderAccount.value.CCY;
    }
  }
  
  message.success("All information has been filled from Sender Account");
};

// ฟังก์ชันสำหรับตรวจสอบสถานะบัญชี
const getAccountStatusColor = (status) => {
  const colors = {
    'O': 'green',      // Open
    'C': 'red',        // Closed
    'D': 'orange',     // Dormant
    'S': 'blue',       // Suspended
    'A': 'green',      // Active
    'I': 'gray'        // Inactive
  };
  return colors[status] || 'default';
};

const formatAccountStatus = (status) => {
  const statusMap = {
    'O': 'Open',
    'C': 'Closed',
    'D': 'Dormant',
    'S': 'Suspended',
    'A': 'Active',
    'I': 'Inactive'
  };
  return statusMap[status] || status;
};

// ฟังก์ชันตรวจสอบยอดเงินโอน
const validateSendAmount = async (rule, value) => {
  if (!value || value <= 0) {
    return Promise.reject('Please enter a valid send amount');
  }
  
  if (senderAccount.value && formState.value.SENDING_CURRENCY === senderAccount.value.CCY) {
    const balance = senderAccount.value.ACY_AVL_BAL || 0;
    const totalAmount = value + (formState.value.CHARGE || 0);
    
    if (totalAmount > balance) {
      return Promise.reject(`Insufficient balance! Available: ${formatCurrency(balance)} ${senderAccount.value.CCY}`);
    }
  }
  
  return Promise.resolve();
};

// ฟังก์ชันตรวจสอบอัตราแลกเปลี่ยน
const validateExchangeRate = async (rule, value) => {
  if (!value || value <= 0) {
    return Promise.reject('Please enter a valid exchange rate');
  }
  
  if (value > 10000) {
    return Promise.reject('Exchange rate seems too high. Please check again.');
  }
  
  return Promise.resolve();
};

// ฟังก์ชันคำนวณยอดเงินที่จะได้รับ
const calculatePayoutAmount = () => {
  if (formState.value.SENDING_AMOUNT && formState.value.FX_RATE) {
    formState.value.PAYOUT_AMOUNT = Math.round(
      formState.value.SENDING_AMOUNT * formState.value.FX_RATE
    );
    console.log("💰 Calculated payout amount:", formState.value.PAYOUT_AMOUNT);
  }
};

// โหลดข้อมูลเริ่มต้น
const loadInitialData = () => {
  console.log("📥 Step3: Loading initial data...");
  console.log("🔍 Step0 data:", step0Data.value);
  console.log("🔍 Sender Account:", senderAccount.value);
  console.log("🔍 Customer Info:", step0CustomerInfo.value);

  // เติมข้อมูลจาก step0 อัตโนมัติถ้ามี (สำหรับโหมด create)
  if (props.mode === 'create' && step0CustomerInfo.value && Object.keys(step0CustomerInfo.value).length > 0) {
    console.log("✅ Found customer info from Step 0, auto-filling...");
    fillAllFromStep0();
  }

  const rawInitialData = convertProxyToPlain(props.initialData);

  if (!rawInitialData || Object.keys(rawInitialData).length === 0) {
    console.log("⚠️ Step3: No initial data provided");
    
    // ถ้าไม่มี initialData แต่มี PAYOUT_CURRENCY ใน store
    const storeCurrency = transferStore.step3.PAYOUT_CURRENCY;
    if (storeCurrency) {
      formState.value.PAYOUT_CURRENCY = storeCurrency;
      console.log("✅ Loaded PAYOUT_CURRENCY from store:", storeCurrency);
    }
    return;
  }

  try {
    console.log("🔄 Step3: Processing raw data:", rawInitialData);

    let senderDOB = undefined;
    if (rawInitialData.SENDER_DOB) {
      try {
        senderDOB = dayjs(rawInitialData.SENDER_DOB);
        console.log("✅ Converted SENDER_DOB:", senderDOB?.format("YYYY-MM-DD"));
      } catch (error) {
        console.warn("⚠️ Failed to parse SENDER_DOB:", rawInitialData.SENDER_DOB);
        senderDOB = undefined;
      }
    }
    
    formState.value = {
      SENDER_NAME: rawInitialData.SENDER_NAME || formState.value.SENDER_NAME || "",
      SENDER_NATIONALITY: rawInitialData.SENDER_NATIONALITY || formState.value.SENDER_NATIONALITY,
      SENDER_IDENTITY_TYPE: rawInitialData.SENDER_IDENTITY_TYPE || formState.value.SENDER_IDENTITY_TYPE ,
      SENDER_IDENTITY_NO: rawInitialData.SENDER_IDENTITY_NO || formState.value.SENDER_IDENTITY_NO || "",
      SENDER_DOB: senderDOB || formState.value.SENDER_DOB,
      SENDER_NO: rawInitialData.SENDER_NO || formState.value.SENDER_NO || "",
      SENDER_ADDRESS: rawInitialData.SENDER_ADDRESS || formState.value.SENDER_ADDRESS || "",
      SENDING_AMOUNT: rawInitialData.SENDING_AMOUNT ? Number(rawInitialData.SENDING_AMOUNT) : undefined,
      SENDING_CURRENCY: rawInitialData.SENDING_CURRENCY || formState.value.SENDING_CURRENCY,
      PAYOUT_AMOUNT: rawInitialData.PAYOUT_AMOUNT ? Number(rawInitialData.PAYOUT_AMOUNT) : undefined,
      PAYOUT_CURRENCY: rawInitialData.PAYOUT_CURRENCY || transferStore.step3.PAYOUT_CURRENCY || "", 
      FX_RATE: rawInitialData.FX_RATE ? Number(rawInitialData.FX_RATE) : undefined,
      CHARGE: rawInitialData.CHARGE ? Number(rawInitialData.CHARGE) : 0,
      PURPOSE: rawInitialData.PURPOSE || formState.value.PURPOSE,
      SERVICE: rawInitialData.SERVICE || formState.value.SERVICE,
      REMARK: rawInitialData.REMARK || "",
      // ข้อมูลจาก step0
      SENDER_CIF: step0Data.value.cif || rawInitialData.SENDER_CIF || "",
      SENDER_ACCOUNT_NO: senderAccount.value?.ACC_FCC || rawInitialData.SENDER_ACCOUNT_NO || "",
      SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY || rawInitialData.SENDER_ACCOUNT_CURRENCY || "",
      SENDER_ACCOUNT_BALANCE: senderAccount.value?.ACY_AVL_BAL || rawInitialData.SENDER_ACCOUNT_BALANCE || 0
    };

    console.log("✅ Step3: Form state loaded:", JSON.parse(JSON.stringify(formState.value)));

    hasInitialized.value = true;

    if (formState.value.SENDING_AMOUNT && formState.value.FX_RATE) {
      nextTick(() => {
        calculatePayoutAmount();
      });
    }
  } catch (error) {
    console.error("❌ Step3: Error loading initial data:", error);
  }
};

// Watch สำหรับ PAYOUT_CURRENCY จาก store
watch(
  () => transferStore.step3.PAYOUT_CURRENCY,
  (newCurrency) => {
    if (newCurrency && !formState.value.PAYOUT_CURRENCY) {
      formState.value.PAYOUT_CURRENCY = newCurrency;
      console.log('✅ Set PAYOUT_CURRENCY from store:', newCurrency);
    }
  },
  { immediate: true }
);

// Watch สำหรับ initialData
watch(
  () => props.initialData,
  (newData) => {
    console.log("👀 Step3: Initial data changed", newData);
    const rawData = convertProxyToPlain(newData);
    if (rawData && Object.keys(rawData).length > 0 && !hasInitialized.value) {
      console.log("🔄 Step3: Loading data from watch");
      loadInitialData();
    }
  },
  { immediate: true, deep: true }
);

// Watch สำหรับ mode
watch(
  () => props.mode,
  (newMode) => {
    console.log("👀 Step3: Mode changed to:", newMode);
    if (newMode === "edit" && props.initialData && !hasInitialized.value) {
      console.log("🔄 Step3: Loading data from mode change");
      nextTick(() => {
        loadInitialData();
      });
    }
  },
  { immediate: true }
);

// Watch สำหรับ senderAccountData
watch(
  () => props.senderAccountData,
  (newData) => {
    console.log("👀 Step3: senderAccountData changed:", newData);
    if (newData && Object.keys(newData).length > 0) {
      console.log("🔄 Step3: Updating from senderAccountData");
      nextTick(() => {
        loadInitialData();
      });
    }
  },
  { immediate: true, deep: true }
);

// Watch สำหรับ customerInfo
watch(
  () => props.customerInfo,
  (newData) => {
    console.log("👀 Step3: customerInfo changed:", newData);
    if (newData && Object.keys(newData).length > 0) {
      console.log("🔄 Step3: Updating from customerInfo");
      nextTick(() => {
        loadInitialData();
      });
    }
  },
  { immediate: true, deep: true }
);

onMounted(() => {
  console.log("🚀 Step3 mounted");
  console.log("📋 Mode:", props.mode);
  console.log("📋 Initial data:", props.initialData);
  console.log("📋 Sender Account Data:", props.senderAccountData);
  console.log("📋 Customer Info:", props.customerInfo);
  console.log("📋 Store Step0:", step0Data.value);
  console.log("📋 Has initialized:", hasInitialized.value);

  if (!hasInitialized.value) {
    console.log("🔄 Step3: Loading data on mount");
    loadInitialData();
  }
});

// ฟังก์ชัน submit
const handleSubmit = () => {
  console.log("📝 Step3: Form submitted");
  
  // Validate Date of Birth
  const dob = formState.value.SENDER_DOB
    ? dayjs(formState.value.SENDER_DOB).format("YYYY-MM-DD")
    : "";
    
  if (!dob) {
    message.error("Date of birth is required");
    return;
  }

  // Validate other required fields
  if (!formState.value.SENDING_AMOUNT || formState.value.SENDING_AMOUNT <= 0) {
    message.error("Please enter a valid send amount");
    return;
  }

  if (!formState.value.FX_RATE || formState.value.FX_RATE <= 0) {
    message.error("Please enter a valid exchange rate");
    return;
  }

  if (!formState.value.SENDER_NAME) {
    message.error("Please enter sender name");
    return;
  }

  // ตรวจสอบยอดเงินคงเหลือ
  if (isInsufficientBalance.value) {
    message.error("Insufficient balance in sender account!");
    return;
  }

  // สร้าง payload สำหรับส่ง
  const payload = { 
    ...formState.value, 
    SENDER_DOB: dob,
    // รวมข้อมูลจาก step0
    SENDER_CIF: step0Data.value.cif,
    SENDER_ACCOUNT: senderAccount.value,
    CUSTOMER_INFO: step0CustomerInfo.value,
    SENDER_ACCOUNT_NO: senderAccount.value?.ACC_FCC,
    SENDER_ACCOUNT_NAME: step0CustomerInfo.value?.FULLNAME,
    SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY,
    SENDER_ACCOUNT_BALANCE: senderAccount.value?.ACY_AVL_BAL
  };

  console.log("➡️ Step3: Emitting submit with data", payload);
  emit("submit", payload);
};
</script>

<style scoped>
.step3-container {
  max-width: 1200px;
  margin: 0 auto;
  min-height: 80vh;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.transfer-form {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Header Section */
.header-section {
  margin-bottom: 20px;
  text-align: center;
  flex-shrink: 0;
}

.step-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border-radius: 20px;
  margin-bottom: 12px;
  box-shadow: 0 3px 10px rgba(10, 20, 110, 0.3);
}

.step-number {
  width: 24px;
  height: 24px;
  background: white;
  color: #0a146e;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
}

.step-text {
  color: white;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.3px;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #0a146e;
  margin: 0 0 4px 0;
  letter-spacing: -0.2px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

/* Sender Account Card */
.sender-account-card {
  margin-bottom: 24px;
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-radius: 12px;
  border: 2px solid rgba(10, 20, 110, 0.1);
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.08);
}

.sender-account-card :deep(.ant-card-head) {
  border-bottom: 1px solid rgba(10, 20, 110, 0.1);
  padding: 16px 20px;
}

.sender-account-card :deep(.ant-card-body) {
  padding: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 700;
  color: #0a146e;
}

.section-icon {
  font-size: 18px;
  color: #0a146e;
}

.step-badge {
  margin-left: auto;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
}

.account-info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.info-value {
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  font-family: 'Monaco', 'Courier New', monospace;
}

.status-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 8px;
}

.account-actions {
  display: flex;
  justify-content: center;
  padding-top: 16px;
  border-top: 1px dashed rgba(10, 20, 110, 0.1);
}

.auto-fill-btn {
  font-weight: 600;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.2);
}

.auto-fill-btn:hover {
  background: linear-gradient(135deg, #1a2ba5 0%, #0a146e 100%);
}

/* Read-only Field */
.read-only-field {
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.field-label {
  font-size: 12px;
  font-weight: 600;
  color: #6c757d;
  margin-bottom: 4px;
}

.field-value {
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  font-family: 'Monaco', 'Courier New', monospace;
}

/* Main Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  flex: 1;
  min-height: 0;
  margin-bottom: 20px;
}

.form-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0;
}

/* Form Sections */
.form-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10, 20, 110, 0.08);
  border: 1px solid rgba(10, 20, 110, 0.06);
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.form-section :deep(.ant-card-head) {
  border-bottom: 1px solid rgba(10, 20, 110, 0.1);
  padding: 16px;
}

.form-section :deep(.ant-card-body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 20px;
}

.compact-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: hidden;
}

/* Form Items */
.form-item {
  margin-bottom: 0;
}

.form-item :deep(.ant-form-item-label) {
  padding-bottom: 6px;
}

.form-item :deep(.ant-form-item-label > label) {
  font-size: 13px;
  font-weight: 600;
  color: #0a146e;
  height: auto;
}

.form-item :deep(.ant-form-item-explain) {
  font-size: 12px;
  margin-top: 4px;
}

/* Input Styling */
.custom-input :deep(.ant-input) {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 44px;
}

.custom-input :deep(.ant-input):hover {
  border-color: #0a146e;
}

.custom-input :deep(.ant-input-focused) {
  border-color: #0a146e !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

.input-icon {
  color: #0a146e;
  margin-right: 8px;
  font-size: 14px;
}

.fill-btn {
  padding: 0;
  height: auto;
  color: #0a146e !important;
}

.fill-btn:hover {
  color: #1a2ba5 !important;
}

/* Select Styling */
.custom-select :deep(.ant-select-selector) {
  border-radius: 10px !important;
  border: 2px solid #e8e8e8 !important;
  padding: 8px 16px !important;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 44px !important;
  display: flex !important;
  align-items: center !important;
}

.custom-select :deep(.ant-select-selection-item) {
  display: flex !important;
  align-items: center !important;
  white-space: nowrap !important;
  overflow: visible !important;
  text-overflow: unset !important;
  flex: 1 !important;
  min-width: 0 !important;
  font-size: 14px;
}

.custom-select :deep(.ant-select-selector):hover {
  border-color: #0a146e !important;
}

.custom-select :deep(.ant-select-focused .ant-select-selector) {
  border-color: #0a146e !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

.flag {
  margin-right: 8px;
  font-size: 14px;
}

/* Date Picker Styling */
.custom-datepicker :deep(.ant-picker) {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  width: 100%;
  height: 44px;
}

.custom-datepicker :deep(.ant-picker):hover {
  border-color: #0a146e;
}

.custom-datepicker :deep(.ant-picker-focused) {
  border-color: #0a146e !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

/* Input Number Styling */
.custom-input-number {
  width: 100%;
}

.custom-input-number :deep(.ant-input-number) {
  width: 100%;
  height: 44px;
}

.custom-input-number :deep(.ant-input-number-input) {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 100%;
}

.custom-input-number :deep(.ant-input-number-handler-wrap) {
  border-radius: 0 10px 10px 0;
  border-left: 1px solid #e8e8e8;
}

.currency-select {
  width: 80px;
}

.currency-select :deep(.ant-select-selector) {
  height: 42px !important;
  border-radius: 10px 0 0 10px !important;
}

.currency-display {
  font-weight: 600;
  color: #0a146e;
  padding: 0 12px;
}

/* Balance Alert */
.balance-alert {
  margin-bottom: 12px;
}

.balance-alert :deep(.ant-alert) {
  border-radius: 10px;
  border: 1px solid rgba(10, 20, 110, 0.1);
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
}

/* Balance Check */
.balance-check {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.balance-check.insufficient {
  color: #dc2626;
  font-weight: 600;
}

.insufficient-text {
  margin-left: 8px;
  font-weight: 700;
}

/* Rate Info */
.rate-info {
  margin-top: 6px;
  font-size: 12px;
  color: #00bd29;
  font-weight: 600;
}

/* Textarea Styling */
.custom-textarea :deep(.ant-input) {
  border-radius: 10px;
  border: 2px solid #e8e8e8;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  resize: vertical;
  min-height: 50px;
}

.custom-textarea :deep(.ant-input):hover {
  border-color: #0a146e;
}

.custom-textarea :deep(.ant-input-focused) {
  border-color: #0a146e !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

/* Action Buttons */
.action-buttons {
  flex-shrink: 0;
  padding-top: 24px;
  border-top: 2px solid #f0f0f0;
}

.back-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: 2px solid #e8e8e8;
  color: #666;
  transition: all 0.3s ease;
}

.back-btn:hover {
  border-color: #0a146e;
  color: #0a146e;
  background: #f8f9fd;
}

.submit-btn {
  height: 48px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.3);
  transition: all 0.3s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(10, 20, 110, 0.4);
}

.submit-btn:disabled {
  background: #d9d9d9;
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 1024px) {
  .form-grid {
    gap: 20px;
  }

  .form-column {
    gap: 16px;
  }
  
  .account-info-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 768px) {
  .step3-container {
    padding: 12px;
    height: auto;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .page-title {
    font-size: 18px;
  }

  .section-header {
    font-size: 15px;
  }

  .account-info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .back-btn,
  .submit-btn {
    height: 44px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .step3-container {
    padding: 8px;
  }

  .form-section :deep(.ant-card-body) {
    padding: 16px;
  }

  .compact-form {
    gap: 12px;
  }
  
  .auto-fill-btn {
    font-size: 12px;
    padding: 4px 12px;
  }
}
</style>