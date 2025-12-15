<template>
  <div class="debug-info" v-if="showDebug">
    <a-card title="🔍 Debug Info - Step3" size="small">
      <pre>Mode: {{ mode }}</pre>
      <pre>Initial Data: {{ JSON.stringify(initialData, null, 2) }}</pre>
      <pre>Form State: {{ JSON.stringify(formState, null, 2) }}</pre>
      <pre>Has Initialized: {{ hasInitialized }}</pre>
    </a-card>
  </div>
</template>

<script setup>
defineProps({
  mode: String,
  initialData: Object,
  formState: Object,
  hasInitialized: Boolean,
  showDebug: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
.debug-info {
  margin: 10px 0;
}
.debug-info pre {
  font-size: 12px;
  background: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
}
</style>