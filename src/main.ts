import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './app/styles/index.css'
import App from './app/App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
