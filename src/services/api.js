// import axios from 'axios'
// const API = import.meta.env.VITE_BASE_API

// export const api = axios.create({
//   baseURL: API,
//   timeout: 15000,
//   headers: {
//     'Content-Type': 'application/json'
//   }
// })

// // Request interceptor
// api.interceptors.request.use(
//   config => {
//     const token = localStorage.getItem('token')
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`
//     }
//     return config
//   },
//   error => {
//     return Promise.reject(error)
//   }
// )

// // Response interceptor
// api.interceptors.response.use(
//   response => {
//     return response
//   },
//   error => {
//     if (error.response) {
//       // Server responded with error
//       console.error('API Error Response:', error.response.data)
    
//       if (error.response.status === 401) {
//         localStorage.removeItem('token')
//         localStorage.removeItem('user')
//         window.location.href = '/login'
//       }
//     } else if (error.request) {
//       // Request made but no response
//       console.error('API No Response:', error.request)
//     } else {
//       console.error('API Error:', error.message)
//     }
//     return Promise.reject(error)
//   }
// )

// api.js
import axios from 'axios'
const API = import.meta.env.VITE_BASE_API

export const api = axios.create({
  baseURL: API,
  timeout: 60000, // เพิ่มเป็น 60 วินาที
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // เพิ่ม timestamp เพื่อ debug
    config.metadata = { startTime: new Date() }
    console.log(`🚀 [API Request] ${config.method.toUpperCase()} ${config.url}`, config.data)
    
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor - ปรับปรุงการจัดการ error
api.interceptors.response.use(
  response => {
    // คำนวณระยะเวลาที่ใช้
    const endTime = new Date()
    const startTime = response.config.metadata?.startTime
    const duration = startTime ? endTime - startTime : 0
    
    console.log(`✅ [API Response] ${response.config.method.toUpperCase()} ${response.config.url} - ${duration}ms`)
    
    // ถ้าใกล้ timeout ให้แจ้งเตือน
    if (duration > 12000) {
      console.warn(`⚠️ Request took ${duration}ms, close to timeout!`)
    }
    
    return response
  },
  error => {
    if (error.code === 'ECONNABORTED') {
      console.error('⏰ [API Timeout] Request exceeded time limit:', error.config?.url)
      
      // สร้าง error object ที่มีข้อมูลครบ
      const timeoutError = new Error('Request timeout')
      timeoutError.code = 'ECONNABORTED'
      timeoutError.config = error.config
      timeoutError.request = error.request
      
      return Promise.reject(timeoutError)
    }
    
    if (error.response) {
      console.error('❌ [API Error Response]:', {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url
      })
    
      if (error.response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    } else if (error.request) {
      console.error('📡 [API No Response]:', error.request)
    } else {
      console.error('🔧 [API Error]:', error.message)
    }
    
    return Promise.reject(error)
  }
)