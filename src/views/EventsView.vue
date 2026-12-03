<script setup>
import { ref } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useEvents } from '../composables/useEvents'
import EventCard from '../components/EventCard.vue'

const { user } = useAuth()
const { events, myVotes, loading, error, vote } = useEvents(user)

const voteError = ref('')
const pendingId = ref(null) // événement en cours de vote (désactive les boutons)

async function handleVote({ eventId, choice }) {
  voteError.value = ''
  pendingId.value = eventId
  try {
    await vote(eventId, choice)
  } catch (e) {
    voteError.value = e.message
  } finally {
    pendingId.value = null
  }
}
</script>

<template>
  <section>
    <h1>Événements proposés</h1>
    <p class="muted">Votez « Yes » ou « No » — un seul vote par événement.</p>

    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <p v-if="voteError" class="alert" role="alert">{{ voteError }}</p>

    <p v-if="loading" class="muted">Chargement…</p>
    <p v-else-if="!events.length" class="muted">Aucun événement pour le moment.</p>

    <div class="grid">
      <EventCard
        v-for="event in events"
        :key="event.id"
        :event="event"
        :my-vote="myVotes[event.id]"
        :busy="pendingId === event.id"
        @vote="handleVote"
      />
    </div>
  </section>
</template>
