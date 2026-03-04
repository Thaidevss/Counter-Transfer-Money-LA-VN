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
                <!-- Minimum balance warning -->
                <div v-if="isBelowMinimumBalance" class="min-balance-warning">
                  ⚠️ Available balance is below minimum required
                  ({{ minimumBalanceForCurrency.toLocaleString() }} {{ senderAccount.CCY }}).
                  Transfer is not allowed.
                </div>
              </div>

              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.fullName.label')"
                name="SENDER_NAME"
                :rules="[{ required: true, message: $t('step3.validation.required.senderName') }]"
                class="form-item"
              >
                <a-input
                  v-model:value="formState.SENDER_NAME"
                  :placeholder="$t('step3.sections.senderInfo.fields.fullName.placeholder')"
                  size="large"
                  class="custom-input"
                >
                  <template #prefix><user-outlined class="input-icon" /></template>
                  <template #suffix>
                    <a-tooltip v-if="step0CustomerInfo?.FULLNAME" title="Fill from Sender Account">
                      <a-button type="link" size="small" @click="fillField('SENDER_NAME', step0CustomerInfo.FULLNAME)" class="fill-btn">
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
                    :rules="[{ required: true, message: $t('step3.validation.required.nationality') }]"
                    class="form-item"
                  >
                    <a-select v-model:value="formState.SENDER_NATIONALITY" :placeholder="$t('step3.sections.senderInfo.fields.nationality.placeholder')" size="large" class="custom-select">
                      <a-select-option value="LA"><span class="flag">🇱🇦</span> Lao</a-select-option>
                      <a-select-option value="VN"><span class="flag">🇻🇳</span> Vietnamese</a-select-option>
                      <a-select-option value="TH"><span class="flag">🇹🇭</span> Thai</a-select-option>
                      <a-select-option value="CN"><span class="flag">🇨🇳</span> Chinese</a-select-option>
                      <a-select-option value="OTHER">Other</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.idType.label')"
                    name="SENDER_IDENTITY_TYPE"
                    :rules="[{ required: true, message: $t('step3.validation.required.idType') }]"
                    class="form-item"
                  >
                    <a-select v-model:value="formState.SENDER_IDENTITY_TYPE" :placeholder="$t('step3.sections.senderInfo.fields.idType.placeholder')" size="large" class="custom-select">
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
                  <template #prefix><idcard-outlined class="input-icon" /></template>
                  <template #suffix>
                    <a-tooltip v-if="step0CustomerInfo?.CIF_FCC" title="Fill CIF from Sender Account">
                      <a-button type="link" size="small" @click="fillField('SENDER_IDENTITY_NO', step0CustomerInfo.CIF_FCC); formState.SENDER_IDENTITY_TYPE = 'CIF'" class="fill-btn">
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
                    :rules="[{ required: true, message: $t('step3.validation.required.dob') }]"
                    class="form-item"
                  >
                    <a-date-picker
                      v-model:value="formState.SENDER_DOB"
                      :placeholder="$t('step3.sections.senderInfo.fields.dateOfBirth.placeholder')"
                      size="large"
                      class="custom-datepicker"
                      format="YYYY-MM-DD"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.senderNo.label')"
                    name="SENDER_NO"
                    :rules="[{ required: true, message: $t('step3.validation.required.phone') }]"
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.SENDER_NO"
                      :placeholder="$t('step3.sections.senderInfo.fields.senderNo.placeholder')"
                      size="large"
                      class="custom-input"
                    >
                      <template #prefix><phone-outlined class="input-icon" /></template>
                      <template #suffix>
                        <a-tooltip v-if="step0CustomerInfo?.TELEPHONE || step0CustomerInfo?.MOBILE_NUMBER" :title="`Fill Phone: ${step0CustomerInfo.TELEPHONE || step0CustomerInfo.MOBILE_NUMBER}`">
                          <a-button type="link" size="small" @click="fillField('SENDER_NO', step0CustomerInfo.TELEPHONE || step0CustomerInfo.MOBILE_NUMBER)" class="fill-btn">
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
                :rules="[{ required: true, message: $t('step3.validation.required.address') }]"
                class="form-item"
              >
                <a-textarea
                  v-model:value="formState.SENDER_ADDRESS"
                  :placeholder="$t('step3.sections.senderInfo.fields.address.placeholder')"
                  :rows="2"
                  class="custom-textarea"
                  show-count
                  :maxlength="200"
                />
              </a-form-item>

              <a-form-item
                label="Sender Type"
                name="SENDER_TYPE"
                :rules="[{ required: true, message: $t('step3.validation.required.serviceType') }]"
                class="form-item"
              >
                <a-select v-model:value="formState.SENDER_TYPE" placeholder="Select Sender Type" size="large" class="custom-select">
                  <a-select-option value="P">Personal</a-select-option>
                  <a-select-option value="E">Enterprise</a-select-option>
                </a-select>
              </a-form-item>
            </div>
          </a-card>
        </div>

        <!-- Right Column -->
        <div class="form-column">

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
                <!-- Send Amount -->
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.sendAmount.label')"
                    name="SENDING_AMOUNT"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.sendAmount') },
                      { validator: validateSendAmount, trigger: 'change' }
                    ]"
                    class="form-item"
                  >
                    <a-input-number
                      v-model:value="formState.SENDING_AMOUNT"
                      :placeholder="$t('step3.sections.transferAmount.fields.sendAmount.placeholder')"
                      size="large"
                      :min="0.01"
                      :precision="2"
                      class="custom-input-number"
                      @change="calculatePayoutAmount"
                      :style="{ width: '100%' }"
                    >
                      <template #addonBefore>
                        <a-select
                          v-model:value="formState.SENDING_CURRENCY"
                          class="currency-select"
                          @change="onCurrencyChange"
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
                    <div
                      v-if="senderAccount && formState.SENDING_CURRENCY === senderAccount.CCY"
                      :class="['balance-check', isInsufficientBalance ? 'insufficient' : '']"
                    >
                      Available: {{ formatCurrency(senderAccount.ACY_AVL_BAL) }} {{ senderAccount.CCY }}
                      <span v-if="isInsufficientBalance" class="insufficient-text">- Insufficient Balance!</span>
                    </div>
                  </a-form-item>
                </a-col>

                <!-- Payout Amount -->
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.payoutAmount.label')"
                    name="PAYOUT_AMOUNT"
                    :rules="[{ required: true, message: $t('step3.sections.transferAmount.fields.payoutAmount.label') + ' is required' }]"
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
                <!-- Exchange Rate -->
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.exchangeRate.label')"
                    name="FX_RATE"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.exchangeRate') },
                      { validator: validateExchangeRate, trigger: 'change' }
                    ]"
                    class="form-item"
                  >
                    <!-- ใช้ a-input แทน a-input-number เพื่อรองรับทุก format -->
                    <a-input
                      v-model:value="fxRateInput"
                      :placeholder="fxRatePlaceholder"
                      size="large"
                      class="custom-input rate-input"
                      @input="onFxRateInput"
                      @blur="onFxRateBlur"
                      @keydown="onFxRateKeydown"
                    >
                      <template #prefix>
                        <span class="rate-prefix">{{ rateInputLabel }}</span>
                      </template>
                    </a-input>
                    <!-- Rate description -->
                    <div class="rate-info">{{ rateDisplayLabel }}</div>
                  </a-form-item>
                </a-col>

                <!-- Service Charge -->
                <!-- <a-col :span="12">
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
                      :disabled="true"
                    >
                      <template #addonAfter>{{ formState.SENDING_CURRENCY }}</template>
                    </a-input-number>
                  </a-form-item>
                </a-col> -->
              </a-row>

              <!-- Rate Guide -->
              <div class="rate-guide">
                <info-circle-outlined class="rate-guide-icon" />
                <span>{{ rateGuideText }}</span>
              </div>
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
                  <a-form-item label="Beneficiary address" name="BENEFICIARY_ADDRESS" class="form-item">
                    <a-input v-model:value="formState.BENEFICIARY_ADDRESS" placeholder="" size="large" :maxlength="200" class="custom-input" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="Beneficiary contact number" name="BENEFICIARY_CONTACT_NUMBER" class="form-item">
                    <a-input v-model:value="formState.BENEFICIARY_CONTACT_NUMBER" placeholder="" size="large" :maxlength="20" class="custom-input" />
                  </a-form-item>
                </a-col>
              </a-row>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item label="Beneficiary Identity Type" name="BENEFICIARY_IDENTITY_TYPE" class="form-item">
                    <a-input v-model:value="formState.BENEFICIARY_IDENTITY_TYPE" placeholder="" size="large" :maxlength="50" class="custom-input" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="Beneficiary Identity No" name="BENEFICIARY_IDENTITY_NO" class="form-item">
                    <a-input v-model:value="formState.BENEFICIARY_IDENTITY_NO" placeholder="" size="large" :maxlength="50" class="custom-input" />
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
                    :rules="[{ required: true, message: $t('step3.validation.required.purpose') }]"
                    class="form-item"
                  >
                    <a-input v-model:value="formState.PURPOSE" :placeholder="$t('step3.sections.additionalInfo.fields.purpose.placeholder')" size="large" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.additionalInfo.fields.serviceType.label')"
                    name="SERVICE"
                    :rules="[{ required: true, message: $t('step3.validation.required.serviceType') }]"
                    class="form-item"
                  >
                    <a-select v-model:value="formState.SERVICE" :placeholder="$t('step3.sections.additionalInfo.fields.serviceType.placeholder')" size="large" class="custom-select">
                      <a-select-option value="1">For cash pick-up</a-select-option>
                      <a-select-option value="2">For bank deposit to BIDV</a-select-option>
                      <a-select-option value="3">For bank deposit to other banks</a-select-option>
                      <a-select-option value="4">For mobile wallet</a-select-option>
                      <a-select-option value="5">For home delivery</a-select-option>
                      <a-select-option value="6">For send money</a-select-option>
                      <a-select-option value="7">For family support</a-select-option>
                      <a-select-option value="8">For tuition fee</a-select-option>
                      <a-select-option value="9">For medical treatment</a-select-option>
                      <a-select-option value="10">For gift</a-select-option>
                      <a-select-option value="11">For donation</a-select-option>
                      <a-select-option value="12">For business payment</a-select-option>
                      <a-select-option value="13">For travel</a-select-option>
                      <a-select-option value="14">For saving</a-select-option>
                      <a-select-option value="15">For loan repayment</a-select-option>
                      <a-select-option value="16">For emergency</a-select-option>
                      <a-select-option value="17">For salary</a-select-option>
                      <a-select-option value="18">For wedding</a-select-option>
                      <a-select-option value="19">For investment</a-select-option>
                      <a-select-option value="20">For insurance</a-select-option>
                      <a-select-option value="21">For good</a-select-option>
                      <a-select-option value="22">For food</a-select-option>
                      <a-select-option value="23">For others</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-form-item :label="$t('step3.sections.additionalInfo.fields.remarks.label')" name="REMARK" class="form-item">
                <a-textarea v-model:value="formState.REMARK" :placeholder="$t('step3.sections.additionalInfo.fields.remarks.placeholder')" :rows="1" class="custom-textarea" :maxlength="200" show-count />
              </a-form-item>
            </div>
          </a-card>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <a-row :gutter="[16, 16]">
          <a-col :span="12">
            <a-button size="large" block @click="$emit('back')" class="back-btn">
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
              :disabled="isSubmitDisabled"
            >
              {{ mode === "edit" ? $t('step3.buttons.submit.edit') : $t('step3.buttons.submit.create') }}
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
} from "@ant-design/icons-vue";
import { useTransferStore } from "../../stores/transfer";
import { message } from "ant-design-vue";
import dayjs from "dayjs";
import { isProxy, toRaw } from "vue";

const props = defineProps({
  initialData: { type: Object, default: () => ({}) },
  mode: { type: String, default: "create" },
  senderAccountData: { type: Object, default: () => ({}) },
  customerInfo: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["submit", "back"]);
const transferStore = useTransferStore();

// ─── Store / Account ────────────────────────────────────────────────────────
const step0Data = computed(() => transferStore.step0);
const senderAccount = computed(() => step0Data.value.selectedAccount);
const step0CustomerInfo = computed(() => step0Data.value.customerInfo);

// ─── FX Rate input state (ใช้ string เพื่อรองรับทุก format) ─────────────────
const fxRateInput = ref("");   // string ที่ user พิมพ์
const fxRateError = ref("");   // error message

// ─── Currency config ─────────────────────────────────────────────────────────
// LAK → VND : rate = "1 VND = ? LAK"  → สูตร: VND = LAK / rate  (rate เล็ก เช่น 0.82)
// USD/EUR/THB/CNY → VND : rate = "1 CCY = ? VND" → สูตร: VND = amount * rate (rate ใหญ่ เช่น 25510)
const isLakMode = computed(() => formState.value.SENDING_CURRENCY === 'LAK');
const isVndMode = computed(() => formState.value.SENDING_CURRENCY === 'VND');

const rateInputLabel = computed(() => {
  if (isLakMode.value) return "1 VND =";
  if (isVndMode.value) return "—";
  return `1 ${formState.value.SENDING_CURRENCY} =`;
});

const fxRatePlaceholder = computed(() => {
  if (isVndMode.value) return "Not required";
  if (isLakMode.value) return "e.g. 0.82";
  return "e.g. 25510";
});

const rateDisplayLabel = computed(() => {
  const rate = formState.value.FX_RATE;
  const ccy = formState.value.SENDING_CURRENCY;
  if (isVndMode.value) return "VND → VND (no conversion)";
  if (!rate || rate <= 0) return "Enter exchange rate above";
  return `1 VND = ${rate} ${ccy}  |  1 ${ccy} = ${(1 / rate).toLocaleString('en-US', { maximumFractionDigits: 2 })} VND`;
});

const rateGuideText = computed(() => {
  const ccy = formState.value.SENDING_CURRENCY;
  if (isVndMode.value) return "No exchange rate needed for VND → VND transfers.";
  return `Enter rate as: 1 VND = ? ${ccy}  (e.g. LAK: 0.82 | USD: 0.000039202 | THB: 0.000xxx)`;
});

// ─── Form State ──────────────────────────────────────────────────────────────
const formState = ref({
  SENDER_NAME: "",
  SENDER_TYPE: "P",
  SENDER_NATIONALITY: "LA",
  SENDER_IDENTITY_TYPE: "",
  SENDER_IDENTITY_NO: "",
  SENDER_DOB: undefined,
  SENDER_NO: "",
  SENDER_ADDRESS: "",
  BENEFICIARY_ADDRESS: "",
  BENEFICIARY_IDENTITY_NO: "",
  BENEFICIARY_IDENTITY_TYPE: "",
  BENEFICIARY_CONTACT_NUMBER: "",
  SENDING_AMOUNT: undefined,
  SENDING_CURRENCY: "LAK",
  PAYOUT_AMOUNT: undefined,
  PAYOUT_CURRENCY: "",
  FX_RATE: undefined,
  CHARGE: 0,
  PURPOSE: "ALLOWANCE",
  SERVICE: "2",
  REMARK: "ALLOWANCE",
  SENDER_CIF: "",
  SENDER_ACCOUNT_NO: "",
  SENDER_ACCOUNT_CURRENCY: "",
  SENDER_ACCOUNT_BALANCE: 0,
});

const hasInitialized = ref(false);

// ─── Balance check ───────────────────────────────────────────────────────────
const isInsufficientBalance = computed(() => {
  if (!senderAccount.value || formState.value.SENDING_CURRENCY !== senderAccount.value.CCY) return false;
  const balance = senderAccount.value.ACY_AVL_BAL || 0;
  const total = (formState.value.SENDING_AMOUNT || 0) + (formState.value.CHARGE || 0);
  return total > balance;
});

// ─── Minimum balance thresholds per currency ─────────────────────────────────
const MINIMUM_BALANCE = {
  LAK: 100000,
  VND: 100000,
  THB: 100,
  USD: 10,
  EUR: 10,
  CNY: 50,
};

const minimumBalanceForCurrency = computed(() => {
  const ccy = senderAccount.value?.CCY;
  if (!ccy) return 0;
  return MINIMUM_BALANCE[ccy] ?? 0;
});

const isBelowMinimumBalance = computed(() => {
  if (!senderAccount.value) return false;
  const balance = senderAccount.value.ACY_AVL_BAL || 0;
  const min = minimumBalanceForCurrency.value;
  return min > 0 && balance < min;
});

const isSubmitDisabled = computed(() => {
  const balanceInsufficient = isInsufficientBalance.value && senderAccount.value && formState.value.SENDING_CURRENCY === senderAccount.value.CCY;
  return balanceInsufficient || isBelowMinimumBalance.value;
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
const convertProxyToPlain = (data) => (!data ? data : isProxy(data) ? toRaw(data) : data);

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return "0.00";
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
};

const fillField = (field, value) => {
  if (value) { formState.value[field] = value; message.success(`Filled ${field} from Sender Account`); }
};

const fillDOBFromStep0 = () => {
  if (step0CustomerInfo.value?.DATE_OF_BIRTH) {
    try {
      const parts = step0CustomerInfo.value.DATE_OF_BIRTH.split("/");
      if (parts.length === 3) {
        const dateStr = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
        formState.value.SENDER_DOB = dayjs(dateStr);
        message.success("Filled Date of Birth from Sender Account");
      }
    } catch (e) { message.error("Failed to fill Date of Birth"); }
  }
};

const fillAllFromStep0 = () => {
  if (!step0CustomerInfo.value) { message.warning("No customer information available from Step 0"); return; }
  formState.value.SENDER_NAME = step0CustomerInfo.value.FULLNAME || "";
  formState.value.SENDER_IDENTITY_NO = step0CustomerInfo.value.PASSPORT_NO || "";
  formState.value.SENDER_IDENTITY_TYPE = "ID";
  formState.value.SENDER_NATIONALITY = step0CustomerInfo.value.STC_NATIONALITY;
  fillDOBFromStep0();
  formState.value.SENDER_ADDRESS = step0CustomerInfo.value.ADDRESS_LINE1 || "";
  formState.value.SENDER_NO = step0CustomerInfo.value.TELEPHONE || step0CustomerInfo.value.MOBILE_NUMBER || "";
  if (senderAccount.value) {
    formState.value.SENDER_ACCOUNT_NO = senderAccount.value.ACC_FCC || "";
    formState.value.SENDER_ACCOUNT_CURRENCY = senderAccount.value.CCY || "";
    formState.value.SENDER_ACCOUNT_BALANCE = senderAccount.value.ACY_AVL_BAL || 0;
    formState.value.SENDER_CIF = step0Data.value.cif || "";
    if (senderAccount.value.CCY) formState.value.SENDING_CURRENCY = senderAccount.value.CCY;
  }
  message.success("All information has been filled from Sender Account");
};

const getAccountStatusColor = (status) => ({ O: "green", C: "red", D: "orange", S: "blue", A: "green", I: "gray" }[status] || "default");
const formatAccountStatus = (status) => ({ O: "Open", C: "Closed", D: "Dormant", S: "Suspended", A: "Active", I: "Inactive" }[status] || status);

// ─── FX Rate Input Handlers ───────────────────────────────────────────────────
const onFxRateKeydown = (e) => {
  // อนุญาตให้กด: digit, dot, backspace, delete, arrow keys, tab
  const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab", "Enter", "."];
  if (allowed.includes(e.key) || (e.key >= "0" && e.key <= "9")) return;
  e.preventDefault();
};

const onFxRateInput = (e) => {
  let val = e.target ? e.target.value : String(e);
  // กรองให้เหลือแค่ตัวเลขและจุดทศนิยม
  val = val.replace(/[^0-9.]/g, "");
  // ไม่ให้มีจุดมากกว่า 1 ตัว
  const parts = val.split(".");
  if (parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");
  fxRateInput.value = val;
  // parse เป็นตัวเลขและ set ใน formState
  const parsed = parseFloat(val);
  if (!isNaN(parsed) && parsed > 0) {
    formState.value.FX_RATE = parsed;
    fxRateError.value = "";
    calculatePayoutAmount();
  } else {
    formState.value.FX_RATE = undefined;
    formState.value.PAYOUT_AMOUNT = 0;
    fxRateError.value = "";
  }
};

const onFxRateBlur = () => {
  if (fxRateInput.value && parseFloat(fxRateInput.value) > 0) {
    const parsed = parseFloat(fxRateInput.value);
    formState.value.FX_RATE = parsed;

    // นับทศนิยมจาก input จริงๆ ที่ user พิมพ์
    const inputStr = fxRateInput.value;
    const dotIndex = inputStr.indexOf('.');
    const decimalPlaces = dotIndex >= 0 ? inputStr.length - dotIndex - 1 : 0;

    // แสดงทศนิยมตามที่ user พิมพ์ แต่ขั้นต่ำ 2 ตำแหน่ง
    const displayDecimals = Math.max(decimalPlaces, 2);
    fxRateInput.value = parsed.toFixed(displayDecimals);

    fxRateError.value = "";
    calculatePayoutAmount();
  } else if (fxRateInput.value && !isVndMode.value) {
    fxRateError.value = "Please enter a valid exchange rate";
  }
};

// เมื่อเปลี่ยน currency ให้ reset rate
const onCurrencyChange = () => {
  formState.value.FX_RATE = undefined;
  fxRateInput.value = "";
  fxRateError.value = "";
  formState.value.PAYOUT_AMOUNT = 0;
};

// ─── Calculate Payout ─────────────────────────────────────────────────────────
const calculatePayoutAmount = () => {
  const sending = Number(formState.value.SENDING_AMOUNT);
  const sendingCurrency = formState.value.SENDING_CURRENCY;
  const fxRate = Number(formState.value.FX_RATE);

  if (!sending || sending <= 0) {
    formState.value.PAYOUT_AMOUNT = 0;
    return;
  }

  // VND → VND ไม่ต้องแปลง
  if (sendingCurrency === 'VND') {
    formState.value.PAYOUT_AMOUNT = Math.floor(sending);
    return;
  }

  if (!fxRate || fxRate <= 0) {
    formState.value.PAYOUT_AMOUNT = 0;
    return;
  }

  // ทุกสกุลเงิน: rate = "1 VND = ? sending_currency"
  // VND = sending_amount / fx_rate
  // ตัวอย่าง: 100,000 LAK / 0.82 = 121,951 VND ✅
  // ตัวอย่าง: 10 USD / 0.000039202 = 255,097 VND ✅
  const result = sending / fxRate;
  formState.value.PAYOUT_AMOUNT = Math.floor(result);

  console.log(`💰 ${sendingCurrency} ${sending} ÷ ${fxRate} = VND ${formState.value.PAYOUT_AMOUNT}`);
};

// ─── Validators ──────────────────────────────────────────────────────────────
const validateSendAmount = async (rule, value) => {
  if (!value || value <= 0) return Promise.reject("Please enter a valid send amount");
  if (senderAccount.value && formState.value.SENDING_CURRENCY === senderAccount.value.CCY) {
    const balance = senderAccount.value.ACY_AVL_BAL || 0;
    const total = value + (formState.value.CHARGE || 0);
    if (total > balance) return Promise.reject(`Insufficient balance! Available: ${formatCurrency(balance)} ${senderAccount.value.CCY}`);
  }
  return Promise.resolve();
};

const validateExchangeRate = async (rule, value) => {
  if (isVndMode.value) return Promise.resolve();
  if (!value || value <= 0) return Promise.reject("Please enter a valid exchange rate");
  return Promise.resolve();
};

// ─── Load Initial Data ────────────────────────────────────────────────────────
const loadInitialData = () => {
  console.log("📥 Step3: Loading initial data...");

  if (props.mode === "create" && step0CustomerInfo.value && Object.keys(step0CustomerInfo.value).length > 0) {
    fillAllFromStep0();
  }

  const rawInitialData = convertProxyToPlain(props.initialData);

  if (!rawInitialData || Object.keys(rawInitialData).length === 0) {
    const storeCurrency = transferStore.step3.PAYOUT_CURRENCY;
    if (storeCurrency) formState.value.PAYOUT_CURRENCY = storeCurrency;
    return;
  }

  try {
    let senderDOB = undefined;
    if (rawInitialData.SENDER_DOB) {
      try { senderDOB = dayjs(rawInitialData.SENDER_DOB); } catch (e) { senderDOB = undefined; }
    }

    formState.value = {
      SENDER_NAME: rawInitialData.SENDER_NAME || formState.value.SENDER_NAME || "",
      SENDER_NATIONALITY: rawInitialData.SENDER_NATIONALITY || formState.value.SENDER_NATIONALITY,
      SENDER_IDENTITY_TYPE: rawInitialData.SENDER_IDENTITY_TYPE || formState.value.SENDER_IDENTITY_TYPE,
      SENDER_IDENTITY_NO: rawInitialData.SENDER_IDENTITY_NO || formState.value.SENDER_IDENTITY_NO || "",
      SENDER_DOB: senderDOB || formState.value.SENDER_DOB,
      SENDER_NO: rawInitialData.SENDER_NO || formState.value.SENDER_NO || "",
      SENDER_ADDRESS: rawInitialData.SENDER_ADDRESS || formState.value.SENDER_ADDRESS || "",
      SENDER_TYPE: rawInitialData.SENDER_TYPE || formState.value.SENDER_TYPE || "P",
      BENEFICIARY_ADDRESS: rawInitialData.BENEFICIARY_ADDRESS || "",
      BENEFICIARY_IDENTITY_NO: rawInitialData.BENEFICIARY_IDENTITY_NO || "",
      BENEFICIARY_IDENTITY_TYPE: rawInitialData.BENEFICIARY_IDENTITY_TYPE || "",
      BENEFICIARY_CONTACT_NUMBER: rawInitialData.BENEFICIARY_CONTACT_NUMBER || "",
      SENDING_AMOUNT: rawInitialData.SENDING_AMOUNT ? Number(rawInitialData.SENDING_AMOUNT) : undefined,
      SENDING_CURRENCY: rawInitialData.SENDING_CURRENCY || formState.value.SENDING_CURRENCY,
      PAYOUT_AMOUNT: rawInitialData.PAYOUT_AMOUNT ? Number(rawInitialData.PAYOUT_AMOUNT) : undefined,
      PAYOUT_CURRENCY: rawInitialData.PAYOUT_CURRENCY || transferStore.step3.PAYOUT_CURRENCY || "",
      FX_RATE: rawInitialData.FX_RATE ? Number(rawInitialData.FX_RATE) : undefined,
      CHARGE: rawInitialData.CHARGE ? Number(rawInitialData.CHARGE) : 0,
      PURPOSE: rawInitialData.PURPOSE || formState.value.PURPOSE,
      SERVICE: rawInitialData.SERVICE || formState.value.SERVICE,
      REMARK: rawInitialData.REMARK || "",
      SENDER_CIF: step0Data.value.cif || rawInitialData.SENDER_CIF || "",
      SENDER_ACCOUNT_NO: senderAccount.value?.ACC_FCC || rawInitialData.SENDER_ACCOUNT_NO || "",
      SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY || rawInitialData.SENDER_ACCOUNT_CURRENCY || "",
      SENDER_ACCOUNT_BALANCE: senderAccount.value?.ACY_AVL_BAL || rawInitialData.SENDER_ACCOUNT_BALANCE || 0,
    };

    // sync fxRateInput string
    if (formState.value.FX_RATE) {
      const isLak = formState.value.SENDING_CURRENCY === "LAK";
      fxRateInput.value = isLak
        ? formState.value.FX_RATE.toFixed(4)
        : formState.value.FX_RATE.toFixed(2);
    }

    hasInitialized.value = true;

    if (formState.value.SENDING_AMOUNT && formState.value.FX_RATE) {
      nextTick(() => calculatePayoutAmount());
    }
  } catch (error) {
    console.error("❌ Step3: Error loading initial data:", error);
  }
};

// ─── Watchers ─────────────────────────────────────────────────────────────────
watch(() => transferStore.step3.PAYOUT_CURRENCY, (v) => { if (v && !formState.value.PAYOUT_CURRENCY) formState.value.PAYOUT_CURRENCY = v; }, { immediate: true });

watch(() => props.initialData, (newData) => {
  const rawData = convertProxyToPlain(newData);
  if (rawData && Object.keys(rawData).length > 0 && !hasInitialized.value) loadInitialData();
}, { immediate: true, deep: true });

watch(() => props.mode, (newMode) => {
  if (newMode === "edit" && props.initialData && !hasInitialized.value) nextTick(() => loadInitialData());
}, { immediate: true });

watch(() => props.senderAccountData, (newData) => {
  if (newData && Object.keys(newData).length > 0) nextTick(() => loadInitialData());
}, { immediate: true, deep: true });

watch(() => props.customerInfo, (newData) => {
  if (newData && Object.keys(newData).length > 0) nextTick(() => loadInitialData());
}, { immediate: true, deep: true });

onMounted(() => {
  if (!hasInitialized.value) loadInitialData();
});

// ─── Submit ───────────────────────────────────────────────────────────────────
const handleSubmit = () => {
  const dob = formState.value.SENDER_DOB ? dayjs(formState.value.SENDER_DOB).format("YYYY-MM-DD") : "";
  if (!dob) { message.error("Date of birth is required"); return; }
  if (!formState.value.SENDING_AMOUNT || formState.value.SENDING_AMOUNT <= 0) { message.error("Please enter a valid send amount"); return; }
  if (!isVndMode.value && (!formState.value.FX_RATE || formState.value.FX_RATE <= 0)) { message.error("Please enter a valid exchange rate"); return; }
  if (!formState.value.SENDER_NAME) { message.error("Please enter sender name"); return; }
  if (isInsufficientBalance.value) { message.error("Insufficient balance in sender account!"); return; }

  const payload = {
    ...formState.value,
    SENDER_DOB: dob,
    SENDER_CIF: step0Data.value.cif,
    SENDER_ACCOUNT: senderAccount.value,
    CUSTOMER_INFO: step0CustomerInfo.value,
    SENDER_ACCOUNT_NO: senderAccount.value?.ACC_FCC,
    SENDER_ACCOUNT_NAME: step0CustomerInfo.value?.FULLNAME,
    SENDER_ACCOUNT_CURRENCY: senderAccount.value?.CCY,
    SENDER_ACCOUNT_BALANCE: senderAccount.value?.ACY_AVL_BAL,
  };

  console.log("➡️ Step3: Emitting submit", payload);
  emit("submit", payload);
};
</script>

<style scoped>
.step3-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
}
.transfer-form {
  width: 100%;
}

/* Header */
.header-section { margin-bottom: 20px; text-align: center; flex-shrink: 0; }
.step-indicator {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 16px;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border-radius: 20px; margin-bottom: 12px;
  box-shadow: 0 3px 10px rgba(10,20,110,0.3);
}
.step-number {
  width: 24px; height: 24px; background: white; color: #0a146e;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 12px;
}
.step-text { color: white; font-weight: 600; font-size: 12px; letter-spacing: 0.3px; }
.page-title { font-size: 20px; font-weight: 700; color: #0a146e; margin: 0 0 4px; }
.page-subtitle { font-size: 14px; color: #666; margin: 0; line-height: 1.4; }

/* Read-only field */
.read-only-field {
  margin-bottom: 16px; padding: 12px;
  background: #f8f9fa; border-radius: 8px; border: 1px solid #e9ecef;
}
.field-label { font-size: 12px; font-weight: 600; color: #6c757d; margin-bottom: 4px; }
.field-value { font-size: 14px; font-weight: 700; color: #0A146E; font-family: 'Monaco', 'Courier New', monospace; }

/* Grid */
.form-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 24px;
  margin-bottom: 20px; align-items: start;
}
.form-column { display: flex; flex-direction: column; gap: 20px; }

/* Card */
.form-section {
  background: white; border-radius: 16px;
  box-shadow: 0 4px 16px rgba(10,20,110,0.08);
  border: 1px solid rgba(10,20,110,0.06);
}
.form-section :deep(.ant-card-head) { border-bottom: 1px solid rgba(10,20,110,0.1); padding: 16px; }
.form-section :deep(.ant-card-body) { padding: 20px; }
.compact-form { display: flex; flex-direction: column; gap: 10px; padding: 4px 0; }

.section-header { display: flex; align-items: center; gap: 12px; font-size: 16px; font-weight: 700; color: #0a146e; }
.section-icon { font-size: 18px; color: #0a146e; }

/* Form items */
.form-item { margin-bottom: 0; }
.form-item :deep(.ant-form-item-label) { padding-bottom: 6px; }
.form-item :deep(.ant-form-item-label > label) { font-size: 13px; font-weight: 600; color: #0a146e; height: auto; }
.form-item :deep(.ant-form-item-explain) { font-size: 12px; margin-top: 4px; }

/* Inputs */
.custom-input :deep(.ant-input) {
  border-radius: 10px; border: 2px solid #e8e8e8;
  padding: 8px 16px; font-size: 14px; font-weight: 500;
  transition: all 0.3s ease; height: 44px;
}
.custom-input :deep(.ant-input):hover { border-color: #0a146e; }
.custom-input :deep(.ant-input-focused) { border-color: #0a146e !important; box-shadow: 0 0 0 3px rgba(10,20,110,0.1) !important; }
.input-icon { color: #0a146e; margin-right: 8px; font-size: 14px; }
.fill-btn { padding: 0; height: auto; color: #0a146e !important; }
.fill-btn:hover { color: #1a2ba5 !important; }

/* Rate input special */
.rate-input :deep(.ant-input) { font-size: 16px; font-weight: 700; color: #0a146e; }
.rate-input :deep(.ant-input-prefix) {
  font-size: 11px; font-weight: 600; color: #888;
  margin-right: 6px; white-space: nowrap;
}
.rate-prefix { font-size: 11px; color: #888; font-weight: 600; }

/* Select */
.custom-select :deep(.ant-select-selector) {
  border-radius: 10px !important; border: 2px solid #e8e8e8 !important;
  padding: 8px 16px !important; font-size: 14px; font-weight: 500;
  height: 44px !important; display: flex !important; align-items: center !important;
}
.custom-select :deep(.ant-select-selector):hover { border-color: #0a146e !important; }
.flag { margin-right: 8px; font-size: 14px; }

/* Date picker */
.custom-datepicker :deep(.ant-picker) {
  border-radius: 10px; border: 2px solid #e8e8e8;
  padding: 8px 16px; font-size: 14px; font-weight: 500; width: 100%; height: 44px;
}
.custom-datepicker :deep(.ant-picker):hover { border-color: #0a146e; }

/* Input number */
.custom-input-number { width: 100%; }
.custom-input-number :deep(.ant-input-number) { width: 100%; height: 44px; }
.custom-input-number :deep(.ant-input-number-input) {
  border-radius: 10px; border: 2px solid #e8e8e8;
  padding: 8px 16px; font-size: 14px; font-weight: 500; height: 100%;
}
.currency-select { width: 80px; }
.currency-select :deep(.ant-select-selector) { height: 42px !important; border-radius: 10px 0 0 10px !important; }
.currency-display { font-weight: 600; color: #0a146e; padding: 0 12px; }

/* Balance */
.balance-check { margin-top: 6px; font-size: 12px; color: #6b7280; font-weight: 500; }
.balance-check.insufficient { color: #dc2626; font-weight: 600; }
.insufficient-text { margin-left: 8px; font-weight: 700; }

/* Minimum balance warning */
.min-balance-warning {
  margin-top: 8px; padding: 8px 10px;
  background: #fff1f0; border: 1px solid #ffa39e;
  border-radius: 6px; color: #cf1322;
  font-size: 12px; font-weight: 600; line-height: 1.5;
}

/* Rate info */
.rate-info { margin-top: 6px; font-size: 12px; color: #00bd29; font-weight: 600; }

/* Rate guide box */
.rate-guide {
  margin-top: 4px; padding: 8px 12px;
  background: linear-gradient(135deg, #f0f4ff 0%, #e8ecf7 100%);
  border-radius: 8px; border: 1px solid rgba(10,20,110,0.1);
  display: flex; align-items: flex-start; gap: 8px;
  font-size: 12px; color: #4a5568; font-weight: 500; line-height: 1.5;
}
.rate-guide-icon { color: #0a146e; font-size: 13px; margin-top: 1px; flex-shrink: 0; }

/* Textarea */
.custom-textarea :deep(.ant-input) {
  border-radius: 10px; border: 2px solid #e8e8e8;
  padding: 12px 16px; font-size: 14px; font-weight: 500; resize: vertical; min-height: 50px;
}
.custom-textarea :deep(.ant-input):hover { border-color: #0a146e; }

/* Buttons */
.action-buttons { flex-shrink: 0; padding-top: 24px; border-top: 2px solid #f0f0f0; }
.back-btn {
  height: 48px; border-radius: 12px; font-size: 14px; font-weight: 600;
  border: 2px solid #e8e8e8; color: #666; transition: all 0.3s ease;
}
.back-btn:hover { border-color: #0a146e; color: #0a146e; background: #f8f9fd; }
.submit-btn {
  height: 48px; border-radius: 12px; font-size: 14px; font-weight: 700;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border: none; box-shadow: 0 4px 12px rgba(10,20,110,0.3); transition: all 0.3s ease;
}
.submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(10,20,110,0.4); }
.submit-btn:disabled { background: #d9d9d9; box-shadow: none; transform: none; cursor: not-allowed; }

/* Responsive */
@media (max-width: 1024px) { .form-grid { gap: 20px; } .form-column { gap: 16px; } }
@media (max-width: 768px) {
  .step3-container { padding: 12px; height: auto; }
  .form-grid { grid-template-columns: 1fr; gap: 16px; }
  .page-title { font-size: 18px; }
  .back-btn, .submit-btn { height: 44px; font-size: 13px; }
}
@media (max-width: 480px) {
  .step3-container { padding: 8px; }
  .form-section :deep(.ant-card-body) { padding: 16px; }
  .compact-form { gap: 12px; }
}
</style>