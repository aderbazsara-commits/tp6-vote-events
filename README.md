# TP-6 — Vote « Yes / No » sur les événements (Vue.js + Firebase)

Application web permettant aux étudiants de s'inscrire / se connecter avec leur e-mail universitaire et de voter **Yes** ou **No** pour des événements, une seule fois par événement. Les compteurs sont mis à jour en temps réel dans Firestore.

## Stack
- **Vue 3** (Composition API, `<script setup>`) + **Vue Router** + **Vite**
- **Firebase Authentication** (e-mail / mot de passe)
- **Cloud Firestore** (temps réel avec `onSnapshot`)
- **Firebase Hosting** (déploiement)

## Structure
```
src/
  firebase.js              # initialisation Firebase (Auth + Firestore)
  main.js                  # point d'entrée (attend l'état d'auth)
  App.vue                  # barre supérieure + <router-view>
  router/index.js          # routes + garde de navigation
  composables/
    useAuth.js             # inscription / connexion / déconnexion
    useEvents.js           # écoute des événements + votes + fonction vote()
  views/
    LoginView.vue          # formulaire connexion / inscription
    EventsView.vue         # liste des événements
  components/
    EventCard.vue          # carte d'un événement + boutons Yes/No
firestore.rules            # règles de sécurité
firebase.json              # config Hosting + Firestore
```

## Modèle de données (Firestore)

**Collection `events`**
```json
{
  "img": "urlImage",
  "title": "Concert de fin d'année",
  "description": "Un concert pour célébrer la fin de l'année universitaire.",
  "date": "<Timestamp>",
  "isFree": false,
  "price": 100,
  "yesVotes": 0,
  "noVotes": 0,
  "createdAt": "<Timestamp>",
  "updatedAt": "<Timestamp>"
}
```

**Collection `votes`** — l'id du document est `"<eventId>_<userId>"`
```json
{ "eventId": "event123", "userId": "user456", "vote": "yes", "createdAt": "<Timestamp>" }
```
L'id déterministe + la transaction + les règles Firestore garantissent **un seul vote par utilisateur et par événement**.

## Mise en route

1. **Créer le projet Firebase** sur https://console.firebase.google.com
   - *Authentication* → Méthode de connexion → activer **E-mail/Mot de passe**
   - *Firestore Database* → créer la base (mode production)
   - *Paramètres du projet* → ajouter une application Web → copier la config
2. **Configurer l'environnement**
   ```bash
   cp .env.example .env     # puis remplir les valeurs Firebase
   ```
   `VITE_ALLOWED_EMAIL_DOMAIN` définit le domaine universitaire accepté (par défaut `um6p.ma`).
3. **Installer et lancer**
   ```bash
   npm install
   npm run dev
   ```
4. **Ajouter des événements** : dans la console Firestore, créer la collection `events` et y ajouter des documents selon le modèle ci-dessus (le champ `date` doit être de type *timestamp*, `yesVotes` et `noVotes` de type *number* initialisés à `0`).

## Déploiement sur Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init        # choisir un projet existant ; garder firebase.json et firestore.rules existants
npm run build
firebase deploy      # déploie Hosting + règles Firestore
```
L'application est alors disponible sur `https://<votre-projet>.web.app`.

## Sécurité
- Les règles (`firestore.rules`) n'autorisent la lecture qu'aux utilisateurs connectés, interdisent la création/suppression d'événements côté client, et n'acceptent sur un événement que l'incrément de **+1** d'un seul compteur.
- Un document de vote ne peut être créé qu'avec l'id `eventId_uid` de l'utilisateur connecté, et jamais modifié ni supprimé.
- La restriction au domaine universitaire est appliquée côté client à l'inscription. Pour une garantie côté serveur, ajoutez une Cloud Function de blocage (`beforeUserCreated`) ou une vérification de `request.auth.token.email` dans les règles.
