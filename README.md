# ReSport — Reprise de sport personnalisée

Application mobile (iOS & Android) pour accompagner une **reprise de sport progressive**,
pensée pour les personnes sédentaires. Le programme d'entraînement est généré
automatiquement à partir de l'**âge**, du **sexe**, du **poids**, de la **taille** et de
l'**objectif** renseignés par l'utilisateur·rice.

Construite avec [Expo](https://expo.dev) / React Native + TypeScript, pour un seul code
source partagé entre iOS et Android.

## Fonctionnalités

- **Onboarding** en 4 étapes (prénom, âge/sexe, poids/taille, objectif) qui génère un
  profil et un programme sur mesure.
- **Calculs personnalisés** : IMC, métabolisme de base (Mifflin-St Jeor), dépense
  calorique quotidienne estimée, et un niveau de reprise (prudent / progressif /
  dynamique) qui calibre l'intensité du programme.
- **Programme de 8 semaines**, 3 séances par semaine, avec progression automatique
  (durée d'effort, nombre de séries, temps de repos) et semaines de consolidation.
- **5 objectifs** disponibles, chacun avec sa propre pondération d'exercices : perte de
  poids, remise en forme générale, endurance, renforcement musculaire, bien-être/souplesse.
- **Séances guidées** avec minuteur intégré : échauffement, bloc principal, retour au
  calme, consignes d'exécution, pause/reprise, navigation entre les étapes.
- **Suivi des progrès** : historique des séances, série de jours consécutifs (streak),
  minutes cumulées, ressenti par séance.
- **Profil modifiable** à tout moment (le programme est régénéré en conséquence) et
  réinitialisation possible.
- Toutes les données sont stockées **localement** sur l'appareil (AsyncStorage) — aucun
  compte ni serveur requis.

## Avertissement santé

Les estimations (IMC, calories, niveau de reprise) sont indicatives et ne remplacent pas
un avis médical. L'application invite les utilisateur·rice·s à consulter un professionnel
de santé avant de reprendre une activité physique, en particulier en cas d'antécédents
médicaux.

## Stack technique

- [Expo SDK 54](https://docs.expo.dev/versions/v54.0.0/) (React Native 0.81, React 19)
- TypeScript
- [React Navigation](https://reactnavigation.org/) (stack + bottom tabs)
- `@react-native-async-storage/async-storage` pour la persistance locale
- Logique métier pure (calculs, génération de programme) découplée de l'UI dans `src/utils`

## Structure du projet

```
App.tsx                    Point d'entrée : providers + navigation
src/
  types/                   Types TypeScript du domaine (profil, programme, séances…)
  data/exercises.ts        Bibliothèque d'exercices au poids du corps
  utils/
    metrics.ts              IMC, métabolisme, niveau de reprise
    programGenerator.ts      Génération du programme personnalisé (8 semaines)
    programHelpers.ts        Sélecteurs (séance suivante, progression, streak…)
    sessionSteps.ts          Découpage d'une séance en étapes (travail/repos)
  storage/appStorage.ts     Persistance locale (AsyncStorage)
  context/AppContext.tsx    État global de l'application
  navigation/               Stack racine + tabs
  screens/                  Onboarding, Accueil, Programme, Lecteur de séance, Progrès, Profil
  components/               Composants réutilisables (Button, Card, ProgressBar…)
  theme/                    Couleurs, espacements, typographie
```

## Lancer le projet

### Prérequis

- Node.js 18+
- L'application [Expo Go](https://expo.dev/go) sur votre téléphone (le plus simple pour
  tester rapidement), ou un simulateur iOS (macOS + Xcode) / émulateur Android (Android
  Studio).

### Installation

```bash
npm install
```

### Démarrage

```bash
npm start
```

Puis :

- Scannez le QR code avec l'app **Expo Go** (Android) ou l'appareil photo (iOS) pour
  tester directement sur votre téléphone.
- `npm run android` pour lancer sur un émulateur/appareil Android connecté.
- `npm run ios` pour lancer sur le simulateur iOS (macOS uniquement).

### Build natif (optionnel)

Pour générer des builds installables (`.apk`/`.aab` ou `.ipa`), utilisez
[EAS Build](https://docs.expo.dev/build/introduction/) :

```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```

## Vérification du code

```bash
npx tsc --noEmit
```
