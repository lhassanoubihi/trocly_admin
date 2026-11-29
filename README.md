# Trocly Admin Web (`trocly_admin`)

Panneau d'administration web officiel de **Trocly Maroc** (`PI_4A_12 · ENSAM Meknès`) — construit avec React 19, Vite 6, TypeScript, Tailwind CSS v4, Recharts et Lucide Icons.

## Fonctionnalités
- **Validation avant publication (*Validation Pubs*)** : examen des photos, titres FR/AR, descriptions, approbation en 1 clic, refus avec motif notifié au membre, ou suppression définitive.
- **Gestion complète des utilisateurs (CRUD)** : création, modification, promotion Admin, suspension / réactivation, suppression, export CSV.
- **Gestion des annonces & traduction arabe automatique** : filtres par statut/catégorie, inspecteur complet, bouton *Traduire tout en Arabe*, export CSV.
- **Modération des signalements**, **Suivi des RDV QR**, **Vue d'ensemble KPIs + graphiques Recharts**, et **Diagnostic système**.
- **Mode Sombre / Clair** + **Bilingue Français / العربية (RTL)**.

## Lancer en local
```bash
npm install
npm run dev
```
Ouvrir `http://localhost:5173`.
- **API Cloud par défaut** : `https://troclyapi-production.up.railway.app`
- **Identifiants par défaut** : `admin@trocly.ma` / `TroclyAdmin2026!` (configurables via `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
