import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { batchService } from '../services/uploadContactService'
import { message } from 'ant-design-vue'

export const useBatchStore = defineStore('batch', () => {
  // State
  const batches = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  // Current selected batch for details view
  const selectedBatch = ref(null)
  
  // Statistics
  const batchStatistics = ref({
    total: 0,
    pending: 0,
    authorized_level1: 0,
    authorized_level2: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    rejected: 0,
    deleted: 0,
  })

  // Getters
  const pendingBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'pending')
  })

  const authorizedLevel1Batches = computed(() => {
    return batches.value.filter(batch => batch.status === 'authorized_level1')
  })

  const processingBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'processing')
  })

  const completedBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'completed')
  })

  const failedBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'failed')
  })

  const rejectedBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'rejected')
  })

  const deletedBatches = computed(() => {
    return batches.value.filter(batch => batch.status === 'deleted')
  })

  // const deletedBatches = computed(() => {
  //   return batches.value.filter(
  //     batch => batch.status?.toLowerCase() === 'deleted'
  //   )
  // })




  // Get current user info
  const getCurrentUser = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user')) || {}
      return {
        userId: user.USERAD || user.username || 'system',
        userName: user.EMPNAME || user.displayName || 'System User',
        userRole: user.ROLE_NAME || user.role || 'user'
      }
    } catch (error) {
      console.error('Error getting current user:', error)
      return {
        userId: 'system',
        userName: 'System User',
        userRole: 'user'
      }
    }
  }

  // Actions
  const fetchAllBatches = async () => {
    try {
      loading.value = true
      error.value = null

      const response = await batchService.getAllBatches()
      
      // Store batches
      batches.value = response.batches || []
      
      // Update statistics
      if (response.total !== undefined) {
        batchStatistics.value.total = response.total
        
        // Count by status
        const statusCounts = batches.value.reduce((acc, batch) => {
          const status = batch.status || 'unknown'
          acc[status] = (acc[status] || 0) + 1
          return acc
        }, {})
        
        batchStatistics.value = {
          ...batchStatistics.value,
          ...statusCounts
        }
      }
      
      return batches.value
    } catch (err) {
      error.value = err.message || 'Failed to fetch batches'
      console.error('Error fetching batches:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // ใน store (uploadContact.js)
const fetchBatchesByStatus = async (status) => {
  try {
    loading.value = true;
    error.value = null;

    const response = await batchService.getBatchesByStatus(status);
    const batchesData = response.data?.batches || response.batches || [];

    // ✅ แก้ไข: แทนที่ข้อมูลเก่าทั้งหมดด้วยข้อมูลใหม่
    if (Array.isArray(batchesData)) {
      batches.value = batchesData; // 👈 replace แทนที่จะ merge
    } else {
      batches.value = [];
    }

    // อัพเดท statistics
    const statusCounts = batches.value.reduce((acc, batch) => {
      const s = batch.status || 'unknown';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    
    batchStatistics.value = { 
      total: batches.value.length, 
      ...statusCounts 
    };

    return batches.value;
  } catch (err) {
    console.error(err);
    error.value = err.message || `Failed to fetch ${status} batches`;
    throw err;
  } finally {
    loading.value = false;
  }
}

const rejectBatch = async (batchId, rejectBy, rejectReason, options = {}) => {
  try {
    loading.value = true
    error.value = null

    // If rejectBy not provided, get from current user
    if (!rejectBy) {
      const currentUser = getCurrentUser()
      rejectBy = currentUser.userId || currentUser.userName || 'system'
    }

    console.log('🚀 Rejecting batch:', { batchId, rejectBy, rejectReason })

    const response = await batchService.rejectedBatch(batchId, rejectBy, rejectReason)
    
    console.log('✅ Batch rejected successfully:', response)

    // Update local state
    const index = batches.value.findIndex(b => b.batchId === batchId)
    if (index !== -1) {
      batches.value[index] = {
        ...batches.value[index],
        status: 'rejected',
        rejectedBy: rejectBy,
        rejectedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }

    // Update selected batch if it's the one being rejected
    if (selectedBatch.value?.batchId === batchId) {
      selectedBatch.value = batches.value[index]
    }

    // Update statistics
    batchStatistics.value.rejected = (batchStatistics.value.rejected || 0) + 1
    if (batches.value[index]?.status === 'pending') {
      batchStatistics.value.pending = Math.max(0, (batchStatistics.value.pending || 0) - 1)
    }

    // Show success message
    message.success(`Batch ${batchId} rejected successfully`)

    // Call user-provided success callback if exists
    if (options.onSuccess) {
      options.onSuccess(response)
    }

    return response
  } catch (err) {
    error.value = err.message || `Failed to reject batch ${batchId}`
    console.error('❌ Error rejecting batch:', err)

    // Extract API response from error
    let apiResponse = null
    if (err.apiResponse) {
      apiResponse = err.apiResponse
    } else if (err.response?.data) {
      apiResponse = err.response.data
    }

    // Show error message
    const errorMessage = apiResponse?.message || err.message || 'Failed to reject batch'
    message.error(errorMessage)

    // Throw enriched error
    const enrichedError = new Error(err.message)
    enrichedError.apiResponse = apiResponse
    enrichedError.statusCode = err.statusCode

    // Call user-provided error callback if exists
    if (options.onError) {
      options.onError(enrichedError)
    }

    throw enrichedError
  } finally {
    loading.value = false
  }
}

const deleteBatch = async (batchId, deletedBy, options = {}) => {
  try {
    loading.value = true
    error.value = null

    // If deletedBy not provided, get from current user
    if (!deletedBy) {
      const currentUser = getCurrentUser()
      deletedBy = currentUser.userId || currentUser.userName || 'system'
    }

    console.log('🚀 Deleting batch:', { batchId, deletedBy })

    const response = await batchService.deletedBatch(batchId, deletedBy)
    
    console.log('✅ Batch deleted successfully:', response)

    // Store the deleted batch info before removing
    const deletedBatch = batches.value.find(b => b.batchId === batchId)
    
    // Remove from batches list
    batches.value = batches.value.filter(b => b.batchId !== batchId)

    // Clear selected batch if it's the one being deleted
    if (selectedBatch.value?.batchId === batchId) {
      selectedBatch.value = null
    }

    // Update statistics
    if (deletedBatch) {
      // Decrease count of previous status
      const previousStatus = deletedBatch.status
      if (previousStatus && batchStatistics.value[previousStatus] !== undefined) {
        batchStatistics.value[previousStatus] = Math.max(0, batchStatistics.value[previousStatus] - 1)
      }
      
      // Increase deleted count
      batchStatistics.value.deleted = (batchStatistics.value.deleted || 0) + 1
      batchStatistics.value.total = Math.max(0, (batchStatistics.value.total || 0) - 1)
    }

    // Show success message
    message.success(`Batch ${batchId} deleted successfully`)

    // Call user-provided success callback if exists
    if (options.onSuccess) {
      options.onSuccess(response, deletedBatch)
    }

    return response
  } catch (err) {
    error.value = err.message || `Failed to delete batch ${batchId}`
    console.error('❌ Error deleting batch:', err)

    // Extract API response from error
    let apiResponse = null
    if (err.apiResponse) {
      apiResponse = err.apiResponse
    } else if (err.response?.data) {
      apiResponse = err.response.data
    }

    // Show error message
    const errorMessage = apiResponse?.message || err.message || 'Failed to delete batch'
    message.error(errorMessage)

    // Throw enriched error
    const enrichedError = new Error(err.message)
    enrichedError.apiResponse = apiResponse
    enrichedError.statusCode = err.statusCode

    // Call user-provided error callback if exists
    if (options.onError) {
      options.onError(enrichedError)
    }

    throw enrichedError
  } finally {
    loading.value = false
  }
}


  const fetchBatchById = async (batchId) => {
    try {
      loading.value = true
      error.value = null

      const response = await batchService.getBatchById(batchId)
      selectedBatch.value = response.batch || response
      
      // Also update in batches list if exists
      const index = batches.value.findIndex(b => b.batchId === batchId)
      if (index !== -1) {
        batches.value[index] = { ...batches.value[index], ...selectedBatch.value }
      }
      
      return selectedBatch.value
    } catch (err) {
      error.value = err.message || `Failed to fetch batch ${batchId}`
      console.error(`Error fetching batch ${batchId}:`, err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const authorizeLevel1 = async (batchId, authData = {}) => {
    try {
      loading.value = true
      error.value = null

      // Get current user info
      const currentUser = getCurrentUser()
      
      // Prepare authorization data
      const authorizationData = {
        ...authData,
        userId: authData.userId || currentUser.userId,
        userName: authData.userName || currentUser.userName,
        authorizationLevel: 'level1',
        authorizedAt: new Date().toISOString()
      }

      const response = await batchService.authorizeLevel1(batchId, authorizationData)
      
      // Update local state
      const index = batches.value.findIndex(b => b.batchId === batchId)
      if (index !== -1) {
        batches.value[index] = {
          ...batches.value[index],
          status: 'authorized_level1',
          authorizedByLevel1: authorizationData.userName,
          authorizedAtLevel1: authorizationData.authorizedAt,
          authorizedBy: authorizationData.userName,
          authorizedAt: authorizationData.authorizedAt,
          updatedAt: new Date().toISOString()
        }
      }
      
      // Update selected batch if it's the one being authorized
      if (selectedBatch.value?.batchId === batchId) {
        selectedBatch.value = batches.value[index]
      }
      
      // Show success message
      message.success(`Batch ${batchId} authorized successfully (Level 1)`)
      
      return response
    } catch (err) {
      error.value = err.message || `Failed to authorize batch ${batchId}`
      console.error(`Error authorizing batch ${batchId}:`, err)
      
      // Extract API response from error if available
      let apiResponse = null
      if (err.apiResponse) {
        apiResponse = err.apiResponse
      } else if (err.response?.data) {
        apiResponse = err.response.data
      }
      
      // Throw enriched error
      const enrichedError = new Error(err.message)
      enrichedError.apiResponse = apiResponse
      enrichedError.statusCode = err.statusCode
      
      throw enrichedError
    } finally {
      loading.value = false
    }
  }

  const authorizeLevel2 = async (batchId, authData = {}) => {
    try {
      loading.value = true
      error.value = null

      // Get current user info
      const currentUser = getCurrentUser()
      
      // Prepare authorization data
      const authorizationData = {
        ...authData,
        userId: authData.userId || currentUser.userId,
        userName: authData.userName || currentUser.userName,
        authorizationLevel: 'level2',
        authorizedAt: new Date().toISOString()
      }

      const response = await batchService.authorizeLevel2(batchId, authorizationData)
      
      // Update local state
      const index = batches.value.findIndex(b => b.batchId === batchId)
      if (index !== -1) {
        batches.value[index] = {
          ...batches.value[index],
          status: 'authorized_level2',
          authorizedByLevel2: authorizationData.userName,
          authorizedAtLevel2: authorizationData.authorizedAt,
          authorizedBy: authorizationData.userName,
          authorizedAt: authorizationData.authorizedAt,
          updatedAt: new Date().toISOString()
        }
      }
      
      // Update selected batch if it's the one being authorized
      if (selectedBatch.value?.batchId === batchId) {
        selectedBatch.value = batches.value[index]
      }
      
      // Show success message
      message.success(`Batch ${batchId} authorized successfully (Level 2)`)
      
      return response
    } catch (err) {
      error.value = err.message || `Failed to authorize batch ${batchId}`
      console.error(`Error authorizing batch ${batchId}:`, err)
      
      // Extract API response from error if available
      let apiResponse = null
      if (err.apiResponse) {
        apiResponse = err.apiResponse
      } else if (err.response?.data) {
        apiResponse = err.response.data
      }
      
      // Throw enriched error
      const enrichedError = new Error(err.message)
      enrichedError.apiResponse = apiResponse
      enrichedError.statusCode = err.statusCode
      
      throw enrichedError
    } finally {
      loading.value = false
    }
  }


  const uploadBatchFile = async (file) => {
    try {
      loading.value = true
      error.value = null

      const response = await batchService.uploadBatchFile(file)
      
      // If successful, add the new batch to the list
      if (response.batch) {
        batches.value.unshift(response.batch)
      }
      
      message.success('Batch file uploaded successfully')
      
      return response
    } catch (err) {
      error.value = err.message || 'Failed to upload batch file'
      console.error('Error uploading batch file:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const uploadContact = async (uploadData) => {
  try {
    loading.value = true
    error.value = null

    // Get current user
    const currentUser = getCurrentUser()

    // Transform data to match API format
    const transformToApiFormat = (data) => {
      return data.map(item => ({
        NO: item.NO || item.no || item.id || 0,
        key: item.key || item.id || 0,
        Sender_name: item.Sender_name || item.senderName || '',
        Sender_address: item.Sender_address || item.senderAddress || '',
        Sender_identity_type: item.Sender_identity_type || item.senderIdentityType || item.sender_identity_type || '',
        Sender_identity_no: item.Sender_identity_no || item.senderIdentityNo || item.sender_identity_no || '',
        Sender_date_of_birth: item.Sender_date_of_birth || item.senderDateOfBirth || item.sender_date_of_birth || '',
        Receiver_name: item.Receiver_name || item.receiverName || '',
        Receiver_address: item.Receiver_address || item.receiverAddress || '',
        Account_no: item.Account_no || item.accountNo || '',
        BIC_Receiver: item.BIC_Receiver || item.bicReceiver || '',
        Country_code: item.Country_code || item.countryCode || '',
        Transfer_amount: item.Transfer_amount || item.transferAmount || 0
      }));
    }

    // Get and transform data
    const dataArray = uploadData.dataArray || uploadData.selectedRows || [];
    const transformedData = transformToApiFormat(dataArray);

    // Calculate totals
    const totalAmount = transformedData.reduce((sum, item) => sum + (item.Transfer_amount || 0), 0);
    const totalSelected = transformedData.length;
    const totalRows = uploadData.totalRows || totalSelected;

    // Format request payload
    const payload = {
      data_array: transformedData,
      totalAmount: totalAmount,
      totalRows: totalRows,
      totalSelected: totalSelected,
      createBy: uploadData.createBy || currentUser.userId || 'system'
    };

    console.log('📤 Store: Uploading contact batch:', payload)
    console.log('📋 First transformed item:', transformedData[0])

    const response = await batchService.uploadContactBatch(payload)

    console.log('✅ Store: Upload response:', response)

    // Add new batch to the list if response contains batch info
    if (response.batch || response.batchId) {
      const newBatch = response.batch || {
        batchId: response.batchId,
        status: 'pending',
        totalSelected: totalSelected,
        totalAmount: totalAmount,
        createdAt: new Date().toISOString(),
        createdBy: payload.createBy,
        totalRows: totalRows,
        dataCount: totalSelected
      }
      batches.value.unshift(newBatch)
    }

    message.success(`Successfully uploaded ${totalSelected} transactions`)

    return response
  } catch (err) {
    error.value = err.message || 'Failed to upload contact batch'
    console.error('❌ Error uploading contact batch:', err)
    console.error('❌ Error details:', err.apiResponse || err.response?.data)
    message.error(error.value)
    throw err
  } finally {
    loading.value = false
  }
}

  const exportBatchData = async (batchId) => {
    try {
      loading.value = true
      error.value = null

      const blob = await batchService.exportBatch(batchId)
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `batch_${batchId}_export.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
      message.success(`Batch ${batchId} exported successfully`)
      
      return blob
    } catch (err) {
      error.value = err.message || `Failed to export batch ${batchId}`
      console.error(`Error exporting batch ${batchId}:`, err)
      throw err
    } finally {
      loading.value = false
    }
  }


  const selectBatch = (batch) => {
    selectedBatch.value = batch
  }

  const clearSelectedBatch = () => {
    selectedBatch.value = null
  }

  const clearError = () => {
    error.value = null
  }

  const authorizeBatch = async (batchId, authData = {}, options = {}) => {
  try {
    loading.value = true;
    error.value = null;

    // Get current user info
    const currentUser = getCurrentUser();
    
    // Prepare authorization data
    const authorizationData = {
      ...authData,
      userId: authData.userId || currentUser.userId,
      userName: authData.userName || currentUser.userName,
      authorizedAt: new Date().toISOString()
    };

    console.log('🚀 Starting batch authorization:', batchId);
    
    // Step 1: Start batch authorization
    const authResponse = await batchService.authorizeBatch(batchId, authorizationData);
    
    console.log('✅ Batch authorization started:', authResponse);
    
    // Update batch status to processing
    const batchIndex = batches.value.findIndex(b => b.batchId === batchId);
    if (batchIndex !== -1) {
      batches.value[batchIndex] = {
        ...batches.value[batchIndex],
        status: authResponse.status || 'processing',
        authorizedBy: authorizationData.userName,
        authorizedAt: authorizationData.authorizedAt,
        updatedAt: new Date().toISOString()
      };
    }
    
    // ✨ Step 2: Poll for progress with PROGRESSIVE INTERVAL
    const pollOptions = {
      // 👇 แก้ตรงนี้ - เปลี่ยนจาก static interval เป็น dynamic function
      getInterval: (attempt) => {
        if (attempt < 10) return 2000;    // 0-20s: ทุก 2 วินาที (เร็ว)
        if (attempt < 30) return 3000;    // 20-90s: ทุก 3 วินาที (กลาง)
        if (attempt < 60) return 5000;    // 90-300s: ทุก 5 วินาที (ช้า)
        return 8000;                       // 300s+: ทุก 8 วินาที (ช้ามาก)
      },
      maxAttempts: options.maxAttempts || 120,  // 👈 ลดจาก 150 เป็น 120 (เพราะใช้ dynamic interval)
      
      // Progress callback
      onProgress: (progress, attempts) => {
        // 👇 เพิ่ม log เพื่อดู interval ที่ใช้
        const nextInterval = pollOptions.getInterval ? pollOptions.getInterval(attempts) : 2000;
        console.log(`📊 Progress update (${attempts}/${pollOptions.maxAttempts}) - Next poll: ${nextInterval}ms:`, progress);
        
        // Update batch with progress info
        if (batchIndex !== -1) {
          batches.value[batchIndex] = {
            ...batches.value[batchIndex],
            progress: progress.progress,
            processed: progress.processed,
            total: progress.total,
            successCount: progress.successCount,
            failedCount: progress.failedCount,
            errorCount: progress.errorCount,
            status: progress.status,
            updatedAt: new Date().toISOString()
          };
        }
        
        // Call user-provided progress callback
        if (options.onProgress) {
          options.onProgress(progress, attempts);
        }
      },
      
      // Complete callback
      onComplete: (batchDetails, progress) => {
        console.log('✅ Batch processing completed:', batchDetails);
        
        // Update batch with final details
        if (batchIndex !== -1) {
          const finalBatch = batchDetails.data || batchDetails;
          batches.value[batchIndex] = {
            ...batches.value[batchIndex],
            ...finalBatch,
            status: finalBatch.status,
            processedCount: finalBatch.processedCount,
            failedCount: finalBatch.failedCount,
            processingResults: finalBatch.processingResults,
            transfers: finalBatch.transfers,
            errorMessage: finalBatch.errorMessage,
            processedAt: finalBatch.processedAt,
            updatedAt: new Date().toISOString()
          };
        }
        
        // Update selected batch if it's the one being authorized
        if (selectedBatch.value?.batchId === batchId) {
          selectedBatch.value = batches.value[batchIndex];
        }
        
        // Call user-provided complete callback
        if (options.onComplete) {
          options.onComplete(batchDetails, progress);
        }
      },
      
      // Error callback
      onError: (err) => {
        console.error('❌ Batch processing error:', err);
        
        // Update batch status to error
        if (batchIndex !== -1) {
          batches.value[batchIndex] = {
            ...batches.value[batchIndex],
            status: 'error',
            errorMessage: err.message,
            updatedAt: new Date().toISOString()
          };
        }
        
        // Call user-provided error callback
        if (options.onError) {
          options.onError(err);
        }
      }
    };
    
    // Start polling
    const result = await batchService.pollBatchProgress(batchId, pollOptions);
    
    // Show success message based on final status
    const finalBatch = result.batchDetails.data || result.batchDetails;
    
    if (finalBatch.status === 'completed') {
      message.success(`Batch ${batchId} processed successfully`);
    } else if (finalBatch.status === 'partially_completed') {
      message.warning(
        `Batch ${batchId} completed with ${result.progress.successCount} success, ${result.progress.failedCount} failed`
      );
    } else if (finalBatch.status === 'failed') {
      message.error(`Batch ${batchId} processing failed`);
    }
    
    return result;
    
  } catch (err) {
    error.value = err.message || `Failed to authorize batch ${batchId}`;
    console.error(`Error authorizing batch ${batchId}:`, err);
    
    // Extract API response from error
    let apiResponse = null;
    if (err.apiResponse) {
      apiResponse = err.apiResponse;
    } else if (err.response?.data) {
      apiResponse = err.response.data;
    }
    
    // Throw enriched error
    const enrichedError = new Error(err.message);
    enrichedError.apiResponse = apiResponse;
    enrichedError.statusCode = err.statusCode;
    
    throw enrichedError;
  } finally {
    loading.value = false;
  }
};

  // const authorizeBatch = async (batchId, authData = {}, options = {}) => {
  //   try {
  //     loading.value = true;
  //     error.value = null;

  //     // Get current user info
  //     const currentUser = getCurrentUser();
      
  //     // Prepare authorization data
  //     const authorizationData = {
  //       ...authData,
  //       userId: authData.userId || currentUser.userId,
  //       userName: authData.userName || currentUser.userName,
  //       authorizedAt: new Date().toISOString()
  //     };

  //     console.log('🚀 Starting batch authorization:', batchId);
      
  //     // Step 1: Start batch authorization
  //     const authResponse = await batchService.authorizeBatch(batchId, authorizationData);
      
  //     console.log('✅ Batch authorization started:', authResponse);
      
  //     // Update batch status to processing
  //     const batchIndex = batches.value.findIndex(b => b.batchId === batchId);
  //     if (batchIndex !== -1) {
  //       batches.value[batchIndex] = {
  //         ...batches.value[batchIndex],
  //         status: authResponse.status || 'processing',
  //         authorizedBy: authorizationData.userName,
  //         authorizedAt: authorizationData.authorizedAt,
  //         updatedAt: new Date().toISOString()
  //       };
  //     }
      
  //     // Step 2: Poll for progress with callbacks
  //     const pollOptions = {
  //       interval: options.interval || 2000,
  //       maxAttempts: options.maxAttempts || 150,
        
  //       // Progress callback
  //       onProgress: (progress, attempts) => {
  //         console.log(`📊 Progress update (${attempts}):`, progress);
          
  //         // Update batch with progress info
  //         if (batchIndex !== -1) {
  //           batches.value[batchIndex] = {
  //             ...batches.value[batchIndex],
  //             progress: progress.progress,
  //             processed: progress.processed,
  //             total: progress.total,
  //             successCount: progress.successCount,
  //             failedCount: progress.failedCount,
  //             errorCount: progress.errorCount,
  //             status: progress.status,
  //             updatedAt: new Date().toISOString()
  //           };
  //         }
          
  //         // Call user-provided progress callback
  //         if (options.onProgress) {
  //           options.onProgress(progress, attempts);
  //         }
  //       },
        
  //       // Complete callback
  //       onComplete: (batchDetails, progress) => {
  //         console.log('✅ Batch processing completed:', batchDetails);
          
  //         // Update batch with final details
  //         if (batchIndex !== -1) {
  //           const finalBatch = batchDetails.data || batchDetails;
  //           batches.value[batchIndex] = {
  //             ...batches.value[batchIndex],
  //             ...finalBatch,
  //             status: finalBatch.status,
  //             processedCount: finalBatch.processedCount,
  //             failedCount: finalBatch.failedCount,
  //             processingResults: finalBatch.processingResults,
  //             transfers: finalBatch.transfers,
  //             errorMessage: finalBatch.errorMessage,
  //             processedAt: finalBatch.processedAt,
  //             updatedAt: new Date().toISOString()
  //           };
  //         }
          
  //         // Update selected batch if it's the one being authorized
  //         if (selectedBatch.value?.batchId === batchId) {
  //           selectedBatch.value = batches.value[batchIndex];
  //         }
          
  //         // Call user-provided complete callback
  //         if (options.onComplete) {
  //           options.onComplete(batchDetails, progress);
  //         }
  //       },
        
  //       // Error callback
  //       onError: (err) => {
  //         console.error('❌ Batch processing error:', err);
          
  //         // Update batch status to error
  //         if (batchIndex !== -1) {
  //           batches.value[batchIndex] = {
  //             ...batches.value[batchIndex],
  //             status: 'error',
  //             errorMessage: err.message,
  //             updatedAt: new Date().toISOString()
  //           };
  //         }
          
  //         // Call user-provided error callback
  //         if (options.onError) {
  //           options.onError(err);
  //         }
  //       }
  //     };
      
  //     // Start polling
  //     const result = await batchService.pollBatchProgress(batchId, pollOptions);
      
  //     // Show success message based on final status
  //     const finalBatch = result.batchDetails.data || result.batchDetails;
  //     // ✅ แก้ไขการตรวจสอบ status
  //     if (finalBatch.status === 'completed') {
  //       message.success(`Batch ${batchId} processed successfully`);
  //     } else if (finalBatch.status === 'partially_completed') {
  //       // ✨ เพิ่มการจัดการ partially_completed
  //       message.warning(
  //         `Batch ${batchId} completed with ${result.progress.successCount} success, ${result.progress.failedCount} failed`
  //       );
  //     } else if (finalBatch.status === 'failed') {
  //       message.error(`Batch ${batchId} processing failed`);
  //     }
      
  //     return result;
      
  //   } catch (err) {
  //     error.value = err.message || `Failed to authorize batch ${batchId}`;
  //     console.error(`Error authorizing batch ${batchId}:`, err);
      
  //     // Extract API response from error
  //     let apiResponse = null;
  //     if (err.apiResponse) {
  //       apiResponse = err.apiResponse;
  //     } else if (err.response?.data) {
  //       apiResponse = err.response.data;
  //     }
      
  //     // Throw enriched error
  //     const enrichedError = new Error(err.message);
  //     enrichedError.apiResponse = apiResponse;
  //     enrichedError.statusCode = err.statusCode;
      
  //     throw enrichedError;
  //   } finally {
  //     loading.value = false;
  //   }
  // };

  /**
   * Get batch progress (manual check)
   */
  const getBatchProgress = async (batchId) => {
    try {
      const progress = await batchService.getBatchProgress(batchId);
      
      // Update batch with progress info
      const batchIndex = batches.value.findIndex(b => b.batchId === batchId);
      if (batchIndex !== -1) {
        batches.value[batchIndex] = {
          ...batches.value[batchIndex],
          progress: progress.progress,
          processed: progress.processed,
          total: progress.total,
          successCount: progress.successCount,
          failedCount: progress.failedCount,
          status: progress.status,
          updatedAt: new Date().toISOString()
        };
      }
      
      return progress;
    } catch (err) {
      console.error('Error getting batch progress:', err);
      throw err;
    }
  };

  /**
   * Get full batch details
   */
  const getBatchDetails = async (batchId) => {
    try {
      const response = await batchService.getBatchDetails(batchId);
      const batchDetails = response.data || response;
      
      // Update batch in store
      const batchIndex = batches.value.findIndex(b => b.batchId === batchId);
      if (batchIndex !== -1) {
        batches.value[batchIndex] = {
          ...batches.value[batchIndex],
          ...batchDetails
        };
      }
      
      // Update selected batch
      if (selectedBatch.value?.batchId === batchId) {
        selectedBatch.value = batches.value[batchIndex];
      }
      
      return batchDetails;
    } catch (err) {
      console.error('Error getting batch details:', err);
      throw err;
    }
  };

  return {
    // State
    batches,
    loading,
    error,
    selectedBatch,
    batchStatistics,
    
    // Getters
    pendingBatches,
    authorizedLevel1Batches,
    processingBatches,
    completedBatches,
    failedBatches,
    rejectedBatches,
    deletedBatches,
    
    // Actions
    fetchAllBatches,
    fetchBatchesByStatus,
    fetchBatchById,
    authorizeLevel1,
    authorizeLevel2,
    authorizeBatch,        // ✨ New
    getBatchProgress,      // ✨ New
    getBatchDetails,       // ✨ New
    rejectBatch,            
    deleteBatch, 
    uploadBatchFile,
    uploadContact,
    exportBatchData,
    selectBatch,
    clearSelectedBatch,
    clearError,
    getCurrentUser
  }
})