import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initAuth } from './composables/useAuth'
import './style.css'

// On attend que Firebase ait restauré la session avant de monter l'app,
// pour que les gardes de navigation connaissent l'état de connexion.
initAuth().then(() => {
  createApp(App).use(router).mount('#app')
})
