# CLAUDE.md — USMonteil Starter

Ce fichier définit les standards de développement pour tous les projets USMonteil.
Il est hérité depuis [starterUSMonteil](https://github.com/xmouchotVD/starterUSMonteil).

---

## Stack technique

| Couche | Techno |
|---|---|
| Frontend | React 19 (SPA sans router) + Vite |
| Backend | Express 4 + Prisma 6 |
| Base de données | PostgreSQL (Supabase) |
| Auth | JWT stocké dans `localStorage['hg_token']` |
| Icônes | Lucide React **exclusivement** |
| Graphiques | Recharts |
| Process manager | PM2 |
| CI/CD | GitHub Actions (jamais rsync/SSH direct) |

---

## Architecture frontend

**SPA sans router** — navigation et état gérés manuellement dans `App.jsx` via un `switch` sur `activeRole`.

### Data layer
Toutes les données passent par **`app/src/api/client.js`** qui expose `apiDb` (`getAll / getById / create / update / delete`).

Flux : composant → `apiDb.<method>(table, ...)` → `request(method, path, body)` → backend REST → Prisma → PostgreSQL

- Backend renvoie du **camelCase**
- Composants attendent du **snake_case**
- `client.js` contient les fonctions `normalize*` / `denormalize*`

### Auth & RBAC
- JWT dans `localStorage['hg_token']`
- Utilisateur courant dans `localStorage['hg_user']` : `{id, name, email, roles[], activeRole}`
- Un utilisateur peut avoir plusieurs rôles ; `switchRole()` met à jour `activeRole`

---

## UI/UX — Conventions non négociables

### Modales
Toute création ou modification d'entité → **modale centrée sur le viewport**, jamais formulaire inline.

```jsx
// Obligatoire
import ReactDOM from 'react-dom'
// Utiliser le composant Modal de app/src/components/Modal.jsx
```

Règles :
- `ReactDOM.createPortal(..., document.body)` — centrage viewport garanti
- Backdrop semi-transparent + `backdropFilter: blur(4px)` + `position: fixed; inset: 0`
- Fermeture : clic en dehors, bouton ✕, touche Échap, bouton "Annuler"
- Bouton d'ouverture ("Créer …") dans un header sticky en haut de la vue

### Icônes d'action dans les listes

| Action | Icône Lucide | Couleur |
|---|---|---|
| Modifier | `Pencil` | par défaut |
| Supprimer | `Trash2` | `var(--danger)` |
| Désactiver | `CirclePower` | `var(--danger)` |
| Réactiver | `CirclePower` | `var(--success)` |
| Réinitialiser mot de passe | `KeyRound` | `var(--warning)` |

Toujours ajouter un `title` pour l'accessibilité. **Jamais de texte brut** pour les actions répétées.

### Filtres et sélections
Remplacer les `<input type="checkbox">` et `<input type="radio">` par des **tags pill cliquables** (classe `.pill` / `.pill.active`).

---

## Système de thème CSS

Fichier : `app/src/index.css`

- Trois modes : `auto` (OS), `light`, `dark`
- Classe sur `<html>` : `.light` ou `.dark` (rien = auto OS)
- Stockage : `localStorage['hg_theme']`
- Défaut : dark (`--bg: #0f172a`)
- Breakpoint responsive : 768px (nav mobile bas → sidebar desktop)

Variables CSS à utiliser **exclusivement** (ne jamais hardcoder des couleurs) :
`--primary`, `--primary-hover`, `--bg`, `--card-bg`, `--text`, `--text-muted`, `--accent`, `--success`, `--warning`, `--danger`, `--glass`, `--glass-border`, `--nav-bg`

---

## Déploiements

**Toujours via GitHub Actions** — jamais rsync ou SSH direct.

| Workflow | Déclencheur | Usage |
|---|---|---|
| `deployFrontendToStaging.yml` | push `staging` / `workflow_dispatch` | Front staging |
| `deployBackendToStaging.yml` | push `staging` / `workflow_dispatch` | Back staging |
| `deployFrontendToVPS.yml` | push `main` / `workflow_dispatch` | Front prod |
| `deployBackendToVPS.yml` | `workflow_dispatch` uniquement | Back prod |
| `deployRelease.yml` | tag `v-*` | Front + back prod en une passe |

Déclenchement manuel :
```bash
GH_TOKEN=... gh workflow run deployFrontendToStaging.yml --ref staging
```

### Règle staging/prod
- Toute modification de base de données → **staging uniquement** par défaut
- Déploiement en prod → uniquement à la demande explicite

### Secrets GitHub requis
```
SSH_HOST, SSH_USER, SSH_PRIVATE_KEY
DATABASE_URL, DIRECT_URL
DATABASE_URL_STAGING, DIRECT_URL_STAGING
JWT_SECRET
STAGING_API_URL, STAGING_APP_PATH, STAGING_PORT, STAGING_CORS_ORIGIN
PROD_APP_PATH, PROD_PORT, PROD_CORS_ORIGIN
PM2_APP_NAME, PM2_APP_NAME_STAGING
```

---

## Workflow Git

"Pousse mes modifications en staging" signifie :
1. Commit les modifications sur la branche en cours
2. Créer un PR vers `staging`
3. Valider (merge) le PR automatiquement

---

## Règles structurelles

- Toute modification structurelle de la BDD → vérifier si le module d'import CSV est encore compatible
- Toute modification structurelle de la BDD → vérifier si les seeds de démo doivent être mis à jour
- Toute modification fonctionnelle frontend → mettre à jour le portail de documentation
- Toute création/modification d'entité → modale, jamais formulaire inline

---

## Logos club

Les logos USMonteil sont dans `app/src/assets/` :
- `LogoClubHorizontal.png` — logo horizontal (header, docs)
- `LogoTeteClub.png` — tête de logo (favicon, icône app)

---

## Serveur de déploiement

- Host : `207.180.241.167` — user : `deploy`
- Clé SSH : `cicd_ed25519` dans `~/.ssh/`
- Staging : `/opt/app/<projet>-staging/`
- Prod : `/opt/app/<projet>/`
