<template>
  <a-modal
    :open="visible"
    :title="title"
    width="500px"
    :footer="null"
    class="profile-modal"
    @cancel="closeModal"
  >
    <div class="profile-modal-content">
      <!-- Header Section -->
      <div class="profile-header">
        <div class="avatar-section">
          <a-avatar 
            class="profile-avatar"
            :size="80" 
            :style="{ 
              background: 'linear-gradient(135deg, #0A146E 0%, #1890ff 100%)',
              fontSize: '24px',
              fontWeight: 'bold',
              boxShadow: '0 4px 16px rgba(10, 20, 110, 0.3)'
            }"
          >
            {{ userInitial }}
          </a-avatar>
          <div class="online-status">
            <div class="status-dot"></div>
            <span class="status-text">Online</span>
          </div>
        </div>
        
        <div class="profile-info">
          <h2 class="user-name">{{ userName }}</h2>
          <div class="user-role-badge">
            <a-tag :color="roleColor" class="role-tag">
              {{ userRole }}
            </a-tag>
          </div>
          <p class="user-email">{{ userEmail }}</p>
        </div>
      </div>

      <!-- Details Section -->
      <a-divider />
      
      <div class="profile-details">
        <div class="details-section">
          <h3 class="section-title">Personal Information</h3>
          
          <div class="detail-item">
            <span class="detail-label">
              <user-outlined />
              Full Name:
            </span>
            <span class="detail-value">{{ userFullName }}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">
              <idcard-outlined />
              Employee ID:
            </span>
            <span class="detail-value">{{ userId }}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">
              <environment-outlined />
              Department:
            </span>
            <span class="detail-value">{{ userDepartment }}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">
              <home-outlined />
              Branch:
            </span>
            <span class="detail-value">{{ userBranch }}</span>
          </div>
        </div>

        <div class="details-section">
          <h3 class="section-title">Account Information</h3>
          
          <div class="detail-item">
            <span class="detail-label">
              <security-scan-outlined />
              Role:
            </span>
            <span class="detail-value">{{ userRole }}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">
              <calendar-outlined />
              Last Login:
            </span>
            <span class="detail-value">{{ formatDateTime(lastLogin) }}</span>
          </div>
        </div>

        <!-- <div class="details-section" v-if="userPermissions.length > 0">
          <h3 class="section-title">Permissions</h3>
          
          <div class="permissions-grid">
            <a-tag 
              v-for="permission in userPermissions" 
              :key="permission"
              color="blue"
              class="permission-tag"
            >
              <check-circle-outlined />
              {{ permission }}
            </a-tag>
          </div>
        </div> -->
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import {
  UserOutlined,
  IdcardOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  SecurityScanOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  CheckCircleOutlined,
  EditOutlined,
  LockOutlined,
  AuditOutlined,
  SettingOutlined
} from '@ant-design/icons-vue'

const props = defineProps({
  user: {
    type: Object,
    default: () => ({})
  },
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'User Profile'
  }
})

const emit = defineEmits(['update:visible', 'close', 'edit', 'changePassword'])

// Computed properties
const userName = computed(() => props.user.EMPNAME || props.user.USERAD || 'Unknown User')
const userInitial = computed(() => userName.value.charAt(0).toUpperCase())
const userRole = computed(() => props.user.ROLE_NAME || props.user.ROLE_CODE || 'N/A')
const userEmail = computed(() => props.user.EMAIL1)
const userFullName = computed(() => props.user.EMPNAME || props.user.FULL_NAME || userName.value)
const userId = computed(() => props.user.EMPID || props.user.USER_ID || 'N/A')
const userDepartment = computed(() => props.user.DEP_NAME || props.user.DEP_CODE || 'N/A')
const userBranch = computed(() => props.user.BRN_CODE || props.user.BRANCH_NAME || 'N/A')

const roleColor = computed(() => {
  const role = userRole.value.toLowerCase()
  if (role.includes('admin')) return 'red'
  if (role.includes('checker')) return 'green'
  if (role.includes('teller')) return 'blue'
  if (role.includes('supervisor')) return 'purple'
  return 'default'
})

const lastLogin = computed(() => {
  // ตรวจสอบจาก localStorage หรือ server
  const lastLoginTime = localStorage.getItem('last_login_time')
  return lastLoginTime || new Date().toISOString()
})

const sessionDuration = computed(() => {
  // คำนวณระยะเวลาการใช้งาน session
  const loginTime = localStorage.getItem('login_time')
  if (!loginTime) return 'N/A'
  
  const now = new Date()
  const login = new Date(loginTime)
  const diffMs = now - login
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const mins = diffMins % 60
  
  if (diffHours > 0) {
    return `${diffHours}h ${mins}m`
  }
  return `${mins}m`
})

const userIP = computed(() => {
  // ตัวอย่าง IP, ใน production อาจดึงจาก API
  return '192.168.1.100'
})

const userPermissions = computed(() => {
  const role = userRole.value.toLowerCase()
  const permissions = []
  
  if (role.includes('teller')) {
    permissions.push('Create Transfer', 'Edit Transfer', 'View Transfers')
  }
  if (role.includes('checker')) {
    permissions.push('Approve Level 1', 'Approve Level 2', 'Reject Transfer')
  }
  if (role.includes('admin')) {
    permissions.push('User Management', 'System Settings', 'Audit Logs')
  }
  if (role.includes('supervisor')) {
    permissions.push('View All Transfers', 'Reports', 'Audit Logs')
  }
  
  return permissions
})

// Methods
function handleEditProfile() {
  emit('edit', props.user)
  message.info('Edit profile feature coming soon!')
}

function handleChangePassword() {
  emit('changePassword', props.user)
  message.info('Change password feature coming soon!')
}

function handleViewActivity() {
  message.info('Activity log feature coming soon!')
}

function handleSystemSettings() {
  message.info('System settings feature coming soon!')
}

function formatDateTime(dateTimeString) {
  if (!dateTimeString) return 'N/A'
  
  try {
    const date = new Date(dateTimeString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return dateTimeString
  }
}

// Close modal
function closeModal() {
  emit('update:visible', false)
  emit('close')
}
</script>

<style scoped>
.profile-modal :deep(.ant-modal-content) {
  border-radius: 16px;
  border: 2px solid #e8ecf7;
  box-shadow: 0 15px 50px rgba(10, 20, 110, 0.2);
}

.profile-modal :deep(.ant-modal-header) {
  background: linear-gradient(135deg, #f8f9fd 0%, #e8ecf7 100%);
  border-bottom: 2px solid #e8ecf7;
  border-radius: 16px 16px 0 0;
  padding: 20px 24px;
}

.profile-modal :deep(.ant-modal-title) {
  color: #0A146E;
  font-weight: 700;
  font-size: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.profile-modal-content {
  padding: 8px 0;
}

/* Profile Header */
.profile-header {
  display: flex;
  gap: 24px;
  align-items: center;
  margin-bottom: 20px;
}

.avatar-section {
  position: relative;
  text-align: center;
}

.profile-avatar {
  border: 4px solid white;
  box-shadow: 0 4px 20px rgba(10, 20, 110, 0.2);
  margin-bottom: 8px;
}

.online-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: #10b981;
  font-weight: 600;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(16, 185, 129, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}

.profile-info {
  flex: 1;
}

.user-name {
  font-size: 22px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 8px 0;
}

.user-role-badge {
  margin-bottom: 8px;
}

.role-tag {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
}

.user-email {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-email::before {
  content: '✉';
  font-size: 12px;
}

/* Profile Details */
.profile-details {
  margin: 20px 0;
}

.details-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #0A146E;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-weight: 600;
  color: #6b7280;
  min-width: 160px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-label :deep(.anticon) {
  font-size: 14px;
}

.detail-value {
  color: #374151;
  flex: 1;
  font-size: 13px;
  font-weight: 500;
}

/* Permissions Grid */
.permissions-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.permission-tag {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Profile Actions */
.profile-actions {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.edit-profile-btn {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%);
  border: none;
  border-radius: 8px;
  height: 40px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.edit-profile-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(10, 20, 110, 0.3);
}

.change-password-btn {
  border: 2px solid #0A146E;
  background: white;
  color: #0A146E;
  border-radius: 8px;
  height: 40px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.change-password-btn:hover {
  background: #0A146E;
  color: white;
  border-color: #0A146E;
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid #e8ecf7;
}

.view-activity-btn,
.settings-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #0A146E;
}

.view-activity-btn:hover,
.settings-btn:hover {
  color: #1a2ba5;
}

/* Responsive */
@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .detail-label {
    min-width: auto;
  }
  
  .permissions-grid {
    justify-content: center;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 12px;
  }
}
</style>