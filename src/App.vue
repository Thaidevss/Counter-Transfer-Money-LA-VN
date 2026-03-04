<template>
  <Login v-if="!authStore.isAuthenticated && $route.path !== '/login'" />
  <a-layout v-else style="height: 100vh; overflow: hidden">
    <a-layout-sider 
      v-if="authStore.isAuthenticated"
      v-model:collapsed="collapsed" 
      collapsible 
      :width="230" 
      style="overflow: hidden"
    >
      <div class="logo-container">
        <img src="./assets/icons/lvb-icon2.jpg" alt="Lao Viet Bank Logo" class="logo" />
        <h1 class="bank-name" v-if="!collapsed">LAO VIET BANK</h1>
      </div>
      
      <a-menu 
        v-model:selectedKeys="selectedKeys" 
        theme="dark" 
        mode="inline"
        @click="handleMenuClick"
        style="overflow: auto; height: calc(100vh - 84px)"
      >
        <!-- ===== SECTION: For RBD ===== -->
        <template v-if="showRBDSection">
          <div class="menu-section-divider">
            <span class="menu-section-label" v-if="!collapsed">For RBD</span>
            <span class="menu-section-label-collapsed" v-else title="For RBD">RBD</span>
            <div class="menu-section-line"></div>
          </div>

          <a-menu-item key="/">
            <desktop-outlined style="font-size: 16px"/>
            <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.newTransfer') }}</span>
          </a-menu-item>
          
          <a-sub-menu key="sub1">
            <template #title>
              <span>
                <SwapOutlined style="font-size: 18px"/>
                <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.myTransfer') }}</span>
              </span>
            </template>
            <a-menu-item key="/transfer/pending">
              <UndoOutlined spin style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.pending') }}</span>
            </a-menu-item>
            <a-menu-item key="/transfer/authorized">
              <CheckCircleOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorized') }}</span>
            </a-menu-item>
            <a-menu-item key="/transfer/rejected">
              <CloseCircleOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.rejected') }}</span>
            </a-menu-item>
            <a-menu-item key="/transfer/deleted">
              <DeleteOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.deleted') }}</span>
            </a-menu-item>
          </a-sub-menu>

          <a-menu-item key="/transactions">
            <OrderedListOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              {{ $t('app.menu.transactions') }}
            </span>
          </a-menu-item>

          <a-menu-item key="/reports/rbd">
            <FileTextOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              {{ $t('app.menu.reports') }} [ RBD ]
            </span>
          </a-menu-item>
        </template>

        <!-- ===== Authorize Transfer Menu ===== -->
        <!--
          แยกออกมานอก showRBDSection โดยเฉพาะ
          เพื่อให้ IPD checker (LVB010011) เห็น Level 2 ได้
          และ checker แผนกอื่นเห็น Level 1 ได้
          
          Matrix:
            checker + ไม่ใช่ IPD  → เห็น L1 เท่านั้น
            checker + เป็น IPD    → เห็น L2 เท่านั้น
            Super user (IT)       → เห็นทั้ง L1 และ L2
            teller / admin        → ไม่เห็นเลย
        -->
        <template v-if="showAuthorizeMenu">
          <div class="menu-section-divider">
            <span class="menu-section-label" v-if="!collapsed">Authorize</span>
            <span class="menu-section-label-collapsed" v-else title="Authorize">AUTH</span>
            <div class="menu-section-line"></div>
          </div>

          <a-sub-menu key="sub2">
            <template #title>
              <span>
                <AuditOutlined style="font-size: 18px" />
                <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorize') }}</span>
              </span>
            </template>

            <!-- Level 1: checker ทุกคน ยกเว้น IPD (LVB010011) -->
            <a-menu-item 
              key="/authorization/level1" 
              v-if="showApproveL1Menu"
            >
              <CheckCircleOutlined style="font-size: 18px" />
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorization_level1') }}</span>
            </a-menu-item>
            <a-menu-item 
              key="/authorized/level1" 
              v-if="showApproveL1Menu"
            >
              <CheckCircleOutlined style="font-size: 18px" />
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorized_level1') }}</span>
            </a-menu-item>

            <!-- Level 2: เฉพาะ checker IPD (LVB010011) เท่านั้น -->
            <a-menu-item 
              key="/authorization/level2" 
              v-if="showApproveL2Menu"
            >
              <CheckCircleOutlined style="font-size: 18px" />
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorization_level2') }}</span>
            </a-menu-item>
            <a-menu-item 
              key="/authorized/level2" 
              v-if="showApproveL2Menu"
            >
              <CheckCircleOutlined style="font-size: 18px" />
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.authorized_level2') }}</span>
            </a-menu-item>
          </a-sub-menu>
        </template>

        <!-- ===== SECTION: For IPD ===== -->
        <template v-if="showIPDSection">
          <div class="menu-section-divider">
            <span class="menu-section-label" v-if="!collapsed">For IPD</span>
            <span class="menu-section-label-collapsed" v-else title="For IPD">IPD</span>
            <div class="menu-section-line"></div>
          </div>
          
          <a-menu-item key="/upload/contact">
            <desktop-outlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">UPLOAD CONTACT</span>
          </a-menu-item>

          <a-sub-menu key="sub3">
            <template #title>
              <span>
                <AuditOutlined style="font-size: 18px"/>
                <span style="font-size: 12px; font-weight: 500; color: white">UPLOAD CONTACT</span>
              </span>
            </template>
            <a-menu-item key="/transfer/upload/pending">
              <UndoOutlined spin style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.pending') }}</span>
            </a-menu-item>
            <a-menu-item key="/transfer/upload/contact-authorized">
              <CheckCircleOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">AUTHORIZED</span>
            </a-menu-item>
            <a-menu-item key="/transfer/upload/rejected">
              <CloseCircleOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.rejected') }}</span>
            </a-menu-item>
            <a-menu-item key="/transfer/upload/deleted">
              <DeleteOutlined style="font-size: 18px"/>
              <span style="font-size: 12px; font-weight: 500; color: white">{{ $t('app.menu.deleted') }}</span>
            </a-menu-item>
          </a-sub-menu>

          <!-- ===== SECTION: Report for IPD ===== -->
          <div class="menu-section-divider">
            <span class="menu-section-label" v-if="!collapsed">Report for IPD</span>
            <span class="menu-section-label-collapsed" v-else title="Report for IPD">RPT</span>
            <div class="menu-section-line"></div>
          </div>

          <a-menu-item key="/transfer/report">
            <FileTextOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              REPORT [ OS42 ]
            </span>
          </a-menu-item>

          <a-menu-item key="/transfer/report-upload">
            <FileTextOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              REPORT [ OS30 ]
            </span>
          </a-menu-item>
        </template>
        
        <!-- ===== SECTION: Log checking for IT ===== -->
        <template v-if="showITSection">
          <div class="menu-section-divider">
            <span class="menu-section-label" v-if="!collapsed">Log checking for IT</span>
            <span class="menu-section-label-collapsed" v-else title="Log checking for IT">LOG</span>
            <div class="menu-section-line"></div>
          </div>

          <a-menu-item key="/transfer-logs">
            <FieldTimeOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              TRANSFER LOGS IT
            </span>
          </a-menu-item>
          <a-menu-item key="/transfer/upload/logs">
            <FieldTimeOutlined style="font-size: 18px" />
            <span style="font-size: 12px; font-weight: 500; color: white">
              UPLOAD LOGS IT
            </span>
          </a-menu-item>
        </template>

      </a-menu>
    </a-layout-sider>
    
    <a-layout style="height: 100vh; overflow: hidden">
      <a-layout-header 
        v-if="authStore.isAuthenticated" 
        class="main-header"
      >
        <div class="header-left">
          <div class="page-title-container">
            <div class="title-icon">
              <DesktopOutlined />
            </div>
            <div class="title-content">
              <h2 class="page-title">{{ currentPageTitle }}</h2>
              <p class="page-subtitle">{{ userRoleText }} | {{ branchText }}</p>
            </div>
          </div>
        </div>
        
        <div class="header-right">
          <!-- Language Switcher -->
          <div class="language-switcher">
            <a-dropdown :trigger="['click']" placement="bottomRight">
              <div class="language-trigger">
                <div class="language-flag">
                  <span>{{ currentLanguage.flag }}</span>
                </div>
                <span class="language-name">{{ currentLanguage.name }}</span>
                <DownOutlined class="dropdown-arrow" />
              </div>
              <template #overlay>
                <a-menu class="language-menu" @click="handleLanguageChange">
                  <a-menu-item 
                    v-for="lang in availableLanguages" 
                    :key="lang.code"
                    :class="{ 'menu-item-active': currentLang === lang.code }"
                  >
                    <span class="language-option">
                      <span class="flag">{{ lang.flag }}</span>
                      <span class="name">{{ lang.name }}</span>
                    </span>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>

          <!-- User Profile Section -->
          <div class="user-profile-section">
            <a-dropdown :trigger="['click']" placement="bottomRight">
              <div class="user-profile-trigger">
                <div class="user-avatar-container">
                  <a-avatar 
                    class="user-avatar"
                    :size="40" 
                    :style="{ 
                      background: 'linear-gradient(135deg, #0A146E 0%, #1890ff 100%)',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      boxShadow: '0 2px 8px rgba(10, 20, 110, 0.3)'
                    }"
                  >
                    {{ userInitial }}
                  </a-avatar>
                  <div class="online-indicator"></div>
                </div>
                <div class="user-info">
                  <div class="user-name">{{ authStore.userName }}</div>
                  <div class="user-role">{{ userRoleText }}</div>
                </div>
                <DownOutlined class="dropdown-arrow" />
              </div>
              <template #overlay>
                <a-menu class="user-menu">
                  <a-menu-item key="profile" @click="handleProfile">
                    <template #icon><UserOutlined /></template>
                    <span>{{ $t('app.menu.profile') }}</span>
                  </a-menu-item>
                  <a-menu-item key="settings" @click="handleSettings">
                    <template #icon><SettingOutlined /></template>
                    <span>{{ $t('app.menu.settings') }}</span>
                  </a-menu-item>
                  <a-menu-divider />
                  <a-menu-item key="logout" @click="handleLogout" class="logout-item">
                    <template #icon><LogoutOutlined /></template>
                    <span>{{ $t('app.menu.logout') }}</span>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </div>
      </a-layout-header>
      
      <!-- Content Area -->
      <a-layout-content 
        class="main-content-area" 
        :class="{ 
          'login-content': !authStore.isAuthenticated,
          'no-header-content': !authStore.isAuthenticated
        }"
      >
        <div 
          class="content-wrapper" 
          :class="{ 
            'login-wrapper': !authStore.isAuthenticated,
            'no-header-wrapper': !authStore.isAuthenticated
          }"
        >
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" :key="$route.fullPath" />
            </transition>
          </router-view>
        </div>
      </a-layout-content>
      
      <a-layout-footer 
        v-if="authStore.isAuthenticated" 
        class="footer" 
        style="text-align: center; flex-shrink: 0;"
      >
        {{ $t('app.footer') }}
      </a-layout-footer>
    </a-layout>
  </a-layout>

  <ProfileModal
    v-if="authStore.isAuthenticated"
    v-model:visible="showProfileModal"
    :user="authStore.userInfo"
    :title="$t('app.user.profile')"
  />
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { message } from 'ant-design-vue';
import { useAuthStore } from './stores/auth';
import Login from './views/Login.vue';
import ProfileModal from './components/common/ProfileModal.vue';
import { 
  UserOutlined, 
  LogoutOutlined,
  SettingOutlined,
  DownOutlined,
  DesktopOutlined,
  SwapOutlined,
  CheckCircleOutlined,
  UnorderedListOutlined,
  FileOutlined,
  FileTextOutlined,
  FieldTimeOutlined,
  UndoOutlined,
  CloseCircleOutlined,
  AuditOutlined,
  DeleteOutlined,
  OrderedListOutlined
} from '@ant-design/icons-vue';

const { t, locale } = useI18n();
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const collapsed = ref(false);
const selectedKeys = ref([route.path]);
const showProfileModal = ref(false);

const handleProfile = () => {
  showProfileModal.value = true;
};

const currentLang = computed({
  get: () => locale.value,
  set: (value) => {
    const validLanguages = ['en', 'vn'];
    if (validLanguages.includes(value)) {
      locale.value = value;
      localStorage.setItem('language', value);
    } else {
      console.error(`Attempted to set invalid language: ${value}`);
    }
  }
});

// ============================================================
// Department & Role Constants
// ============================================================
const IPD_DEP_CODE = 'LVB010011'; // IPD department
const IT_DEP_CODE  = 'LVB010016'; // IT department (Super user)

// ============================================================
// User Info
// ============================================================
const currentUser = computed(() => authStore.userInfo);
const userInitial = computed(() =>
  currentUser.value?.EMPNAME ? currentUser.value.EMPNAME.charAt(0).toUpperCase() : 'U'
);
const userRole    = computed(() => authStore.userRole);
const userDepCode = computed(() => currentUser.value?.DEP_CODE || '');
const userBranch  = computed(() => authStore.userBranch);

// ============================================================
// Department / Role Flags
// ============================================================
/** IT (Super user) — เห็นทุก section และทุก menu */
const isSuperUser = computed(() => userDepCode.value === IT_DEP_CODE);

/** IPD department (LVB010011) */
const isIPDUser   = computed(() => userDepCode.value === IPD_DEP_CODE);

/** เช็คว่าเป็น checker หรือไม่ */
const isChecker   = computed(() => userRole.value.toLowerCase() === 'checker');

// ============================================================
// Section Visibility
// ============================================================
/**
 * RBD Section — New Transfer, My Transfer, Transactions
 *   Super user ✅ | แผนกอื่นที่ไม่ใช่ IPD ✅ | IPD ❌
 */
const showRBDSection = computed(() => {
  if (isSuperUser.value) return true;
  return !isIPDUser.value;
});

/**
 * IPD Section — Upload Contact, Reports
 *   Super user ✅ | IPD ✅ | อื่นๆ ❌
 */
const showIPDSection = computed(() => {
  if (isSuperUser.value) return true;
  return isIPDUser.value;
});

/**
 * IT Section — Log checking
 *   Super user (IT) ✅ | อื่นๆ ❌
 */
const showITSection = computed(() => isSuperUser.value);

// ============================================================
// Authorize Sub-menu Visibility
// ============================================================
/**
 * Parent "Authorize" sub-menu
 * อยู่นอก showRBDSection เพื่อให้ IPD checker เห็น Level 2 ได้
 *
 *   Super user ✅ | checker ทุกแผนก ✅ | teller/admin ❌
 */
const showAuthorizeMenu = computed(() => {
  if (isSuperUser.value) return true;
  return isChecker.value;
});

/**
 * Authorization Level 1
 *   Super user ✅ | checker ที่ไม่ใช่ IPD ✅ | checker IPD ❌ | teller/admin ❌
 */
const showApproveL1Menu = computed(() => {
  if (isSuperUser.value) return true;
  return isChecker.value && !isIPDUser.value;
});

/**
 * Authorization Level 2
 *   Super user ✅ | checker IPD (LVB010011) ✅ | checker แผนกอื่น ❌ | teller/admin ❌
 */
const showApproveL2Menu = computed(() => {
  if (isSuperUser.value) return true;
  return isChecker.value && isIPDUser.value;
});

// ============================================================
// Language
// ============================================================
const currentLanguage = computed(() => {
  const availableCodes = ['en'];
  if (!availableCodes.includes(currentLang.value)) {
    currentLang.value = 'en';
  }
  return {
    code: currentLang.value,
    name: t(`app.language.${currentLang.value}.name`),
    flag: t(`app.language.${currentLang.value}.flag`)
  };
});

const availableLanguages = computed(() => [
  { code: 'en', name: t('app.language.en.name'), flag: t('app.language.en.flag') },
  // { code: 'vn', name: t('app.language.vn.name'), flag: t('app.language.vn.flag') }
]);

// ============================================================
// Display Texts
// ============================================================
const userRoleText = computed(() => {
  const role = userRole.value.toLowerCase();
  const validRoles = ['teller', 'checker', 'admin', 'supervisor'];
  return validRoles.includes(role)
    ? t(`app.roles.${role}`, role.toUpperCase())
    : role.toUpperCase();
});

const branchText = computed(() => {
  const branch = userBranch.value;
  if (!branch) return '';
  return currentLang.value === 'vn' ? branch.replace('BRANCH', 'CHI NHÁNH') : branch;
});

const currentPageTitle = computed(() => {
  const routeTitles = {
    '/': t('app.menu.newTransfer'),
    '/transfer/pending': t('app.menu.pending'),
    '/transfer/authorized': t('app.menu.authorized'),
    '/transfer/rejected': t('app.menu.rejected'),
    '/transfer/deleted': t('app.menu.deleted'),
    '/authorization/level1': t('app.menu.authorization_level1'),
    '/authorized/level1': t('app.menu.authorized_level1'),
    '/authorization/level2': t('app.menu.authorization_level2'),
    '/authorized/level2': t('app.menu.authorized_level2'),
    '/transaction/history': t('app.menu.transactions'),
    '/reports': t('app.menu.reports'),
    '/upload/contact': 'UPLOAD CONTACT',
    '/transfer/upload/pending': t('app.menu.pending'),
    '/transfer/upload/contact-authorized': 'AUTHORIZED',
    '/transfer/upload/rejected': t('app.menu.rejected'),
    '/transfer/upload/deleted': t('app.menu.deleted'),
    '/transfer/report': 'REPORT [ OS42 ]',
    '/transfer/report-upload': 'REPORT [ OS30 ]',
    '/transfer-logs': 'TRANSFER LOGS IT',
    '/transfer/upload/logs': 'UPLOAD LOGS IT'
  };
  return routeTitles[route.path] || t('app.header.title');
});

// ============================================================
// Lifecycle & Watchers
// ============================================================
onMounted(() => {
  authStore.initializeAuth();
  selectedKeys.value = [route.path];

  const savedLang = localStorage.getItem('language');
  const validLanguages = ['en', 'vn'];
  currentLang.value = (savedLang && validLanguages.includes(savedLang)) ? savedLang : 'en';
  if (!savedLang) localStorage.setItem('language', 'en');

  // Debug log
  console.log('=== App mounted ===');
  console.log('DEP_CODE      :', userDepCode.value);
  console.log('Role          :', userRole.value);
  console.log('isSuperUser   :', isSuperUser.value);
  console.log('isIPDUser     :', isIPDUser.value);
  console.log('isChecker     :', isChecker.value);
  console.log('showRBD       :', showRBDSection.value);
  console.log('showIPD       :', showIPDSection.value);
  console.log('showAuthMenu  :', showAuthorizeMenu.value);
  console.log('showL1        :', showApproveL1Menu.value);
  console.log('showL2        :', showApproveL2Menu.value);

  if (authStore.isAuthenticated && route.path === '/login') {
    nextTick(() => router.push('/'));
  }
});

watch(() => route.path, (newPath) => {
  selectedKeys.value = [newPath];
  if (!authStore.isAuthenticated && newPath !== '/login') {
    nextTick(() => router.push('/login'));
  }
});

watch(() => authStore.user, (newUser) => {
  console.log('User changed — DEP_CODE:', newUser?.DEP_CODE);
}, { deep: true });

// ============================================================
// Handlers
// ============================================================
const handleMenuClick    = ({ key }) => router.push(key);

const handleLanguageChange = ({ key }) => {
  const validLanguages = ['en'];
  if (!validLanguages.includes(key)) {
    message.error('Invalid language selection');
    return;
  }
  currentLang.value = key;
  const languageName = availableLanguages.value.find(l => l.code === key)?.name || key;
  message.success(t('app.messages.languageChanged', { language: languageName }));
};

const handleSettings = () =>
  message.info(t('app.messages.comingSoon', { feature: t('app.user.settings') }));

const handleLogout = () => {
  authStore.logout();
  message.success(t('app.messages.logoutSuccess'));
  setTimeout(() => router.push('/login'), 100);
};

const updateAuthState = () => authStore.initializeAuth();

defineExpose({ updateAuthState });
</script>

<style scoped>
/* ========== SIDEBAR SECTION DIVIDER ========== */
.menu-section-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px 6px 16px;
  margin-top: 4px;
}

.menu-section-label {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  line-height: 1;
}

.menu-section-label-collapsed {
  flex-shrink: 0;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
  white-space: nowrap;
  line-height: 1;
  cursor: default;
}

.menu-section-line {
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 1px;
  min-width: 8px;
}

/* ========== LOGIN PAGE ========== */
.login-content {
  background: linear-gradient(135deg, #0A146E 0%, #1a2ba5 100%) !important;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
}

.no-header-content {
  height: 100vh !important;
}

.login-wrapper {
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.no-header-wrapper {
  margin: 0 !important;
  height: 100% !important;
  width: 100% !important;
  max-width: 100% !important;
}

/* ========== LOGO ========== */
.logo-container {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 16px;
  height: 84px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  height: 50px;
  width: 50px;
  object-fit: contain;
  border-radius: 15%;
}

.bank-name {
  color: white;
  font-size: 16px;
  font-weight: bold;
  margin: 0 0 0 12px;
  white-space: nowrap;
  overflow: hidden;
}

/* ========== HEADER ========== */
.main-header {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%) !important;
  padding: 0 24px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  border-bottom: 1px solid #e2e8f0 !important;
  box-shadow: 0 2px 10px rgba(10, 20, 110, 0.08) !important;
  height: 65px !important;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
}

.page-title-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.title-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #0A146E 0%, #1890ff 100%);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.2);
}

.title-icon :deep(svg) {
  font-size: 20px;
  color: white;
}

.title-content {
  display: flex;
  flex-direction: column;
}

.page-title {
  margin: 0 !important;
  font-size: 15px !important;
  font-weight: 700 !important;
  color: #0A146E !important;
  line-height: 1.2;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-subtitle {
  margin: 2px 0 0 0 !important;
  font-size: 12px !important;
  color: #64748b !important;
  font-weight: 500;
  line-height: 1.2;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* ========== LANGUAGE SWITCHER ========== */
.language-switcher { position: relative; }

.language-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0px 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.05);
}

.language-trigger:hover {
  border-color: #0A146E;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.1);
  transform: translateY(-1px);
}

.language-flag { font-size: 18px; }

.language-name {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  min-width: 60px;
}

.dropdown-arrow {
  font-size: 10px;
  color: #64748b;
  transition: transform 0.3s ease;
}

.language-trigger:hover .dropdown-arrow { transform: rotate(180deg); }

:deep(.language-menu) {
  border-radius: 12px !important;
  box-shadow: 0 10px 25px rgba(10, 20, 110, 0.15) !important;
  border: 1px solid #e2e8f0 !important;
  padding: 8px !important;
}

:deep(.language-menu .ant-menu-item) {
  border-radius: 8px !important;
  margin: 2px 0 !important;
  height: 40px !important;
  line-height: 40px !important;
}

:deep(.language-menu .menu-item-active) {
  background: linear-gradient(135deg, #0A146E 0%, #1890ff 100%) !important;
}

:deep(.language-menu .menu-item-active .language-option) { color: white !important; }

.language-option {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  font-weight: 500;
}

.language-option .flag { font-size: 16px; }
.language-option .name { color: inherit; }

/* ========== USER PROFILE SECTION ========== */
.user-profile-section { position: relative; }

.user-profile-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0px 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(10, 20, 110, 0.05);
}

.user-profile-trigger:hover {
  border-color: #0A146E;
  box-shadow: 0 4px 12px rgba(10, 20, 110, 0.1);
  transform: translateY(-1px);
}

.user-avatar-container { position: relative; }

.user-avatar {
  border: 2px solid white;
  box-shadow: 0 2px 8px rgba(10, 20, 110, 0.2);
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 10px;
  height: 10px;
  background: #10b981;
  border: 2px solid white;
  border-radius: 50%;
}

.user-info {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.user-name {
  font-size: 14px;
  font-weight: 700;
  color: #0A146E;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  line-height: 1.2;
}

:deep(.user-menu) {
  border-radius: 12px !important;
  box-shadow: 0 10px 25px rgba(10, 20, 110, 0.15) !important;
  border: 1px solid #e2e8f0 !important;
  padding: 8px !important;
  min-width: 180px !important;
}

:deep(.user-menu .ant-menu-item) {
  border-radius: 8px !important;
  margin: 2px 0 !important;
  height: 40px !important;
  line-height: 40px !important;
  font-size: 14px !important;
  font-weight: 500;
}

:deep(.user-menu .ant-menu-item:hover) {
  background: #f8fafc !important;
  color: #0A146E !important;
}

:deep(.user-menu .logout-item) { color: #ef4444 !important; }
:deep(.user-menu .logout-item:hover) {
  background: #fef2f2 !important;
  color: #dc2626 !important;
}

/* ========== CONTENT AREA ========== */
.main-content-area {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  scroll-behavior: smooth;
}

.content-wrapper {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  margin: 0;
  height: auto;
}

.main-content-area::-webkit-scrollbar { width: 10px; }
.main-content-area::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
.main-content-area::-webkit-scrollbar-thumb { background: #888; border-radius: 10px; }
.main-content-area::-webkit-scrollbar-thumb:hover { background: #555; }

/* ========== PAGE TRANSITION ========== */
.fade-enter-active,
.fade-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.fade-enter-from { opacity: 0; transform: translateY(10px); }
.fade-leave-to  { opacity: 0; transform: translateY(-10px); }

/* ========== FOOTER ========== */
.footer {
  background: linear-gradient(135deg, #002140 0%, #002140 100%);
  color: white;
  font-weight: 600;
  padding: 16px 50px;
  flex-shrink: 0;
}

/* ========== MENU STYLES ========== */
:deep(.ant-menu-dark .ant-menu-item-selected) {
  background-color: #1890ff !important;
  color: #fff !important;
}

:deep(.ant-menu-dark .ant-menu-item:hover) {
  background-color: rgba(24, 144, 255, 0.8) !important;
  color: #fff !important;
}

:deep(.ant-menu-dark .ant-sub-menu-selected > .ant-menu-submenu-title) {
  color: #fff !important;
}

:deep(.ant-menu-dark .ant-sub-menu:hover > .ant-menu-submenu-title) {
  color: #fff !important;
  background-color: rgba(24, 144, 255, 0.8) !important;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 768px) {
  .main-header { padding: 0 16px !important; height: 50px !important; }
  .page-title-container { gap: 12px; }
  .title-icon { width: 40px; height: 40px; }
  .title-icon :deep(svg) { font-size: 18px; }
  .page-title { font-size: 18px !important; }
  .page-subtitle { font-size: 12px !important; }
  .header-right { gap: 12px; }
  .language-trigger { padding: 8px 12px; }
  .language-name { display: none; }
  .user-profile-trigger { padding: 6px 12px; }
  .user-info { display: none; }
  .content-wrapper { padding: 16px; }
}

@media (max-width: 480px) {
  .page-subtitle { display: none; }
  .language-switcher { display: none; }
}
</style>