<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth'

const router = useRouter()
const { user, logout } = useAuth()

// Redirige automatiquement vers /login à la déconnexion
watch(user, (u) => {
  if (!u) router.push({ name: 'login' })
})

async function handleLogout() {
  await logout()
}
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner">
      <span class="brand">🎟️ Vote Événements</span>
      <div v-if="user" class="topbar__user">
        <span class="topbar__email">{{ user.email }}</span>
        <button class="btn btn--ghost" @click="handleLogout">Déconnexion</button>
      </div>
    </div>
  </header>

  <main class="container">
    <router-view />
  </main>
</template>
