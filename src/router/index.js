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
import { createRouter, createWebHistory } from 'vue-router'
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
    path: '/transaction/history',
    name: 'TransactionHistory',
    component: () => import('../views/TransactionHistory.vue'),
    meta: { 
      title: 'Transaction History',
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
  history: createWebHistory(),
  routes
})

// Navigation guard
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
    // ถ้าไม่มีสิทธิ์ให้ redirect ไปหน้า dashboard หรือหน้าแรก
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