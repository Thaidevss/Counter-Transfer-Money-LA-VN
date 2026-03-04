import { api } from "./api";

export const batchService = {
  // GET: Fetch all batches
  async getAllBatches() {
    try {
      const response = await api.get("/transfer/batch/all");
      return response.data;
    } catch (error) {
      console.error("Error fetching all batches:", error);
      throw error;
    }
  },

  // GET: Fetch batches by status
  async getBatchesByStatus(status) {
    try {
      const requestBody = { status };
      const response = await api.post("/transfer/batches", requestBody);
      
      console.log('📦 API Response structure:', response.data);
      console.log('📦 Batches data:', response.data.data?.batches);
      
      // ส่งกลับ data ทั้ง object
      return response.data;
    } catch (error) {
      console.error(`Error fetching ${status} batches:`, error);
      throw error;
    }
  },

  // GET: Fetch batch by ID
  async getBatchById(batchId) {
    try {
      const response = await api.get(`/transfer/batch/${batchId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching batch by ID:", error);
      throw error;
    }
  },


  async uploadContactBatch(uploadData) {
  try {
    console.log('📤 uploadContactBatch received:', uploadData);
    
    // ตรวจสอบว่า uploadData มี data_array หรือไม่
    if (!uploadData.data_array || uploadData.data_array.length === 0) {
      console.error('❌ No data_array in uploadData:', uploadData);
      throw new Error('Data array is empty. Please select data to upload.');
    }

    // ใช้ payload เดิมที่ส่งมาจาก store
    const payload = { ...uploadData };
    
    // ตรวจสอบโครงสร้าง payload
    console.log('📤 Sending payload to API:', {
      data_array_length: payload.data_array?.length,
      totalAmount: payload.totalAmount,
      totalRows: payload.totalRows,
      totalSelected: payload.totalSelected,
      createBy: payload.createBy
    });
    
    // ตรวจสอบข้อมูลใน data_array
    if (payload.data_array && payload.data_array.length > 0) {
      console.log('📋 First data item:', JSON.stringify(payload.data_array[0], null, 2));
      
      // Validate required fields
      const sample = payload.data_array[0];
      const requiredFields = ['NO', 'Sender_name', 'Receiver_name', 'Account_no', 'Transfer_amount'];
      const missingFields = requiredFields.filter(field => !sample[field] && sample[field] !== 0);
      
      if (missingFields.length > 0) {
        console.warn('⚠️ Missing fields in data:', missingFields);
      }
    }

    const response = await api.post("/transfer/upload", payload);
    
    console.log('✅ Upload response:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error uploading contact batch:", error);
    console.error("❌ Error response:", {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data ? JSON.parse(error.config.data) : 'no data'
      }
    });
    
    const apiError = new Error(error.response?.data?.message || "Failed to upload contact batch");
    apiError.apiResponse = error.response?.data || error.data;
    apiError.statusCode = error.response?.status || error.statusCode;
    
    throw apiError;
  }
},

// Helper function to transform data to API format
transformToApiFormat(data) {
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
},

  // POST: Authorize batch (level 1)
  async authorizeLevel1(batchId, authData) {
    try {
      const requestBody = {
        batchId,
        authorizedBy: authData.userName || authData.userId,
        authorizationLevel: "level1",
        authorizedAt: new Date().toISOString(),
        ...authData
      };

      const response = await api.post(`/transfer/batch/${batchId}/authorize/level1`, requestBody);
      return response.data;
    } catch (error) {
      console.error("Error authorizing batch level 1:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to authorize batch");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  // POST: Authorize batch (level 2)
  async authorizeLevel2(batchId, authData) {
    try {
      const requestBody = {
        batchId,
        authorizedBy: authData.userName || authData.userId,
        authorizationLevel: "level2",
        authorizedAt: new Date().toISOString(),
        ...authData
      };

      const response = await api.post(`/transfer/batch/${batchId}/authorize/level2`, requestBody);
      return response.data;
    } catch (error) {
      console.error("Error authorizing batch level 2:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to authorize batch");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },
  async authorizeBatch(batchId, authData) {
    try {
      const requestBody = {
        batchId,
        authorizedBy: authData.userName || authData.userId || 'system'
      };

      console.log('📤 Authorizing batch:', requestBody);
      
      const response = await api.post('/transfer/batch/authorize', requestBody);
      
      console.log('✅ Batch authorization started:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error authorizing batch:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to authorize batch");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  // POST: Get batch processing progress
  async getBatchProgress(batchId) {
    try {
      const requestBody = { batchId };
      
      console.log('📊 Fetching batch progress:', batchId);
      
      const response = await api.post('/transfer/batch/progress', requestBody);
      
      console.log('✅ Batch progress:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching batch progress:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to fetch batch progress");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  // POST: Get batch details (full data with transfers)
  async getBatchDetails(batchId) {
    try {
      const requestBody = { batchId };
      
      console.log('📋 Fetching batch details:', batchId);
      
      const response = await api.post('/transfer/batch', requestBody);
      
      console.log('✅ Batch details:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching batch details:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to fetch batch details");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  async rejectedBatch(batchId, rejectBy, rejectReason) {
    try {
      const requestBody = { batchId, rejectBy, rejectReason };
      
      console.log('📋 Rejecting batch:', requestBody);
      
      const response = await api.post('/transfer/batch/rejected', requestBody);
      
      console.log('✅ Batch rejected:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error rejecting batch:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to reject batch");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  async deletedBatch(batchId, deletedBy) {
    try {
      const requestBody = { batchId, deletedBy };
      
      console.log('📋 Deleting batch:', requestBody);
      
      const response = await api.post('/transfer/batch/deleted', requestBody);
      
      console.log('✅ Batch deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error deleting batch:", error);
      
      const apiError = new Error(error.response?.data?.message || "Failed to delete batch");
      apiError.apiResponse = error.response?.data || error.data;
      apiError.statusCode = error.response?.status || error.statusCode;
      
      throw apiError;
    }
  },

  // Polling function to track batch progress
  // async pollBatchProgress(batchId, options = {}) {
  //   const {
  //     interval = 2000, // Poll every 2 seconds
  //     maxAttempts = 150, // Maximum 150 attempts (5 minutes)
  //     onProgress = null, // Callback for progress updates
  //     onComplete = null, // Callback when completed
  //     onError = null // Callback on error
  //   } = options;

  //   let attempts = 0;
    
  //   return new Promise((resolve, reject) => {
  //     const pollInterval = setInterval(async () => {
  //       attempts++;
        
  //       try {
  //         const progress = await this.getBatchProgress(batchId);
          
  //         console.log(`📊 Poll attempt ${attempts}/${maxAttempts}:`, {
  //           status: progress.status,
  //           progress: progress.progress,
  //           processed: progress.processed,
  //           total: progress.total
  //         });
          
  //         // Call progress callback if provided
  //         if (onProgress) {
  //           onProgress(progress, attempts);
  //         }
          
  //         // ✅ เพิ่ม status ที่เป็นไปได้ทั้งหมด
  //         const completedStatuses = [
  //           'completed',
  //           'partially_completed', // ✨ เพิ่มตัวนี้
  //           'failed',
  //           'error'
  //         ];
          
  //         // Check if processing is complete
  //         if (progress.isCompleted || completedStatuses.includes(progress.status)) {
            
  //           console.log('✅ Batch processing finished with status:', progress.status);
            
  //           clearInterval(pollInterval);
            
  //           // Fetch final batch details
  //           const batchDetails = await this.getBatchDetails(batchId);
            
  //           if (onComplete) {
  //             onComplete(batchDetails, progress);
  //           }
            
  //           resolve({
  //             progress,
  //             batchDetails
  //           });
  //         }
          
  //         // Check if max attempts reached
  //         if (attempts >= maxAttempts) {
  //           clearInterval(pollInterval);
  //           const error = new Error('Batch processing timeout: Maximum polling attempts reached');
            
  //           if (onError) {
  //             onError(error);
  //           }
            
  //           reject(error);
  //         }
          
  //       } catch (error) {
  //         clearInterval(pollInterval);
  //         console.error('❌ Error polling batch progress:', error);
          
  //         if (onError) {
  //           onError(error);
  //         }
          
  //         reject(error);
  //       }
  //     }, interval);
  //   });
  // }
  // ใน uploadContactService.js
  async pollBatchProgress(batchId, options = {}) {
    const {
      interval = 3000,
      getInterval,  // 👈 เพิ่มตัวนี้
      maxAttempts = 200,
      onProgress,
      onComplete,
      onError
    } = options;

    let attempts = 0;

    const poll = async () => {
      try {
        attempts++;
        
        const progress = await this.getBatchProgress(batchId);
        
        if (onProgress) {
          onProgress(progress, attempts);
        }

        // Check if completed
        if (progress.status === 'completed' || 
            progress.status === 'failed' ||
            progress.status === 'partially_completed') {
          
          const batchDetails = await this.getBatchDetails(batchId);
          
          if (onComplete) {
            onComplete(batchDetails, progress);
          }
          
          return { batchDetails, progress };
        }

        // Check timeout
        if (attempts >= maxAttempts) {
          throw new Error('Batch processing timeout: Maximum polling attempts reached');
        }

        // 👇 ใช้ getInterval ถ้ามี ไม่งั้นใช้ interval
        const currentInterval = getInterval ? getInterval(attempts) : interval;
        
        await new Promise(resolve => setTimeout(resolve, currentInterval));
        return poll();
        
      } catch (error) {
        console.error('Polling error:', error);
        if (onError) {
          onError(error);
        }
        throw error;
      }
    };

    return poll();
  }
};

