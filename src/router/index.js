// import { createRouter, createWebHistory } from 'vue-router'

// const routes = [
//   {
//     path: '',
//     name: 'CreateTransfer',
//     component: () => import('../views/CreateTransfer.vue'),
//     meta: { 
//       title: 'Create Transfer',
//       requiresAuth: true,
//       role: ['teller']
//     }
//   },
//   {
//     path: '/transfer/pending',
//     name: 'PendingTransfers',
//     component: () => import('../views/PendingTransfers.vue'),
//     meta: { title: 'Pending Transfers' }
//   },
//   {
//     path: '/transfer/authorized',
//     name: 'AuthorizedTransfers',
//     component: () => import('../views/AuthorizedTransfers.vue'),
//     meta: { title: 'Authorized Transfers' }
//   },
//   {
//     path: '/transfer/rejected',
//     name: 'RejectedTransfers',
//     component: () => import('../views/RejectedTransfers.vue'),
//     meta: { title: 'Rejected Transfers' }
//   },
//   {
//     path: '/transfer/edit/:id',
//     name: 'EditTransfer',
//     component: () => import('../views/EditTransfer.vue'),
//     meta: { 
//       requiresAuth: true,
//       title: 'Edit Transfer'
//     }
//   },
//   {
//     path: '/authorization/level1',
//     name: 'Level1Authorization',
//     component: () => import('../views/Level1Authorization.vue'),
//     meta: { title: 'Level 1 Authorization' }
//   },
//   {
//     path: '/authorization/level2',
//     name: 'Level2Authorization',
//     component: () => import('../views/Level2Authorization.vue'),
//     meta: { title: 'Level 2 Authorization' }
//   },
//   {
//     path: '/transaction/history',
//     name: 'TransactionHistory',
//     component: () => import('../views/TransactionHistory.vue'),
//     meta: { title: 'Transaction History' }
//   },
//   {
//     path: '/login',
//     name: 'Login',
//     component: () => import('../views/Login.vue'),
//     meta: { title: 'Login', requiresAuth: false }
//   },
// ]

// const router = createRouter({
//   history: createWebHistory(),
//   routes
// })

// // Navigation guard
// // router.beforeEach((to, from, next) => {
// //   const isAuthenticated = localStorage.getItem('auth_token')
// //   const userRole = localStorage.getItem('user_role')

// //   // Check if route requires auth
// //   if (to.meta.requiresAuth && !isAuthenticated) {
// //     next('/login')
// //     return
// //   }

// //   // Check if user has required role
// //   if (to.meta.role && !to.meta.role.includes(userRole)) {
// //     next('/')
// //     return
// //   }

// //   // Update document title
// //   document.title = to.meta.title ? `${to.meta.title} - Lao Viet Bank` : 'Lao Viet Bank'
  
// //   next()
// // })

// export default router

// router/index.js
import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '',
    name: 'CreateTransfer',
    component: () => import('../views/CreateTransfer.vue'),
    meta: { 
      title: 'Create Transfer',
      requiresAuth: true,
      role: ['checker']
    }
  },
  {
    path: '/transfer/pending',
    name: 'PendingTransfers',
    component: () => import('../views/PendingTransfers.vue'),
    meta: { 
      title: 'Pending Transfers',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/authorized',
    name: 'AuthorizedTransfers',
    component: () => import('../views/AuthorizedTransfers.vue'),
    meta: { 
      title: 'Authorized Transfers',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/rejected',
    name: 'RejectedTransfers',
    component: () => import('../views/RejectedTransfers.vue'),
    meta: { 
      title: 'Rejected Transfers',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/deleted',
    name: 'DeletedTransfers',
    component: () => import('../views/DeleteTransfer.vue'),
    meta: { 
      title: 'Deleted Transfers',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/pending',
    name: 'PendingUpload',
    component: () => import('../views/PendingUpload.vue'),
    meta: { 
      title: 'Pending Upload',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/authorized',
    name: 'AuthorizeUpload',
    component: () => import('../views/AuthorizeUpload.vue'),
    meta: { 
      title: 'Authorize Upload',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/rejected',
    name: 'RejectedUpload',
    component: () => import('../views/RejectedUpload.vue'),
    meta: { 
      title: 'Rejected Upload',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/deleted',
    name: 'DeletedUpload',
    component: () => import('../views/DeleteUpload.vue'),
    meta: { 
      title: 'Deleted Upload',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/contact-authorization',
    name: 'UploadAuthorization',
    component: () => import('../views/AuthorizeUpload.vue'),
    meta: { 
      title: 'Upload Contact Authorization',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/contact-authorized',
    name: 'UploadAuthorized',
    component: () => import('../views/AuthorizedUpload.vue'),
    meta: { 
      title: 'Upload Contact Authorized',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/edit/:id',
    name: 'EditTransfer',
    component: () => import('../views/EditTransfer.vue'),
    meta: { 
      requiresAuth: true,
      title: 'Edit Transfer'
    }
  },
  {
    path: '/authorization/level1',
    name: 'Level1Authorization',
    component: () => import('../views/Level1Authorization.vue'),
    meta: { 
      title: 'Level 1 Authorization',
      requiresAuth: true 
    }
  },
  {
    path: '/authorized/level1',
    name: 'Level1Authorized',
    component: () => import('../views/Level1Authorized.vue'),
    meta: { 
      title: 'Level 1 Authorized',
      requiresAuth: true 
    }
  },
  {
    path: '/authorization/level2',
    name: 'Level2Authorization',
    component: () => import('../views/Level2Authorization.vue'),
    meta: { 
      title: 'Level 2 Authorization',
      requiresAuth: true 
    }
  },
  {
    path: '/authorized/level2',
    name: 'Level2Authorized',
    component: () => import('../views/Level2Authorized.vue'),
    meta: { 
      title: 'Level 2 Authorized',
      requiresAuth: true 
    }
  },
  {
    path: '/upload/contact',
    name: 'uploadContactInput',
    component: () => import('../views/UploadContact.vue'),
    meta: { 
      title: 'Upload Contact Input',
      requiresAuth: true 
    }
  },
  {
    path: '/upload/contact-authorization',
    name: 'uploadContact',
    component: () => import('../views/UploadAuthorization.vue'),
    meta: { 
      title: 'Upload Contact Authorization',
      requiresAuth: true 
    }
  },
  {
    path: '/transactions',
    name: 'TransactionHistory',
    component: () => import('../views/TransactionHistory.vue'),
    meta: { 
      title: 'Transaction History',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer-logs',
    name: 'TransferLogs',
    component: () => import('../views/TransferLogs.vue'),
    meta: { 
      title: 'Transfer Logs',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/upload/logs',
    name: 'TransferUploadLogs',
    component: () => import('../views/TransferUploadLogs.vue'),
    meta: { 
      title: 'Transfer Upload Logs',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/report',
    name: 'TransferReport',
    component: () => import('../views/reportTransfer.vue'),
    meta: { 
      title: 'Transfer Report',
      requiresAuth: true 
    }
  },
  {
    path: '/transfer/report-upload',
    name: 'TransferReportUpload',
    component: () => import('../views/reportTransferUpload.vue'),
    meta: { 
      title: 'Transfer Report Upload',
      requiresAuth: true 
    }
  },
  {
    path: '/reports/rbd',
    name: 'TransferReportRBD',
    component: () => import('../views/reportTransferRBD.vue'),
    meta: { 
      title: 'Transfer Report RBD',
      requiresAuth: true 
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { 
      title: 'Login', 
      requiresAuth: false 
    }
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Initialize auth state from store
  authStore.initializeAuth()
  
  const isAuthenticated = authStore.isAuthenticated
  const userRole = authStore.userRole // ใช้จาก store แทน localStorage
  
  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
    return
  }

  // Check if user has required role
  if (to.meta.allowedRoles && userRole && !to.meta.allowedRoles.includes(userRole)) {
    message.warning('You do not have permission to access this page')
    next('/')
    return
  }

  // Redirect to dashboard if already authenticated and trying to access login
  if (to.path === '/login' && isAuthenticated) {
    next('/')
    return
  }

  // Update document title
  document.title = to.meta.title ? `${to.meta.title} - Lao Viet Bank` : 'Lao Viet Bank'
  
  next()
})

export default router