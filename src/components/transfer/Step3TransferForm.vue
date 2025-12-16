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
                </a-input>
              </a-form-item>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.nationality.label')"
                    name="SENDER_NATIONALITY"
                    :rules="[
                      { required: true, message: $t('step3.sections.senderInfo.fields.nationality.label') + ' ' + $t('form.validation.required') },
                    ]"
                    class="form-item"
                  >
                    <a-select
                      v-model:value="formState.SENDER_NATIONALITY"
                      :placeholder="$t('step3.sections.senderInfo.fields.nationality.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="VN">
                        <span class="flag">🇻🇳</span> {{ $t('step3.nationalities.VN') }}
                      </a-select-option>
                      <a-select-option value="LA">
                        <span class="flag">🇱🇦</span> {{ $t('step3.nationalities.LA') }}
                      </a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.idType.label')"
                    name="SENDER_IDENTITY_TYPE"
                    :rules="[
                      { required: true, message: $t('step3.sections.senderInfo.fields.idType.label') + ' ' + $t('form.validation.required') },
                    ]"
                    class="form-item"
                  >
                    <a-select
                      v-model:value="formState.SENDER_IDENTITY_TYPE"
                      :placeholder="$t('step3.sections.senderInfo.fields.idType.placeholder')"
                      size="large"
                      class="custom-select"
                    >
                      <a-select-option value="ID">{{ $t('step3.idTypes.ID') }}</a-select-option>
                      <a-select-option value="PP">{{ $t('step3.idTypes.PP') }}</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.idNumber.label')"
                name="SENDER_IDENTITY_NO"
                :rules="[{ required: true, message: $t('step3.sections.senderInfo.fields.idNumber.label') + ' ' + $t('form.validation.required') }]"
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
                </a-input>
              </a-form-item>

              <a-row :gutter="[12, 12]">
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.senderInfo.fields.dateOfBirth.label')"
                    name="SENDER_DOB"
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
                    class="form-item"
                  >
                    <a-input
                      v-model:value="formState.SENDER_NO"
                      :placeholder="$t('step3.sections.senderInfo.fields.senderNo.placeholder')"
                      size="large"
                      class="custom-input"
                    >
                      <template #prefix>
                         <idcard-outlined class="input-icon" />
                      </template>
                    </a-input>
                  </a-form-item>
                </a-col>
              </a-row>

              <a-form-item
                :label="$t('step3.sections.senderInfo.fields.address.label')"
                name="SENDER_ADDRESS"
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
            </div>
          </a-card>
        </div>

        <!-- Right Column - Transfer & Additional Info -->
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
                <a-col :span="12">
                  <a-form-item
                    :label="$t('step3.sections.transferAmount.fields.sendAmount.label')"
                    name="SENDING_AMOUNT"
                    :rules="[
                      { required: true, message: $t('step3.validation.required.sendAmount') },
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
                    >
                      <template #addonBefore>
                        <a-select
                          v-model:value="formState.SENDING_CURRENCY"
                          class="currency-select"
                          @change="calculatePayoutAmount"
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
                    />
                    <div class="rate-info">
                      {{ $t('step3.sections.transferAmount.fields.exchangeRate.info', { 
                        currency: formState.SENDING_CURRENCY, 
                        rate: formState.FX_RATE || "0.0000" 
                      }) }}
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
                  >
                    <a-input
                      v-model:value="formState.PURPOSE"
                      :placeholder="$t('step3.sections.additionalInfo.fields.purpose.placeholder')"
                      size="large"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item
                    label="Service Type"
                    name="SERVICE"
                    class="form-item"
                  >
                    <a-select
                      v-model:value="formState.SERVICE"
                      placeholder="Select service"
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
                  :rows="2"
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
import { ref, onMounted, watch, nextTick } from "vue";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  UserOutlined,
  IdcardOutlined,
  PhoneOutlined,
  DollarCircleOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons-vue";
import { useTransferStore } from "../../stores/transfer";
import { message } from "ant-design-vue";
import DebugInfo from "../DebugInfo.vue";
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
});

const emit = defineEmits(["submit", "back"]);

const transferStore = useTransferStore();

// const serviceTypes = computed(() => ({
//   '1': t('step3.serviceTypes.1'),
//   '2': t('step3.serviceTypes.2'),
//   '3': t('step3.serviceTypes.3'),
//   '4': t('step3.serviceTypes.4'),
//   '5': t('step3.serviceTypes.5'),
//   '6': t('step3.serviceTypes.6')
// }))

const formState = ref({
  SENDER_NAME: "",
  SENDER_NATIONALITY: "VN",
  SENDER_IDENTITY_TYPE: "ID",
  SENDER_IDENTITY_NO: "",
  SENDER_DOB: undefined,
  SENDER_NO: "",
  SENDER_ADDRESS: "",
  SENDING_AMOUNT: undefined,
  SENDING_CURRENCY: "LAK",
  PAYOUT_AMOUNT: undefined,
  PAYOUT_CURRENCY: "",
  FX_RATE: undefined,
  CHARGE: 0,
  PURPOSE: "",
  SERVICE: "2",
  REMARK: "",
});

const hasInitialized = ref(false);
const convertProxyToPlain = (data) => {
  if (!data) return data;
  return isProxy(data) ? toRaw(data) : data;
};

const loadInitialData = () => {
  console.log("📥 Step3: Loading initial data...", props.initialData);
  console.log("🔍 PAYOUT_CURRENCY in initialData:", props.initialData?.PAYOUT_CURRENCY);

  const rawInitialData = convertProxyToPlain(props.initialData);

  if (!rawInitialData || Object.keys(rawInitialData).length === 0) {
    console.log("⚠️ Step3: No initial data provided");
    
    // ✅ ถ้าไม่มี initialData ให้ดึงจาก store
    const storeCurrency = transferStore.step3.PAYOUT_CURRENCY
    if (storeCurrency) {
      formState.value.PAYOUT_CURRENCY = storeCurrency
      console.log("✅ Loaded PAYOUT_CURRENCY from store:", storeCurrency)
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
      SENDER_NAME: rawInitialData.SENDER_NAME || "",
      SENDER_NATIONALITY: rawInitialData.SENDER_NATIONALITY || "VN",
      SENDER_IDENTITY_TYPE: rawInitialData.SENDER_IDENTITY_TYPE || "ID",
      SENDER_IDENTITY_NO: rawInitialData.SENDER_IDENTITY_NO || "",
      SENDER_DOB: senderDOB,
      SENDER_NO: rawInitialData.SENDER_NO || "",
      SENDER_ADDRESS: rawInitialData.SENDER_ADDRESS || "",
      SENDING_AMOUNT: rawInitialData.SENDING_AMOUNT ? Number(rawInitialData.SENDING_AMOUNT) : undefined,
      SENDING_CURRENCY: rawInitialData.SENDING_CURRENCY,
      PAYOUT_AMOUNT: rawInitialData.PAYOUT_AMOUNT ? Number(rawInitialData.PAYOUT_AMOUNT) : undefined,
      PAYOUT_CURRENCY: rawInitialData.PAYOUT_CURRENCY || transferStore.step3.PAYOUT_CURRENCY || "", 
      FX_RATE: rawInitialData.FX_RATE ? Number(rawInitialData.FX_RATE) : undefined,
      CHARGE: rawInitialData.CHARGE ? Number(rawInitialData.CHARGE) : 0,
      PURPOSE: rawInitialData.PURPOSE ,
      SERVICE: rawInitialData.SERVICE || "2",
      REMARK: rawInitialData.REMARK || "",
    };

    console.log("✅ Step3: Form state loaded:", JSON.parse(JSON.stringify(formState.value)));
    console.log("🔍 PAYOUT_CURRENCY in formState:", formState.value.PAYOUT_CURRENCY);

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

watch(
  () => transferStore.step3.PAYOUT_CURRENCY,
  (newCurrency) => {
    if (newCurrency && !formState.value.PAYOUT_CURRENCY) {
      formState.value.PAYOUT_CURRENCY = newCurrency
      console.log('✅ Set PAYOUT_CURRENCY from store:', newCurrency)
    }
  },
  { immediate: true }
)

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

onMounted(() => {
  console.log("🚀 Step3 mounted");
  console.log("📋 Mode:", props.mode);
  console.log("📋 Initial data:", props.initialData);
  console.log("📋 Has initialized:", hasInitialized.value);

  if (
    !hasInitialized.value &&
    props.initialData &&
    Object.keys(props.initialData).length > 0
  ) {
    console.log("🔄 Step3: Loading data on mount");
    loadInitialData();
  }
});

function calculatePayoutAmount() {
  if (formState.value.SENDING_AMOUNT && formState.value.FX_RATE) {
    formState.value.PAYOUT_AMOUNT = Math.round(
      formState.value.SENDING_AMOUNT * formState.value.FX_RATE
    );
    console.log("💰 Calculated payout amount:", formState.value.PAYOUT_AMOUNT);
  }
}

// function handleSubmit() {
//   console.log("📝 Step3: Form submitted");
//   console.log("📄 Form data:", JSON.parse(JSON.stringify(formState.value)));

//   // Validate required fields
//   if (!formState.value.SENDING_AMOUNT || formState.value.SENDING_AMOUNT <= 0) {
//     message.error("Please enter a valid send amount");
//     return;
//   }

//   if (!formState.value.FX_RATE || formState.value.FX_RATE <= 0) {
//     message.error("Please enter a valid exchange rate");
//     return;
//   }

//   if (!formState.value.SENDER_NAME) {
//     message.error("Please enter sender name");
//     return;
//   }

//   console.log("➡️ Step3: Emitting submit with data");
//   emit("submit", { ...formState.value });
// }

function handleSubmit() {
  // แปลง SENDER_DOB ให้เป็น string YYYY-MM-DD
  const dob = formState.value.SENDER_DOB
    ? dayjs(formState.value.SENDER_DOB).format("YYYY-MM-DD")
    : "";

  // Validate DOB
  if (!dob) {
    message.error("Date of birth is required");
    return;
  }

  // อัปเดต formState ให้ส่งไป backend
  const payload = { ...formState.value, SENDER_DOB: dob };

  // Validateอื่นๆ
  if (!payload.SENDING_AMOUNT || payload.SENDING_AMOUNT <= 0) {
    message.error("Please enter a valid send amount");
    return;
  }

  if (!payload.FX_RATE || payload.FX_RATE <= 0) {
    message.error("Please enter a valid exchange rate");
    return;
  }

  if (!payload.SENDER_NAME) {
    message.error("Please enter sender name");
    return;
  }

  console.log("➡️ Step3: Emitting submit with data", payload);
  emit("submit", payload);
}

</script>

<style scoped>
.step3-container {
  max-width: 1200px;
  margin: 0 auto;
  height: 80vh;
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

/* Edit Alert */
.edit-alert {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #faad14;
  background: #fffbe6;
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
  font-size: 18px;
  font-weight: 700;
  color: #0a146e;
  margin: 0 0 4px 0;
  letter-spacing: -0.3px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}

.page-subtitle {
  font-size: 13px;
  color: #666;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

/* Main Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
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

.form-section :deep(.ant-card-body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
}

.compact-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #0a146e;
  margin-bottom: 8px;
}

.section-icon {
  font-size: 18px;
  color: #0a146e;
}

/* Form Items */
.form-item {
  margin-bottom: 0;
}

.form-item :deep(.ant-form-item-label) {
  padding-bottom: 4px;
}

.form-item :deep(.ant-form-item-label > label) {
  font-size: 13px;
  font-weight: 600;
  color: #0a146e;
  height: auto;
}

/* Input Styling */
.custom-input :deep(.ant-input) {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 40px;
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
  margin-right: 6px;
  font-size: 14px;
}

/* Select Styling */
.custom-select :deep(.ant-select-selector) {
  border-radius: 8px !important;
  border: 2px solid #e8e8e8 !important;
  padding: 6px 12px !important;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 40px !important;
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
  margin-right: 6px;
  font-size: 14px;
}

/* Date Picker Styling */
.custom-datepicker :deep(.ant-picker) {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  width: 100%;
  height: 40px;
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
  height: 40px;
}

.custom-input-number :deep(.ant-input-number-input) {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  height: 100%;
}

.custom-input-number :deep(.ant-input-number-handler-wrap) {
  border-radius: 0 8px 8px 0;
}

.currency-select {
  width: 80px;
}

.currency-select :deep(.ant-select-selector) {
  height: 38px !important;
}

.currency-display {
  font-weight: 600;
  color: #0a146e;
  padding: 0 8px;
}

/* Textarea Styling */
.custom-textarea :deep(.ant-input) {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
  padding: 8px 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  resize: vertical;
  min-height: 60px;
}

.custom-textarea :deep(.ant-input):hover {
  border-color: #0a146e;
}

.custom-textarea :deep(.ant-input-focused) {
  border-color: #0a146e !important;
  box-shadow: 0 0 0 3px rgba(10, 20, 110, 0.1) !important;
}

/* Helper Text */
.rate-info {
  margin-top: 4px;
  font-size: 11px;
  color: #00bd29;
  font-weight: 600;
}

/* Action Buttons */
.action-buttons {
  flex-shrink: 0;
  padding-top: 16px;
  border-top: 2px solid #f0f0f0;
}

.back-btn {
  height: 44px;
  border-radius: 10px;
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
  height: 44px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(135deg, #0a146e 0%, #1a2ba5 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.3);
  transition: all 0.3s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(10, 20, 110, 0.4);
}

/* Responsive */
@media (max-width: 1024px) {
  .form-grid {
    gap: 16px;
  }

  .form-column {
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .step3-container {
    padding: 12px;
    height: 85vh;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .section-header {
    font-size: 15px;
  }

  .back-btn,
  .submit-btn {
    height: 42px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .step3-container {
    padding: 8px;
  }

  .form-section :deep(.ant-card-body) {
    padding: 12px;
  }

  .compact-form {
    gap: 10px;
  }
}
</style>
