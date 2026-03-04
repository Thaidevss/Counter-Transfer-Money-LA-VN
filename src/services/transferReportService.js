import { api } from "./api";

export const transferReportService = {
  async getTransferReport(params = {}) {
    try {
      console.log('🌐 API Request params:', params);
      
      const response = await api.get("/transfer/reports/data", { params });
      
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

  async getTransferUploadReport(params = {}) {
    try {
      console.log('🌐 API Request params:', params);
      
      const response = await api.get("/transfer/batch/report", { params });
      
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

  async getTransferReportExport(params = {}) {
    try {
      console.log('🌐 API Request params:', params);
      
      const response = await api.get("/transfer/reports/export", { params });
      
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
};