import { api } from "./api";
import { customerService } from "./customerService";

export const transferService = {
  // ใช้ customerService แทน
  async verifyAccount(accountData) {
    return await customerService.verifyAccount(accountData);
  },

  async createTransfer(transferData) {
    try {
      const response = await api.post("/transfer/create", transferData);
      return response.data;
    } catch (error) {
      console.error("Error creating transfer:", error);
      throw error; 
    }
  },

  async getTransferList(status) {
    try {
      const params = status ? { status } : {};
      const response = await api.get("/transfer", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching transfers:", error);
      throw error;
    }
  },

  async getTransferById(id) {
    try {
      console.log("🔍 Fetching transfer by ID:", id);

      let response;
      let transferData;

      try {
        // ลอง GET /transfer/:id ก่อน
        response = await api.get(`/transfer/${id}`);
        console.log("✅ GET /transfer/:id success");
      } catch (error1) {
        console.warn("⚠️ GET /transfer/:id failed, trying alternatives...");

        try {
          // ลอง GET /transfer/detail/:id
          response = await api.get(`/transfer/detail/${id}`);
          console.log("✅ GET /transfer/detail/:id success");
        } catch (error2) {
          console.warn(
            "⚠️ GET /transfer/detail/:id failed, trying query params..."
          );

          try {
            // ลอง GET /transfer?id=xxx
            response = await api.get("/transfer", {
              params: {
                id: id,
                ref: id,
                transaction_ref: id,
              },
            });
            console.log("✅ GET /transfer with params success");
          } catch (error3) {
            console.error("❌ All API endpoints failed");
            throw error1; // throw original error
          }
        }
      }

      console.log("📦 Raw API Response:", response.data);

      // ตรวจสอบและแยก transfer data ออกมา
      if (response.data.data) {
        const dataArray = response.data.data;

        if (Array.isArray(dataArray)) {
          // ถ้าเป็น array ให้หาตัวที่ตรงกับ id
          transferData = dataArray.find(
            (t) =>
              t.TRANSACTION_REF === id ||
              t.id === id ||
              t._id === id ||
              t.ID === id
          );

          if (!transferData && dataArray.length > 0) {
            console.warn("⚠️ Transfer not found in array, using first item");
            transferData = dataArray[0];
          }
        } else {
          transferData = dataArray;
        }
      } else if (response.data.TRANSACTION_REF || response.data.id) {
        transferData = response.data;
      } else if (response.data.transfer) {
        transferData = response.data.transfer;
      }

      if (!transferData) {
        throw new Error("Transfer data not found in response");
      }

      console.log("✅ Extracted Transfer Data:", transferData);
      return transferData;
    } catch (error) {
      console.error("❌ getTransferById Error:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      throw new Error(`Failed to fetch transfer ${id}: ${error.message}`);
    }
  },

  async updateTransfer(id, payload) {
    try {
      console.log("📝 Updating transfer:", id);
      console.log("📦 Original payload:", payload);

      // 🔥 สร้าง request body ตามที่ API ต้องการ
      const requestBody = {
        transaction_ref: id, // ใช้ id เป็น transaction_ref
        ...payload, // รวม payload ทั้งหมด
      };

      console.log(
        "🚀 Sending to POST /transfer/update with body:",
        JSON.stringify(requestBody, null, 2)
      );

      // 🔥 ใช้ POST /transfer/update โดยตรงตาม API ของคุณ
      const response = await api.put("/transfer/update", requestBody);

      console.log("✅ POST /transfer/update success");
      console.log("📨 Response:", response.data);

      return response.data;
    } catch (error) {
      console.error("❌ updateTransfer Error:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        url: error.config?.url,
        requestData: error.config?.data,
      });

      // 🔥 ให้ error message ที่ชัดเจนขึ้น
      let errorMessage = `Failed to update transfer ${id}`;

      if (error.response?.status === 404) {
        errorMessage += " - Endpoint not found (404). Please check API URL.";
      } else if (error.response?.status === 400) {
        errorMessage += " - Bad request (400). Invalid data format.";
        if (error.response?.data) {
          errorMessage += ` Details: ${JSON.stringify(error.response.data)}`;
        }
      } else if (error.response?.status === 500) {
        errorMessage += " - Server error (500). Please try again later.";
      } else if (error.response?.data) {
        errorMessage += ` - Server response: ${JSON.stringify(
          error.response.data
        )}`;
      } else if (error.code === "NETWORK_ERROR") {
        errorMessage += " - Network error. Please check your connection.";
      } else {
        errorMessage += `: ${error.message}`;
      }

      throw new Error(errorMessage);
    }
  },

async deleteTransfer(id) {
  console.log('🗑️ Deleting transfer ID:', id);
  try {
    const response = await api.delete('/transfer/delete', {
      data: {
        transaction_ref: id 
      }
    });
    
    console.log('✅ Delete response:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error deleting transfer:", error.response?.data || error.message);
    throw error;
  }
},

  async getBankList() {
    try {
      const response = await api.get("/banks");
      return response.data;
    } catch (error) {
      console.error("Error fetching bank list:", error);
      // Fallback to mock bank list
      return await this.getBankListMock();
    }
  },

  
 // 🔥 APPROVE LEVEL 1
// async approveLevel1(transactionRef) {
//   try {
//     console.log('🟢 Approving Level 1 for:', transactionRef);
    
//     const requestBody = {
//       transaction_ref: transactionRef,
//       authorized_by: this.getCurrentUser()
//     };

//     console.log('📤 Sending approve L1 request:', requestBody);

//     const response = await api.post("/transfer/authorize/level1", requestBody);
    
//     console.log('✅ Approve Level 1 success:', response.data);
//     return response.data;
//   } catch (error) {
//     console.error("❌ Approve Level 1 failed:", {
//       status: error.response?.status,
//       data: error.response?.data,
//       message: error.message
//     });
    
//     const apiErrorData = error.response?.data;
    
//     if (apiErrorData) {
//       console.log('🔴 API Error Data:', apiErrorData);
      
//       // สร้าง Error object ที่มีข้อมูลครบ
//       const apiError = new Error(apiErrorData.message || 'BAD REQUEST');
      
//       Object.assign(apiError, {
//         apiResponse: apiErrorData,
//         statusCode: apiErrorData.statusCode,
//         errorCode: apiErrorData.error,
//         responseData: apiErrorData.data,
//         originalError: error
//       });
      
//       throw apiError;
//     }
    
//     // ถ้าไม่มี API response data
//     throw error;
//   }
// },

// ใน transferService.js - approveLevel1
async approveLevel1(transactionRef) {
  try {
    console.log('🟢 Approving Level 1 for:', transactionRef);
    
    const requestBody = {
      transaction_ref: transactionRef,
      authorized_by: this.getCurrentUser()
    };

    console.log('📤 Sending approve L1 request:', requestBody);

    // ใช้ Promise.race เพื่อจัดการ timeout ด้วยตัวเอง
    const response = await Promise.race([
      api.post("/transfer/authorize/level1", requestBody),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), 55000)
      )
    ]);
    
    console.log('✅ Approve Level 1 success:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Approve Level 1 failed:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      code: error.code
    });
    
    // จัดการกรณี timeout
    if (error.message === 'REQUEST_TIMEOUT' || error.code === 'ECONNABORTED') {
      console.log('⚠️ Request timeout - checking transaction status...');
      
      // ลองตรวจสอบสถานะ
      try {
        const statusCheck = await api.get(`/transfer/${transactionRef}/status`, { 
          timeout: 5000 
        });
        
        if (statusCheck.data?.data?.status) {
          console.log('✅ Transaction status found:', statusCheck.data.data.status);
          return statusCheck.data;
        }
      } catch (statusError) {
        console.log('⚠️ Status check failed:', statusError.message);
      }
      
      const timeoutError = new Error('timeout of 15000ms exceeded');
      timeoutError.code = 'ECONNABORTED';
      timeoutError.timeout = true;
      timeoutError.transactionRef = transactionRef;
      throw timeoutError;
    }
    
    const apiErrorData = error.response?.data;
    
    if (apiErrorData) {
      console.log('🔴 API Error Data:', apiErrorData);
      
      const apiError = new Error(apiErrorData.message || 'BAD REQUEST');
      
      Object.assign(apiError, {
        apiResponse: apiErrorData,
        statusCode: apiErrorData.statusCode,
        errorCode: apiErrorData.error,
        responseData: apiErrorData.data,
        originalError: error
      });
      
      throw apiError;
    }
    
    throw error;
  }
},

// 🔥 APPROVE LEVEL 2
async approveLevel2(transactionRef) {
  try {
    console.log('🟢 Approving Level 2 for:', transactionRef);
    
    const requestBody = {
      transaction_ref: transactionRef,
      authorized_by: this.getCurrentUser()
    };

    console.log('📤 Sending approve L2 request:', requestBody);

    const response = await api.post("/transfer/authorize/level2", requestBody);
    
    console.log('✅ Approve Level 2 success:', response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Approve Level 2 failed:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    // เก็บข้อมูล API response
    const apiErrorData = error.response?.data;
    
    if (apiErrorData) {
      console.log('🔴 API Error Data:', apiErrorData);
      
      // สร้าง Error object ที่มีข้อมูลครบ
      const apiError = new Error(apiErrorData.message || 'BAD REQUEST');
      
      // เพิ่มข้อมูลจาก API response ลงใน error object
      Object.assign(apiError, {
        apiResponse: apiErrorData,
        statusCode: apiErrorData.statusCode,
        errorCode: apiErrorData.error,
        responseData: apiErrorData.data,
        originalError: error // เก็บ error เดิมไว้ด้วย
      });
      
      throw apiError;
    }
    
    // ถ้าไม่มี API response data
    throw error;
  }
},

  getCurrentUser() {
    try {
      const user = JSON.parse(localStorage.getItem('user')) || {};
      return user.EMPNAME || user.USERAD || 'Unknown User';
    } catch (error) {
      console.error('Error getting current user:', error);
      return 'Unknown User';
    }
  },

// เพิ่มหลัง approveLevel2 function
  async rejectTransfer(transactionRef, reason) {
    try {
      console.log('🔴 Rejecting transfer:', transactionRef);
      
      const requestBody = {
        transaction_ref: transactionRef,
        rejected_by: this.getCurrentUser(),
        reason: reason || 'No reason provided'
      };

      console.log('📤 Sending reject request:', requestBody);

      const response = await api.post("/transfer/reject", requestBody);
      
      console.log('✅ Reject success:', response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Reject failed:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      let errorMessage = `Failed to reject transfer ${transactionRef}`;
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      throw new Error(errorMessage);
    }
  },

};
