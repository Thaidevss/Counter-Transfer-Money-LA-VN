<template>
  <div class="profile-page">
    <a-row :gutter="16">
      <a-col :xs="24" :md="8">
        <a-card>
          <div class="profile-avatar-section">
            <a-avatar :size="120" style="background-color: #1890ff; font-size: 48px;">
              {{ userInitial }}
            </a-avatar>
            <h2 style="margin-top: 16px;">{{ userName }}</h2>
            <p style="color: #8c8c8c;">{{ userRole }}</p>
            <a-button type="primary" style="margin-top: 16px;">
              <edit-outlined />
              Edit Profile
            </a-button>
          </div>
        </a-card>
      </a-col>

      <a-col :xs="24" :md="16">
        <a-card title="Personal Information">
          <a-descriptions bordered :column="1">
            <a-descriptions-item label="Full Name">
              {{ userName }}
            </a-descriptions-item>
            <a-descriptions-item label="Email">
              john.doe@laovietbank.com
            </a-descriptions-item>
            <a-descriptions-item label="Phone">
              +856 20 12345678
            </a-descriptions-item>
            <a-descriptions-item label="Role">
              {{ userRole }}
            </a-descriptions-item>
            <a-descriptions-item label="Branch">
              Vientiane Branch
            </a-descriptions-item>
            <a-descriptions-item label="Employee ID">
              LVB-2024-001
            </a-descriptions-item>
            <a-descriptions-item label="Joined Date">
              January 15, 2024
            </a-descriptions-item>
          </a-descriptions>
        </a-card>

        <a-card title="Change Password" style="margin-top: 16px;">
          <a-form layout="vertical" @finish="handleChangePassword">
            <a-form-item label="Current Password" name="currentPassword">
              <a-input-password placeholder="Enter current password" />
            </a-form-item>
            <a-form-item label="New Password" name="newPassword">
              <a-input-password placeholder="Enter new password" />
            </a-form-item>
            <a-form-item label="Confirm Password" name="confirmPassword">
              <a-input-password placeholder="Confirm new password" />
            </a-form-item>
            <a-form-item>
              <a-button type="primary" html-type="submit">
                Update Password
              </a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { EditOutlined } from '@ant-design/icons-vue'

const userName = ref(localStorage.getItem('username') || 'John Doe')
const userRole = ref(localStorage.getItem('user_role') || 'teller')
const userInitial = computed(() => userName.value.charAt(0).toUpperCase())

function handleChangePassword() {
  message.success('Password updated successfully')
}
</script>

<style scoped>
.profile-page {
  padding: 0;
}

.profile-avatar-section {
  text-align: center;
  padding: 24px 0;
}
</style>