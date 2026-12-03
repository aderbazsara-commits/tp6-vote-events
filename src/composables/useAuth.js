// Composable d'authentification : état partagé + inscription / connexion / déconnexion.
import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { auth, ALLOWED_EMAIL_DOMAIN } from '../firebase'

// État réactif partagé par toute l'application
const user = ref(null)

/**
 * Écoute les changements d'authentification Firebase.
 * Retourne une promesse résolue dès que l'état initial est connu.
 */
export function initAuth() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (firebaseUser) => {
      user.value = firebaseUser
      resolve()
    })
  })
}

/** Vérifie que l'adresse appartient au domaine universitaire autorisé. */
export function isUniversityEmail(email) {
  return email.trim().toLowerCase().endsWith('@' + ALLOWED_EMAIL_DOMAIN)
}

/** Traduit les codes d'erreur Firebase en messages lisibles. */
function friendlyError(error) {
  const messages = {
    'auth/email-already-in-use': 'Cette adresse e-mail est déjà utilisée.',
    'auth/invalid-email': 'Adresse e-mail invalide.',
    'auth/weak-password': 'Mot de passe trop faible (6 caractères minimum).',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'E-mail ou mot de passe incorrect.',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
    'auth/network-request-failed': 'Problème de connexion réseau.'
  }
  return messages[error.code] || error.message
}

export function useAuth() {
  /** Inscription : réservée aux e-mails universitaires. */
  async function register(email, password) {
    if (!isUniversityEmail(email)) {
      throw new Error(`Utilisez votre adresse e-mail universitaire (@${ALLOWED_EMAIL_DOMAIN}).`)
    }
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      throw new Error(friendlyError(e))
    }
  }

  /** Connexion avec e-mail et mot de passe. */
  async function login(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      throw new Error(friendlyError(e))
    }
  }

  function logout() {
    return signOut(auth)
  }

  return { user, register, login, logout }
}
