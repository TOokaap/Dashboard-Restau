This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Dashboard Restau

Dashboard d'administration pour restaurants : gestion des réservations, carte, galerie, actualités, évènements, horaires d'ouvertures/fermetures, analytics du site, etc...

<img width="1728" height="969" alt="Capture d’écran 2026-04-28 à 12 18 49" src="https://github.com/user-attachments/assets/e4bae466-c943-47ef-bb29-e66f947ea63a" />

## Stack technique
- Next.js 16
- MongoDB + Mongoose (données)
- Supabase Storage (stockage photos)
- NextAuth (authentification)
- Resend + React Email
- Shadcn + Tailwind CSS (UI)
- Google Analytics (analytics)

## Variables d'environnements
- MONGO_URI
- AUTH_SECRET / AUTH_URL
- NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY
- GA_PROPERTY_ID / GA_PRIVATE_KEY / GA_CLIENT_EMAIL
- RESEND_API_KEY / ADMIN_EMAIL
- REVALIDATE_SECRET

## Installation et démarrage
- pnpm install
- pnpm run dev

## Architecture des routes du dashboard
- / -> Analytics du site public
- /mon-site -> Preview en direct du site public, possibilité de modifier le contenu du site, gestion des versions
- /menu -> Gestion de carte, plats, allergènes, labels, prix, élément en suggestion sur la page d'accueil
- /reservations -> Gestion des réservations, sous forme de calendrier et/ou plan de salle
- /news -> Gestion des articles publiés sur le site public
- /events -> Gestion des évènements publiés sur le site public
- /gallery -> Gestion de la gallerie photo du site public
- /indisponibility -> Possibilité de fermer le restaurant (ou une salle) pour une un créneau, une journée ou une période donnée

- /settings -> Gestion des informations générales de l'établissement (nom, adresse, téléphone, description, réseaux sociaux)
- /settings/horaire -> Gestion des horaires généraux de l'établissement (plages d'ouvertures, plages réservables)
- /settings/reservation -> Paramétrage des réservations de l'établissement (intervalle entre les créneaux, couverts max par créneaux, etc...), notifications par email à l'admin
- /settings/plan-de-salle -> Paramétrage du plan de salle, création des différents espaces, durée d'occupation d'une table

## Sécurité des clés API
Les clés sont stockées hashées (SHA-256) en base de données. Seul le hash est persisté, la valeur brute n'existe pas sur le serveur.

  



