import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const isLoading = ref(false)
  const error = ref('')

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const userInfo = computed(() => user.value)
  const userRole = computed(() => user.value?.ROLE_NAME || '')
  const userName = computed(() => user.value?.EMPNAME || '')
  const userBranch = computed(() => user.value?.BRN_NAME || '')
  const userDepartment = computed(() => user.value?.DEP || '')

  // Check specific role permissions
  const isChecker = computed(() => userRole.value === 'CHECKER')
  const isMaker = computed(() => userRole.value === 'MAKER')

  // Actions
  const login = async (username, password) => {
    isLoading.value = true
    error.value = ''
    
    try {
      const response = await api.post('/auth/login', {
        username,
        password
      })

      if (response.data.statusCode === 200) {
        // Save token and user data
        token.value = response.data.data.token
        user.value = response.data.data.user
        
        // Store in localStorage
        localStorage.setItem('token', token.value)
        localStorage.setItem('user', JSON.stringify(user.value))
        localStorage.setItem('isAuthenticated', 'true')
        
        console.log('Login successful - User:', user.value)
        
        return {
          success: true,
          message: response.data.message,
          user: user.value
        }
      } else {
        throw new Error(response.data.message || 'Login failed')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Login failed'
      return {
        success: false,
        message: error.value
      }
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('isAuthenticated')
    console.log('Logged out - Auth state cleared')
  }

  const clearError = () => {
    error.value = ''
  }

  // Check if user has permission for specific action
  const hasPermission = (requiredRoles) => {
    if (!requiredRoles || requiredRoles.length === 0) return true
    return requiredRoles.includes(userRole.value)
  }

  // Initialize from localStorage
  const initializeAuth = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    if (savedToken) {
      token.value = savedToken
    }
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
    console.log('Auth initialized from localStorage:', { 
      hasToken: !!savedToken, 
      hasUser: !!savedUser 
    })
  }

  return {
    // State
    token,
    user,
    isLoading,
    error,
    
    // Getters
    isAuthenticated,
    userInfo,
    userRole,
    userName,
    userBranch,
    userDepartment,
    isChecker,
    isMaker,
    
    // Actions
    login,
    logout,
    clearError,
    hasPermission,
    initializeAuth
  }
})