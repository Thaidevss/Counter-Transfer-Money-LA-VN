import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import App from './App.vue'
import router from './router'
import * as Icons from '@ant-design/icons-vue' 
import 'ant-design-vue/dist/reset.css'
import './style.css'
import i18n from './i18n'

const app = createApp(App)
const pinia = createPinia()

for (const [key, component] of Object.entries(Icons)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(Antd)
app.use(i18n)

app.mount('#app')