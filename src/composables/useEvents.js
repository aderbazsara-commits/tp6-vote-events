// Composable : liste des événements en temps réel + votes de l'utilisateur + fonction de vote.
import { ref, onUnmounted } from 'vue'
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  runTransaction,
  serverTimestamp,
  where
} from 'firebase/firestore'
import { db } from '../firebase'

export function useEvents(userRef) {
  const events = ref([])
  const myVotes = ref({}) // { [eventId]: 'yes' | 'no' }
  const loading = ref(true)
  const error = ref('')

  // 1) Écoute en temps réel de la collection "events" (triée par date)
  const unsubscribeEvents = onSnapshot(
    query(collection(db, 'events'), orderBy('date', 'asc')),
    (snapshot) => {
      events.value = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      loading.value = false
    },
    (e) => {
      error.value = 'Impossible de charger les événements : ' + e.message
      loading.value = false
    }
  )

  // 2) Écoute des votes de l'utilisateur courant pour savoir où il a déjà voté
  const unsubscribeVotes = onSnapshot(
    query(collection(db, 'votes'), where('userId', '==', userRef.value.uid)),
    (snapshot) => {
      const map = {}
      snapshot.docs.forEach((d) => {
        const data = d.data()
        map[data.eventId] = data.vote
      })
      myVotes.value = map
    },
    (e) => {
      error.value = 'Impossible de charger vos votes : ' + e.message
    }
  )

  // Nettoyage des écouteurs quand le composant est détruit
  onUnmounted(() => {
    unsubscribeEvents()
    unsubscribeVotes()
  })

  /**
   * Enregistre un vote "yes" ou "no".
   * Transaction atomique : on crée le document de vote (id = eventId_userId)
   * ET on incrémente le compteur. Si le vote existe déjà, on refuse.
   */
  async function vote(eventId, choice) {
    const uid = userRef.value.uid
    const eventRef = doc(db, 'events', eventId)
    const voteRef = doc(db, 'votes', `${eventId}_${uid}`)

    await runTransaction(db, async (tx) => {
      const existingVote = await tx.get(voteRef)
      if (existingVote.exists()) {
        throw new Error('Vous avez déjà voté pour cet événement.')
      }
      const eventSnap = await tx.get(eventRef)
      if (!eventSnap.exists()) {
        throw new Error("Cet événement n'existe plus.")
      }

      const field = choice === 'yes' ? 'yesVotes' : 'noVotes'
      tx.set(voteRef, {
        eventId,
        userId: uid,
        vote: choice,
        createdAt: serverTimestamp()
      })
      tx.update(eventRef, {
        [field]: (eventSnap.data()[field] || 0) + 1,
        updatedAt: serverTimestamp()
      })
    })
  }

  return { events, myVotes, loading, error, vote }
}
