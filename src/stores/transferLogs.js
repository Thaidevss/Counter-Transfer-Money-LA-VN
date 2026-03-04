import { defineStore } from "pinia";
import { transferService } from "../services/transferLogService";
import { ref, computed } from "vue";

export const useTransferStore = defineStore("transfer", () => {
  // State
  const allLogs = ref([]);
  const selectedLog = ref(null);
  const loading = ref(false);
  const exportLoading = ref(false);
  
  const pagination = ref({
    current: 1,
    pageSize: 12,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => `Total ${total} items`,
    pageSizeOptions: ['10', '12', '20', '50', '100']
  });

  const filters = ref({
    search: '',
    status: '',
    errorCode: '',
    origin: '',
    startDate: '',
    endDate: '',
    sortBy: 'createDate',
    sortOrder: 'desc'
  });

  // Computed - Filtered Logs
  const filteredLogs = computed(() => {
    let result = [...allLogs.value];

    // Search filter - ค้นหาในทุกฟิลด์ที่เกี่ยวข้อง
    if (filters.value.search) {
      const searchLower = filters.value.search.toLowerCase();
      result = result.filter(log => {
        const reqId = log.reqId?.toLowerCase() || '';
        const transSeq = log.transSeq?.toLowerCase() || '';
        const payerId = log.payerId?.toLowerCase() || '';
        const payerName = log.payerName?.toLowerCase() || '';
        const receiveName = log.receiveName?.toLowerCase() || '';
        const receiveAccount = log.receiveAccount?.toLowerCase() || '';
        
        return reqId.includes(searchLower) ||
               transSeq.includes(searchLower) ||
               payerId.includes(searchLower) ||
               payerName.includes(searchLower) ||
               receiveName.includes(searchLower) ||
               receiveAccount.includes(searchLower);
      });
    }

    // Status filter (based on processStep)
    if (filters.value.status) {
      result = result.filter(log => 
        log.processStep?.toLowerCase().includes(filters.value.status.toLowerCase())
      );
    }

    // Error code filter
    if (filters.value.errorCode) {
      result = result.filter(log => 
        log.errorCode === filters.value.errorCode
      );
    }

    // Origin filter
    if (filters.value.origin) {
      result = result.filter(log => 
        log.origin === filters.value.origin
      );
    }

    // Date range filter
    if (filters.value.startDate && filters.value.endDate) {
      const startDate = new Date(filters.value.startDate);
      const endDate = new Date(filters.value.endDate);
      endDate.setHours(23, 59, 59, 999);

      result = result.filter(log => {
        const logDate = new Date(log.createDate);
        return logDate >= startDate && logDate <= endDate;
      });
    }

    // Sorting
    if (filters.value.sortBy) {
      result.sort((a, b) => {
        let aVal, bVal;
        
        switch(filters.value.sortBy) {
          case 'createDate':
            aVal = new Date(a.createDate);
            bVal = new Date(b.createDate);
            break;
          case 'sendAmount':
            aVal = parseFloat(a.sendAmount || 0);
            bVal = parseFloat(b.sendAmount || 0);
            break;
          case 'payoutAmount':
            aVal = parseFloat(a.payoutAmount || 0);
            bVal = parseFloat(b.payoutAmount || 0);
            break;
          default:
            aVal = a[filters.value.sortBy] || '';
            bVal = b[filters.value.sortBy] || '';
        }

        if (filters.value.sortOrder === 'asc') {
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        } else {
          return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
        }
      });
    }

    return result;
  });

  // Computed - Paginated Logs
  const paginatedLogs = computed(() => {
    const start = (pagination.value.current - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    return filteredLogs.value.slice(start, end);
  });

  // Computed - Statistics
  const stats = computed(() => {
    const logs = filteredLogs.value;
    
    // Count by processStep
    const successCount = logs.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      return step.includes('success') || step.includes('transfer');
    }).length;
    
    const failedCount = logs.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      return step.includes('failed') || step === 'failed';
    }).length;
    
    const processingCount = logs.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      return step === 'processing';
    }).length;
    
    const pendingCount = logs.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      return step === 'pending';
    }).length;
    
    const authorizedCount = logs.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      return step.includes('authorized');
    }).length;
    
    return {
      total: logs.length,
      success: successCount,
      failed: failedCount,
      processing: processingCount,
      pending: pendingCount,
      authorized_level1: authorizedCount
    };
  });

  // Actions
  async function fetchAllLogs() {
    try {
      loading.value = true;
      
      console.log('🔍 Fetching all logs...');
      
      const response = await transferService.getTransferLogs({
        limit: 10000
      });
      
      console.log('📦 Raw API Response:', response);
      
      // Handle different response structures
      let data = null;
      
      if (response?.data?.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response)) {
        data = response;
      }
      
      console.log('📋 Processed data:', data);
      console.log('🔢 Data length:', data?.length || 0);
      
      if (data && Array.isArray(data) && data.length > 0) {
        allLogs.value = data;
        updatePagination();
        console.log('✅ Logs loaded successfully:', allLogs.value.length);
        console.log('📊 First log sample:', allLogs.value[0]);
      } else {
        console.warn('⚠️ No valid data found in response');
        allLogs.value = [];
      }
      
      return response;
    } catch (error) {
      console.error('❌ Error fetching all logs:', error);
      allLogs.value = [];
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function fetchAllTransferUploadLogs() {
    try {
      loading.value = true;
      
      console.log('🔍 Fetching all transfer upload logs...');
      
      const response = await transferService.getTransferUploadLogs({
        limit: 10000
      });
      
      console.log('📦 Raw API Response:', response);
      
      // Handle different response structures
      let data = null;
      
      if (response?.data?.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response)) {
        data = response;
      }
      
      console.log('📋 Processed data:', data);
      console.log('🔢 Data length:', data?.length || 0);
      
      if (data && Array.isArray(data) && data.length > 0) {
        allLogs.value = data;
        updatePagination();
        console.log('✅ Logs loaded successfully:', allLogs.value.length);
        console.log('📊 First log sample:', allLogs.value[0]);
      } else {
        console.warn('⚠️ No valid data found in response');
        allLogs.value = [];
      }
      
      return response;
    } catch (error) {
      console.error('❌ Error fetching all logs:', error);
      allLogs.value = [];
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function fetchTransferLogDetail(id) {
    try {
      loading.value = true;
      
      // ค้นหาจาก allLogs ก่อน
      const log = allLogs.value.find(log => log.id === id);
      
      if (log) {
        selectedLog.value = log;
        return { success: true, data: log };
      }
      
      // ถ้าไม่เจอ ลอง API
      const response = await transferService.getTransferLogDetail(id);
      
      if (response.success || response.statusCode === 200) {
        selectedLog.value = response.data;
      }
      
      return response;
    } catch (error) {
      console.error("Error fetching transfer log detail:", error);
      // Fallback: หาจาก allLogs
      const log = allLogs.value.find(log => log.id === id);
      if (log) {
        selectedLog.value = log;
      }
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function exportLogs() {
    try {
      exportLoading.value = true;
      
      const params = {
        ...filters.value,
        format: 'xlsx'
      };

      const response = await transferService.exportLogs(params);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transfer-logs-${new Date().getTime()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return response;
    } catch (error) {
      console.error("Error exporting logs:", error);
      throw error;
    } finally {
      exportLoading.value = false;
    }
  }

  function updatePagination() {
    pagination.value.total = filteredLogs.value.length;
  }

  function setFilters(newFilters) {
    filters.value = {
      ...filters.value,
      ...newFilters
    };
    pagination.value.current = 1; // Reset to first page
    updatePagination();
  }

  function setPagination(newPagination) {
    pagination.value = {
      ...pagination.value,
      ...newPagination
    };
  }

  function resetFilters() {
    filters.value = {
      search: '',
      status: '',
      errorCode: '',
      origin: '',
      startDate: '',
      endDate: '',
      sortBy: 'createDate',
      sortOrder: 'desc'
    };
    pagination.value.current = 1;
    updatePagination();
  }

  function getStatusCount(status) {
    return filteredLogs.value.filter(log => {
      const step = log.processStep?.toLowerCase() || '';
      switch(status.toLowerCase()) {
        case 'success':
          return step.includes('success') || step.includes('transfer');
        case 'failed':
          return step === 'failed' || step.includes('failed');
        case 'processing':
          return step === 'processing';
        case 'pending':
          return step === 'pending';
        case 'authorized':
          return step.includes('authorized');
        default:
          return step === status.toLowerCase();
      }
    }).length;
  }

  function getLogCount() {
    return allLogs.value.length;
  }

  return {
    // State
    allLogs,
    transferLogs: allLogs, // Alias for backward compatibility
    selectedLog,
    loading,
    exportLoading,
    pagination,
    filters,
    
    // Computed
    filteredLogs,
    paginatedLogs,
    stats,
    
    // Actions
    fetchAllLogs,
    fetchAllTransferUploadLogs,
    fetchTransferLogDetail,
    exportLogs,
    setFilters,
    setPagination,
    resetFilters,
    getStatusCount,
    getLogCount
  };
});