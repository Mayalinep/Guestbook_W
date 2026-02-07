# Product Brief - Livre d'Or Virtuel Mariage

> **Version** : 1.0
> **Date** : 4 février 2025
> **Mariage** : 15 mai 2025
> **Deadline dev** : ~10 mai 2025 (buffer 5 jours)

---

## 🎯 Vision

Créer un livre d'or virtuel moderne et élégant permettant aux invités de laisser des messages vidéo, audio et photo pour les mariés. Une expérience simple, touchante et mémorable.

---

## 👥 Utilisateurs

| Type | Nombre | Description |
|------|--------|-------------|
| **Mariés** | 2 | Accès admin, visualisent tous les messages |
| **Invités présents** | ~48 | Participent le jour J via QR code |
| **Invités absents** | Variable | Participent à distance, même période |

---

## 🌴 Identité

- **Thème** : Tropical
- **Nom de l'app** : Air doudou's event
- **URL suggérée** : airdoudousevent.com ou air-doudous-event.com
- **Ton** : Élégant, joyeux, spontané

---

## ✨ Features MVP

### Pour les invités

| Feature | Priorité | Description |
|---------|----------|-------------|
| Accès via QR code / lien | P0 | Zéro friction, pas de compte à créer |
| Upload vidéo | P0 | Messages filmés |
| Upload audio | P0 | Messages vocaux |
| Upload photo | P0 | Photos avec légende optionnelle |
| Multi-messages | P0 | Pas de limite par personne |
| Signature obligatoire | P0 | Prénom/nom requis |
| Voir les autres messages | P1 | Galerie partagée entre invités |

### Pour les mariés

| Feature | Priorité | Description |
|---------|----------|-------------|
| Dashboard admin | P0 | Vue de tous les messages |
| Section "Présents" | P0 | Messages des invités du jour J |
| Section "Pensent à vous de loin" | P0 | Messages des absents |
| Téléchargement médias | P0 | Export de tous les fichiers |
| Galerie privée post-mariage | P1 | Interface de consultation élégante |

### Système

| Feature | Priorité | Description |
|---------|----------|-------------|
| Période d'ouverture | P0 | Jour J → 48h après le mariage |
| Compression auto vidéos | P0 | Optimisation avant upload (limite 2-3 min) |
| Compression auto photos | P0 | Réduction poids images |
| Preview avant envoi | P0 | L'invité revoit son média avant validation |
| Mode connexion faible | P1 | Détection + adaptation (photo si vidéo impossible) |
| Upload en arrière-plan | P1 | Service Worker pour mise en queue si offline |
| Relances | P1 | Notification pour non-participants (SMS/email) |
| Modération auto | P2 | Filtre qualité basique (flou, etc.) |

---

## 🚫 Hors scope MVP

| Feature | Raison | Futur ? |
|---------|--------|---------|
| Interview questions pré-mariage | Mariée veut spontanéité | V2 SaaS |
| Live feed / projection | Pas d'écran + veut garder privé | V2 SaaS |
| Bingo photo | Temps limité | V2 SaaS |
| Wedding Wrapped | Nice to have | Post-mariage si temps |
| Mini-docu auto-généré | Complexe | V2 SaaS |
| Capsules temporelles | Complexe | V2 SaaS |
| Réponses mariés → invités | Trop lourd socialement | Non |

---

## 🛠️ Stack Technique

| Composant | Choix | Justification |
|-----------|-------|---------------|
| **Type** | PWA | Un lien, marche partout, pas d'app store |
| **Frontend** | React + Vite + Tailwind CSS | Rapide, moderne, résultat pro |
| **Backend** | Supabase | Auth, DB, Storage intégré |
| **Hosting** | Vercel | Gratuit, déploiement simple, HTTPS auto |
| **Storage vidéo** | Supabase Storage | Inclus, simple |
| **Compression vidéo** | ffmpeg.wasm | Compression côté client avant upload |
| **Compression images** | browser-image-compression | Optimisation automatique des photos |

---

## 🎨 Livrables Design

| Livrable | Format | Description |
|----------|--------|-------------|
| App (PWA) | Web responsive | Interface invités + mariés |
| Affiche QR code | A3 | Design tropical, à imprimer |

---

## 📅 Timeline suggérée

| Phase | Dates | Livrables |
|-------|-------|-----------|
| **Setup & Design** | 5-16 fév | Wireframes, design system tropical, setup projet |
| **Core dev** | 17 fév - 23 mars | Upload médias, auth, galerie |
| **Features** | 24 mars - 13 avril | Sections présents/absents, admin mariés |
| **Polish & Test** | 14-30 avril | UI polish, tests avec vrais users |
| **Buffer** | 1-10 mai | Fixes, ajustements |
| **Mariage** | 15 mai | 🎉 |

---

## 📊 Métriques de succès

| Métrique | Objectif |
|----------|----------|
| Taux de participation | > 70% des invités |
| Messages collectés | > 50 |
| Satisfaction mariés | "Ils adorent" |
| Portfolio impact | Projet montrable, code propre |

---

## 💡 Ideas Parking (V2 / SaaS)

Features générées pendant le brainstorming, gardées pour plus tard :

- Wedding Wrapped (stats personnalisées)
- Bingo photo avec achievements
- Mini-documentaire auto-généré
- Capsules temporelles (déblocage différé)
- Mode coordinateur/témoin
- RAG pour regroupement intelligent des photos
- Montage multi-angle (même moment, plusieurs photographes)
- Gamification et votes
- Interview guidées pré-mariage

---

## 🔗 Ressources

- **Repo** : `/Users/maya/dev/event_app`
- **Design inspiration** : Tropical, élégant, moderne
- **Supabase docs** : https://supabase.com/docs

---

*Document généré suite à session de brainstorming B-MAD*
