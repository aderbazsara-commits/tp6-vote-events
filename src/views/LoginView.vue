<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { ALLOWED_EMAIL_DOMAIN } from '../firebase'

const router = useRouter()
const { register, login } = useAuth()

const mode = ref('login') // 'login' | 'register'
const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

const isRegister = computed(() => mode.value === 'register')

function toggleMode() {
  mode.value = isRegister.value ? 'login' : 'register'
  error.value = ''
}

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    if (isRegister.value) await register(email.value, password.value)
    else await login(email.value, password.value)
    router.push({ name: 'events' })
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="card auth-card">
    <h1>{{ isRegister ? 'Créer un compte' : 'Connexion' }}</h1>
    <p class="muted">
      Utilisez votre adresse e-mail universitaire (@{{ ALLOWED_EMAIL_DOMAIN }}).
    </p>

    <form @submit.prevent="submit" novalidate>
      <label for="email">Adresse e-mail</label>
      <input
        id="email"
        v-model="email"
        type="email"
        autocomplete="email"
        :placeholder="`prenom.nom@${ALLOWED_EMAIL_DOMAIN}`"
        required
      />

      <label for="password">Mot de passe</label>
      <input
        id="password"
        v-model="password"
        type="password"
        :autocomplete="isRegister ? 'new-password' : 'current-password'"
        minlength="6"
        required
      />

      <p v-if="error" class="alert" role="alert">{{ error }}</p>

      <button class="btn btn--primary btn--block" type="submit" :disabled="submitting">
        {{ submitting ? 'Veuillez patienter…' : isRegister ? "S'inscrire" : 'Se connecter' }}
      </button>
    </form>

    <p class="switch">
      {{ isRegister ? 'Déjà un compte ?' : 'Pas encore de compte ?' }}
      <button class="link" type="button" @click="toggleMode">
        {{ isRegister ? 'Se connecter' : "S'inscrire" }}
      </button>
    </p>
  </section>
</template>
