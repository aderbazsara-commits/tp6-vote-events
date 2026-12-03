// Script facultatif : insère quelques événements d'exemple dans Firestore.
// Usage : (après avoir rempli .env) -> npm run seed
// ⚠️ Les règles Firestore interdisent la création côté client : pour seeder,
// soit vous ajoutez les documents à la main dans la console Firebase,
// soit vous utilisez temporairement des règles permissives en phase de test.
import { readFileSync } from 'node:fs'
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'

// Lecture minimale du fichier .env
const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => l.split('=').map((s) => s.trim()))
)

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID
})
const db = getFirestore(app)

const events = [
  {
    img: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
    title: "Concert de fin d'année",
    description: "Un concert pour célébrer la fin de l'année universitaire.",
    date: Timestamp.fromDate(new Date('2027-07-01T18:00:00Z')),
    isFree: false,
    price: 100,
    yesVotes: 0,
    noVotes: 0,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    title: 'Hackathon IA',
    description: 'Un week-end de développement autour de l’intelligence artificielle.',
    date: Timestamp.fromDate(new Date('2027-03-15T09:00:00Z')),
    isFree: true,
    price: 0,
    yesVotes: 0,
    noVotes: 0,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  }
]

for (const e of events) {
  const ref = await addDoc(collection(db, 'events'), e)
  console.log('Événement créé :', ref.id, '-', e.title)
}
process.exit(0)
