# Air Doudou

Application web d'evenement prive construite avec Next.js et Supabase.
Le projet permet aux invites de partager des souvenirs (texte, photo, video) via une interface mobile-first, avec un espace admin pour moderer les contenus.

## Stack technique

- Next.js 16 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Supabase (DB + stockage + API)
- Framer Motion (animations UI)

## Fonctionnalites

- Ecran d'embarquement avec signature utilisateur
- Feed partage des souvenirs du "vol"
- Publication de contenus texte / photo / video
- Espace "Mes souvenirs" pour l'utilisateur connecte
- Interface admin avec validation, rejet et suppression des posts

## Prerequis

- Node.js 18+ (recommande: Node.js 20)
- npm
- Un projet Supabase avec les tables/buckets necessaires

## Installation locale

```bash
npm install
```

Creer un fichier `.env.local` avec les variables suivantes:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_SECRET=
```

## Scripts utiles

```bash
npm run dev    # demarrer en local
npm run build  # build de production
npm run start  # lancer le build
npm run lint   # verifier le lint
```

## Structure (simplifiee)

- `src/app` : pages et routes API
- `src/components` : composants UI
- `src/lib` : logique metier et acces Supabase
- `src/lib/server` : utilitaires server-side

## Securite

- Ne jamais commit les fichiers `.env*`
- Garder les secrets uniquement en local et en variables d'environnement de l'hebergeur
- La cle service Supabase doit rester strictement cote serveur

## Deploiement

Deployer sur Vercel (ou equivalent) en configurant les memes variables d'environnement que celles utilisees en local.

## Licence

Projet proprietaire - Tous droits reserves (All Rights Reserved).
