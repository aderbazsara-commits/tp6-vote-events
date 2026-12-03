<script setup>
import { computed } from 'vue'

const props = defineProps({
  event: { type: Object, required: true },
  myVote: { type: String, default: undefined }, // 'yes' | 'no' | undefined
  busy: { type: Boolean, default: false }
})
const emit = defineEmits(['vote'])

// Firestore renvoie un Timestamp : on le convertit en Date lisible
const formattedDate = computed(() => {
  const d = props.event.date?.toDate ? props.event.date.toDate() : new Date(props.event.date)
  return d.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
})

const priceLabel = computed(() =>
  props.event.isFree ? 'Gratuit' : `${props.event.price ?? props.event.Price ?? 0} MAD`
)

const hasVoted = computed(() => !!props.myVote)
const yes = computed(() => props.event.yesVotes || 0)
const no = computed(() => props.event.noVotes || 0)
const total = computed(() => yes.value + no.value)
const yesPercent = computed(() => (total.value ? Math.round((yes.value / total.value) * 100) : 0))

function cast(choice) {
  emit('vote', { eventId: props.event.id, choice })
}
</script>

<template>
  <article class="card event">
    <img v-if="event.img" :src="event.img" :alt="event.title" class="event__img" loading="lazy" />

    <div class="event__body">
      <div class="event__meta">
        <span class="badge">{{ formattedDate }}</span>
        <span class="badge" :class="event.isFree ? 'badge--free' : 'badge--paid'">
          {{ priceLabel }}
        </span>
      </div>

      <h2>{{ event.title }}</h2>
      <p class="muted">{{ event.description }}</p>

      <!-- Barre de répartition des votes -->
      <div
        class="bar"
        role="img"
        :aria-label="`${yes} votes Yes, ${no} votes No`"
      >
        <div class="bar__yes" :style="{ width: yesPercent + '%' }"></div>
      </div>
      <p class="counts">
        <span>👍 Yes : <strong>{{ yes }}</strong></span>
        <span>👎 No : <strong>{{ no }}</strong></span>
      </p>

      <div class="actions">
        <button
          class="btn btn--yes"
          :class="{ 'is-selected': myVote === 'yes' }"
          :disabled="hasVoted || busy"
          @click="cast('yes')"
        >
          Yes
        </button>
        <button
          class="btn btn--no"
          :class="{ 'is-selected': myVote === 'no' }"
          :disabled="hasVoted || busy"
          @click="cast('no')"
        >
          No
        </button>
      </div>
      <p v-if="hasVoted" class="muted small">
        Vous avez voté « {{ myVote === 'yes' ? 'Yes' : 'No' }} ». Merci !
      </p>
    </div>
  </article>
</template>
