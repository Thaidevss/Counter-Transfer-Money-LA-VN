import { api } from "./api";

export const transferService = {
  async getTransferLogs(params = {}) {
    try {
      console.log('🌐 API Request params:', params);
      
      const response = await api.get("/transfer-logs", { params });
      
      console.log('🌐 API Response:', response);
      console.log('🌐 API Response type:', typeof response);
      console.log('🌐 API Response keys:', Object.keys(response || {}));
      
      return response;
    } catch (error) {
      console.error("❌ API Error:", error);
      console.error("❌ API Error Response:", error.response);
      throw error;
    }
  },

  async getTransferUploadLogs(params = {}) {
    try {
      console.log('🌐 API Request params:', params);
      
      const response = await api.get("/transfer-logs/upload", { params });
      
      console.log('🌐 API Response:', response);
      console.log('🌐 API Response type:', typeof response);
      console.log('🌐 API Response keys:', Object.keys(response || {}));
      
      return response;
    } catch (error) {
      console.error("❌ API Error:", error);
      console.error("❌ API Error Response:", error.response);
      throw error;
    }
  },

  async getTransferLogDetail(id) {
    try {
      const response = await api.get(`/transfer-logs/${id}`);
      return response;
    } catch (error) {
      console.error("Error fetching transfer log detail:", error);
      throw error;
    }
  },

  async exportLogs(params = {}) {
    try {
      const response = await api.get("/transfer-logs/export", { 
        params,
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error("Error exporting transfer logs:", error);
      throw error;
    }
  }
};