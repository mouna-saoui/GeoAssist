# GeoAssist

**GeoAssist** is a full-stack web application for managing geolocated technical maintenance interventions. It connects clients who need equipment repairs at their physical sites with nearby available field technicians, centralizing breakdown reporting, proximity search, mission lifecycle tracking, and sector-based performance statistics.

## Table of Contents

1. [Project Title and Description](#1-project-title-and-description)
2. [Main Features](#2-main-features)
3. [User Roles and Workflow](#3-user-roles-and-workflow)
4. [Technologies Used](#4-technologies-used)
5. [Project Architecture](#5-project-architecture)
6. [Database Design](#6-database-design)
7. [Authentication and Authorization](#7-authentication-and-authorization)
8. [API Documentation](#8-api-documentation)
9. [Installation and Configuration](#9-installation-and-configuration)
10. [Environment Variables](#10-environment-variables)
11. [Running the Application](#11-running-the-application)
12. [Geolocation and Nearby Interventions](#12-geolocation-and-nearby-interventions)
13. [Business Rules](#13-business-rules)
14. [Error Handling and Validation](#14-error-handling-and-validation)
15. [Testing](#15-testing)
16. [Current Project Status](#16-current-project-status)
17. [Future Improvements](#17-future-improvements)

---

## 1. Project Title and Description

### Overview
Maintenance teams often coordinate breakdowns over the phone and track interventions in spreadsheets, making it difficult to know which technician is closest to a site or how long repairs take per sector. **GeoAssist** solves this by centralizing:

- **Client site management** with geographic coordinates (GeoJSON `Point`).
- **Breakdown reporting** linked to active sectors and geolocated sites.
- **Proximity-based mission discovery** for technicians within a configurable radius (`0.1` to `50` km).
- **Step-by-step intervention tracking** with a chronological journal (status history and notes).
- **Sector statistics** calculating total interventions, completed interventions, and average resolution time in minutes.

### How It Works
1. A **Client** logs in, registers their technical sites on an interactive map, and reports a breakdown on a site in an active sector. The intervention starts with the status `a_prendre_en_charge`.
2. A **Technician** logs in, marks themselves as available, and saves their current GPS or map-selected position.
3. The technician searches for open interventions within a chosen radius, accepts one (`affectee`), starts it on site (`en_cours`), and closes it when finished (`terminee`).
4. Both the client author and the assigned technician can add notes to the intervention journal while it is open.

---

## 2. Main Features

### Client
- **Authentication**: Log in with email/password, persistent session (`localStorage` / `sessionStorage`), and log out.
- **Dashboard & Statistics**: Filter statistics by date range (`dateDebut`, `dateFin`) and sector; view KPI cards (total, completed, average resolution time, open interventions), sector breakdown bars, status donut chart, and recent interventions.
- **Site Management**: View owned sites on a list and map, create new sites in active sectors by picking coordinates on a Leaflet map, and edit existing sites (with automatic locking of sector and location after the first intervention).
- **Breakdown Reporting**: Report a breakdown on any owned site belonging to an active sector, with live site map preview and confirmation modal.
- **Intervention Tracking**: List and filter interventions by status and sector (including inactive sectors for historical records).
- **Intervention Journal**: View full details, assigned technician, chronological status history, and notes; add notes (1–1000 characters) while the intervention is open.

### Technician
- **Authentication**: Log in, persistent session, and log out.
- **Availability Management**: Toggle availability status (`Disponible` / `Indisponible`) from the dashboard.
- **Geolocation Management**: Update current position using browser GPS (`navigator.geolocation`) or manual selection on a Leaflet map.
- **Nearby Intervention Search**: Search for up to 5 open interventions within a `0.1`–`50` km radius, with synchronized map markers, radius circle, and blocked/empty state handling. *(Note: Backend proximity query currently has an unfixed bug in `Backend/src/repositories/interventionRepository.js`; see [Current Project Status](#16-current-project-status).)*
- **Mission Acceptance & Lifecycle**: Accept a nearby intervention (`affectee`), start it (`en_cours`), and complete it (`terminee`).
- **Intervention Journal**: View mission details, site/technician map, status progress bar, chronological history, and add notes while open.

---

## 3. User Roles and Workflow

### Roles
| Role | Responsibilities |
|---|---|
| **Client** (`client`) | Manage own sites, report breakdowns in active sectors, track own interventions, add notes, and view sector statistics. |
| **Technician** (`technicien`) | Toggle availability, update GPS/map position, search nearby open interventions, accept one mission at a time, advance mission status, and add notes. |

*Note: Public registration, role switching, site deletion, and intervention cancellation/transfer are outside the scope of this project.*

### Intervention Lifecycle

```mermaid
flowchart LR
    A["Client reports breakdown<br/>(a_prendre_en_charge)"] --> B["Eligible Technician accepts<br/>(affectee)"]
    B --> C["Assigned Technician starts<br/>(en_cours)"]
    C --> D["Assigned Technician completes<br/>(terminee)"]
```

---

## 4. Technologies Used

### Frontend
- **React** (`^19.3.1`) — UI library using functional components and basic hooks (`useState`, `useEffect`, `useContext`).
- **JavaScript (JSX)** — Application logic without TypeScript.
- **Vite** (`^8.4.0`) — Build tool and development server with `/api` proxy.
- **React Router DOM** (`^7.18.7`) — Client-side routing and role-based route protection.
- **React Context API** — Global authentication/session state (`AuthContext`).
- **Fetch API** — Native browser HTTP requests wrapped in `frontend/src/services/api.js`.
- **Leaflet** (`^1.9.4`) & **React Leaflet** (`^5.0.0`) — Interactive OpenStreetMap maps, markers, popups, and search radius circles.
- **Tailwind CSS (CDN)** + **Google Fonts** (`Inter`, `Red Hat Mono`, `Material Symbols Outlined`) — Styling and iconography configured in `frontend/index.html`.

### Backend
- **Node.js** — JavaScript runtime.
- **Express** (`^5.3.0`) — REST API framework.
- **MongoDB** & **Mongoose** (`^9.13.2`) — NoSQL database, schemas, validation, and `2dsphere` geospatial indexes.
- **JSON Web Token (`jsonwebtoken` `^9.0.3`)** — Stateless JWT authentication.
- **bcryptjs** (`^3.0.3`) — Password hashing and verification.
- **dotenv** (`^18.0.10`) — Environment variable loading.
- **swagger-ui-express** — Interactive OpenAPI 3.0 documentation served at `/api-docs`.

### Development Tools
- **npm** — Package management and scripts.
- **ESLint** (`^10.15.0`) — Frontend linting (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`).
- **Node.js Test Runner (`node:test`)** — Backend unit tests in `Backend/src/tests/`.
- **Git** — Version control.

---

## 5. Project Architecture

### Overview
- **Frontend**: Single-page React application organized by feature (`auth`, `client`, `technician`) and shared components (`common`). API calls are centralized in `src/services/`.
- **Backend**: Layered Express architecture separating **Routes → Controllers → Services → Repositories → Models**, with centralized authentication/authorization and error-handling middlewares.
- **Database**: MongoDB with 4 Mongoose collections (`Users`, `Secteurs`, `Sites`, `Interventions`) and `2dsphere` indexes for geospatial queries.
- **Communication**: In development, Vite proxies all `/api/*` requests from `http://localhost:5173` to the Express backend at `http://localhost:5000`, avoiding CORS configuration issues.

### Directory Structure

```text
GeoAssist/
├── Backend/
│   ├── database/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── interventionController.js
│   │   │   ├── secteurController.js
│   │   │   ├── siteController.js
│   │   │   ├── statistiqueController.js
│   │   │   └── technicienController.js
│   │   ├── middlewares/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Intervention.js
│   │   │   ├── Secteur.js
│   │   │   ├── Site.js
│   │   │   └── User.js
│   │   ├── repositories/
│   │   │   ├── interventionRepository.js
│   │   │   ├── secteurRepository.js
│   │   │   ├── siteRepository.js
│   │   │   ├── statistiqueRepository.js
│   │   │   ├── technicienRepository.js
│   │   │   └── userRepository.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── interventionRoutes.js
│   │   │   ├── secteurRoutes.js
│   │   │   ├── siteRoutes.js
│   │   │   ├── statistiqueRoutes.js
│   │   │   └── technicienRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── interventionService.js
│   │   │   ├── secteurService.js
│   │   │   ├── siteService.js
│   │   │   ├── statistiqueService.js
│   │   │   └── technicienService.js
│   │   └── tests/
│   │       └── interventionService.test.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── client/
│       │   ├── common/
│       │   └── technician/
│       ├── context/
│       │   ├── authContext.js
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── auth/
│       │   ├── client/
│       │   └── technician/
│       ├── services/
│       │   ├── api.js
│       │   ├── authService.js
│       │   ├── interventionService.js
│       │   ├── siteService.js
│       │   ├── statisticsService.js
│       │   └── technicianService.js
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── info/
│   ├── Class.plantuml
│   ├── ContextProject.txt
│   ├── FrontDesigne/
│   ├── implementation_plan.md
│   ├── issues.md
│   └── task.md
└── README.md
```

### Folder Responsibilities
- `frontend/src/components/` — Reusable UI elements (`Layout`, `MapView`, `StatusBadge`, `ConfirmModal`, `InterventionJournal`, `SiteFormModal`, `PositionModal`, `ProtectedRoute`).
- `frontend/src/pages/` — Page components mapped to routes for `auth`, `client`, and `technician`.
- `frontend/src/context/` — Global `AuthContext` and `AuthProvider` managing user profile and session state.
- `frontend/src/services/` — HTTP client (`api.js`) and endpoint functions per domain.
- `Backend/src/config/` — MongoDB connection (`db.js`) and OpenAPI specification (`swagger.js`).
- `Backend/src/models/` — Mongoose schemas, validations, and `2dsphere` indexes.
- `Backend/src/routes/` — Express route definitions and role-based middleware bindings.
- `Backend/src/controllers/` — HTTP request parsing, basic input checks, and response status codes.
- `Backend/src/services/` — Business rules, eligibility checks, and status transitions.
- `Backend/src/repositories/` — Mongoose queries and MongoDB aggregation pipelines.
- `Backend/src/middlewares/` — JWT verification (`authenticate`), role checking (`authorize`), and centralized error formatting (`errorHandler`).

---

## 6. Database Design

GeoAssist uses **MongoDB** with **Mongoose** ODM across 4 collections:

1. **Users (`User.js`)**: Stores clients and technicians (`name`, `email`, hashed `password`, `role`). Technicians also have `availability`, `location` (GeoJSON `Point`), and `lastPositionUpdate`. Indexed with `2dsphere` on `location`.
2. **Secteurs (`Secteur.js`)**: Geographic/technical sectors (`code`, `label`, `isActive`).
3. **Sites (`Site.js`)**: Client facilities (`name`, `address`, `client` ref, `secteur` ref, `location` GeoJSON `Point`). Indexed with `2dsphere` on `location`.
4. **Interventions (`Intervention.js`)**: Breakdown reports (`title`, `description`, `client` ref, `site` ref, `secteur` ref, `technicien` ref, `location` GeoJSON `Point` copied from site, `status`, embedded `notes`, embedded `statusHistory`, `closedAt`). Indexed with `2dsphere` on `location`.

### Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ SITE : "owns (client)"
    USER ||--o{ INTERVENTION : "reports (client)"
    USER ||--o{ INTERVENTION : "assigned to (technicien)"
    SECTEUR ||--o{ SITE : "categorizes"
    SECTEUR ||--o{ INTERVENTION : "categorizes"
    SITE ||--o{ INTERVENTION : "locates"

    USER {
        ObjectId _id
        string name
        string email
        string role
        boolean availability
        GeoPoint location
        date lastPositionUpdate
    }
    SECTEUR {
        ObjectId _id
        string code
        string label
        boolean isActive
    }
    SITE {
        ObjectId _id
        string name
        string address
        GeoPoint location
    }
    INTERVENTION {
        ObjectId _id
        string title
        string description
        string status
        GeoPoint location
        date createdAt
        date closedAt
    }
```

### GeoJSON Format
All geographic coordinates strictly follow the GeoJSON `Point` specification with **`[longitude, latitude]`** order:

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

---

## 7. Authentication and Authorization

- **Mechanism**: Stateless JWT (`Bearer <token>`) signed with `JWT_SECRET`.
- **Login**: `POST /api/auth/login` verifies credentials using `bcrypt.compare` and returns `{ token, user }`.
- **Session Persistence**: The frontend stores the token in `localStorage` (if "Mémoriser ma session" is checked) or `sessionStorage`, and restores the user profile on load via `GET /api/auth/me`.
- **Logout**: Clears the stored token from both `localStorage` and `sessionStorage` and resets `AuthContext`.
- **Backend Protection**:
  - `authenticate` middleware (`Backend/src/middlewares/auth.js`) validates the `Authorization: Bearer <token>` header and attaches `req.userId` and `req.userRole`.
  - `authorize(...roles)` middleware restricts endpoints to `"client"`, `"technicien"`, or both.
- **Frontend Protection**: `ProtectedRoute.jsx` redirects unauthenticated users to `/login` and redirects users with a mismatched role to their own dashboard (`/client/dashboard` or `/tech/dashboard`).

---

## 8. API Documentation

Interactive Swagger UI documentation is mounted at **`GET /api-docs`**.

### Authentication
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user and return JWT + basic user info | Public |
| `GET` | `/api/auth/me` | Return authenticated user's full profile | Bearer JWT |

- **`POST /api/auth/login`** — Body: `{ "email": "...", "password": "..." }`. Responses: `200`, `400`, `401`.
- **`GET /api/auth/me`** — Responses: `200`, `401`, `404`.

### Sectors & Sites
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `GET` | `/api/secteurs` | List sectors (optional `?active=true`) | Bearer JWT (`client`) |
| `GET` | `/api/sites` | List sites belonging to the logged-in client | Bearer JWT (`client`) |
| `POST` | `/api/sites` | Create a new site in an active sector | Bearer JWT (`client`) |
| `PATCH` | `/api/sites/:id` | Update site details (respecting lock rules) | Bearer JWT (`client`) |

- **`POST /api/sites`** — Body: `{ name, address, secteurId, location: { type: "Point", coordinates: [lng, lat] } }`. Responses: `201`, `400`, `401`, `403`, `404`.
- **`PATCH /api/sites/:id`** — Body: `{ name?, address?, secteurId?, location? }`. Responses: `200`, `400`, `401`, `403`, `404`.

### Interventions
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `GET` | `/api/interventions` | List interventions for client or technician (`?status=&secteur=`) | Bearer JWT (`client`, `technicien`) |
| `POST` | `/api/interventions` | Report a new breakdown on an owned active-sector site | Bearer JWT (`client`) |
| `GET` | `/api/interventions/proches` | Find up to 5 open interventions within `?rayon=` km | Bearer JWT (`technicien`) |
| `GET` | `/api/interventions/:id` | Get full intervention details, notes, and history | Bearer JWT (`client`, `technicien`) |
| `PATCH` | `/api/interventions/:id/prise-en-charge` | Accept an open intervention within radius | Bearer JWT (`technicien`) |
| `PATCH` | `/api/interventions/:id/statut` | Transition status (`en_cours` or `terminee`) | Bearer JWT (`technicien`) |
| `POST` | `/api/interventions/:id/notes` | Add a note (`1`–`1000` chars) to an open intervention | Bearer JWT (`client`, `technicien`) |

- **`POST /api/interventions`** — Body: `{ title, description?, siteId }`. Responses: `201`, `400`, `401`, `403`.
- **`GET /api/interventions/proches`** — Query: `rayon` (`0.1`–`50`). Responses: `200`, `400`, `401`, `403`.
- **`PATCH /api/interventions/:id/prise-en-charge`** — Body: `{ rayon }`. Responses: `200`, `400`, `401`, `403`, `404`, `409`.
- **`PATCH /api/interventions/:id/statut`** — Body: `{ status: "en_cours" | "terminee" }`. Responses: `200`, `400`, `401`, `403`, `404`, `409`.
- **`POST /api/interventions/:id/notes`** — Body: `{ text }`. Responses: `201`, `400`, `401`, `403`, `404`.

### Technicians & Statistics
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `PATCH` | `/api/techniciens/me/position` | Save technician GeoJSON location & timestamp | Bearer JWT (`technicien`) |
| `PATCH` | `/api/techniciens/me/disponibilite` | Set technician availability (`true` / `false`) | Bearer JWT (`technicien`) |
| `GET` | `/api/statistiques/secteurs` | Get client intervention stats per sector (`?dateDebut=&dateFin=`) | Bearer JWT (`client`) |

- **`PATCH /api/techniciens/me/position`** — Body: `{ location: { type: "Point", coordinates: [lng, lat] } }`. Responses: `200`, `400`, `401`, `403`.
- **`PATCH /api/techniciens/me/disponibilite`** — Body: `{ availability: boolean }`. Responses: `200`, `400`, `401`, `403`.
- **`GET /api/statistiques/secteurs`** — Query: `dateDebut`, `dateFin` (optional). Responses: `200`, `401`, `403`.

---

## 9. Installation and Configuration

### Prerequisites
- **Node.js** (v18+ recommended; uses built-in `node:test` and `fetch`)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Git**

### Clone the Project
```bash
git clone git@github.com:mouna-saoui/GeoAssist.git
cd GeoAssist
```

### Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
```
Edit `Backend/.env` with your MongoDB URI and JWT secret, then optionally seed sample data:
```bash
npm run seed
```

### Frontend Setup
```bash
cd frontend
npm install
```
No `.env` file is required for the frontend in development; `frontend/vite.config.js` proxies `/api` requests to `http://localhost:5000`.

---

## 10. Environment Variables

### Backend (`Backend/.env`)
Defined in `Backend/.env.example`:

| Variable | Purpose | Example Placeholder |
|---|---|---|
| `PORT` | Port where the Express server listens | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/geoassist` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs | `your_jwt_secret_here` |
| `JWT_EXPIRES_IN` | Expiration duration for generated JWTs | `7d` |

### Frontend
No frontend environment variables are currently configured. API requests target `/api` and rely on the Vite dev proxy in `frontend/vite.config.js`.

---

## 11. Running the Application

Start the **Backend** first, then the **Frontend**:

1. **Start Backend** (from `Backend/`):
   ```bash
   npm start
   ```
   - Backend API: `http://localhost:5000`
   - Swagger UI: `http://localhost:5000/api-docs`

2. **Start Frontend** (from `frontend/`):
   ```bash
   npm run dev
   ```
   - Frontend App: `http://localhost:5173`

Other verified frontend scripts in `frontend/package.json`:
- `npm run build` — Production build (`dist/`)
- `npm run lint` — Run ESLint

---

## 12. Geolocation and Nearby Interventions

- **Site & Technician Locations**: Stored in MongoDB as GeoJSON `Point` objects (`[longitude, latitude]`). On the frontend, `MapView.jsx` converts between GeoJSON `[lng, lat]` and Leaflet's `[lat, lng]`.
- **Geospatial Indexes**: `User`, `Site`, and `Intervention` models define `{ location: "2dsphere" }` indexes. Interventions copy the site's `location` at creation time.
- **Nearby Search & Acceptance**:
  - `interventionService.getProches` validates technician availability, saved position, and radius (`0.1`–`50` km), then delegates to `interventionRepository.findProches(coordinates, maxDistanceMeters)`. *(See [Current Project Status](#16-current-project-status) regarding the `findProches` bug.)*
  - `interventionService.prendreEnCharge` re-verifies eligibility, checks that the technician has no active mission, and calculates Haversine distance in km to enforce the selected radius before atomically assigning the mission.
- **Client Statistics Aggregation**: `statistiqueRepository.getStatsBySecteur` uses a MongoDB aggregation pipeline (`$match` → `$group` → `$lookup` → `$unwind` → `$project` → `$sort`) to compute per-sector totals, completed counts, and average resolution time in minutes.

---

## 13. Business Rules

| Rule | Status | Implementation |
|---|---|---|
| **Active sectors only for new sites/reports** | Implemented | `siteService.js` & `interventionService.js` reject inactive sectors; `ClientSitesPage` & `ReportInterventionPage` filter to active sectors. |
| **Inactive sectors remain readable** | Implemented | `ClientInterventionsPage` and `statistiqueRepository.js` include inactive sectors for existing interventions. |
| **Site sector & location locked after 1st intervention** | Implemented | `siteService.updateSite` checks `hasInterventions(siteId)` and blocks `secteurId`/`location` changes; `SiteFormModal` disables those fields. |
| **Technician eligibility (available + location + no active mission)** | Implemented | Checked in `interventionService.getProches` / `prendreEnCharge` and displayed as empty/blocked states in `NearbyInterventionsPage`. |
| **One active mission per technician** | Implemented | `findActiveMissionByTech` blocks accepting a second mission with HTTP `409`. |
| **Valid status transitions only** | Implemented | `affectee` → `en_cours` → `terminee` enforced in `interventionService.updateStatut` (returns `409` on invalid transition). |
| **Journal notes (1–1000 chars, open interventions only)** | Implemented | `interventionService.addNote` and `InterventionJournal.jsx` enforce length and disable adding notes when `terminee`. |
| **Nearby search `$geoNear` pipeline** | Needs fix | `Backend/src/repositories/interventionRepository.js` defines `findProch` instead of `findProches` (causes `ReferenceError`). |

---

## 14. Error Handling and Validation

- **Backend**:
  - Controllers validate required fields (`400 Bad Request`).
  - `auth.js` handles missing/invalid/expired JWTs (`401`) and role mismatches (`403`).
  - Services throw errors with explicit HTTP status codes (`400`, `403`, `404`, `409`).
  - Mongoose validates schema types, enums, and GeoJSON coordinate bounds (`[-180..180, -90..90]`).
  - `errorHandler.js` catches forwarded errors and returns `{ message }` with the appropriate status code.
- **Frontend**:
  - `api.js` parses backend `{ message }` errors and throws `Error` objects with `.status`.
  - Pages and modals display inline validation messages and error banners.

---

## 15. Testing

### Backend Unit Tests
- **Framework**: Node.js built-in test runner (`node:test` and `node:assert/strict`) with method mocking (`t.mock.method`).
- **File**: `Backend/src/tests/interventionService.test.js`.
- **Covered cases**:
  1. Valid `prendreEnCharge` updates status to `affectee`, assigns technician, and appends `statusHistory`.
  2. Unavailable or already-busy technician is rejected (`403` / `409`).
  3. Assigned technician cannot complete (`terminee`) an intervention still in `affectee` status.
- **How to run**:
  ```bash
  cd Backend
  node --test src/tests/interventionService.test.js
  ```
  *(Note: `Backend/package.json` `"test"` script is currently a placeholder. Tests were not executed during this documentation-only task.)*

### Frontend Verification
- `npm run build` and `npm run lint` in `frontend/` were previously verified (see `info/task.md`).

---

## 16. Current Project Status

Based on `info/task.md` and `info/issues.md`:

- **Implemented**:
  - Frontend application (Tasks 1–8) with `AuthContext`, Client pages, Technician pages, Leaflet maps, and Vite `/api` proxy.
  - Backend REST API for authentication, sectors, sites, interventions, technicians, and sector statistics.
  - Swagger OpenAPI 3.0 documentation at `/api-docs`.
- **Known Issues**:
  - **Critical (`Backend/src/repositories/interventionRepository.js`)**: Defines `findProch` instead of `findProches` (while exporting `findProches`), causing a `ReferenceError` when loading `interventionRepository.js`. Additionally, the `$geoNear` pipeline in `findProch` uses a hardcoded `maxDistance: 5000` and lacks status filtering, `limit(5)`, and `$lookup` for `site`/`secteur`.
- **Incomplete**:
  - End-to-end live integration testing between frontend and backend (Task 9) and final verification (Task 10) are pending resolution of the `findProches` backend issue.

---

## 17. Future Improvements

*The following are suggested future enhancements not yet implemented:*

- Fix `findProches` in `Backend/src/repositories/interventionRepository.js` so `/api/interventions/proches` and backend startup work as specified.
- Configure `npm test` in `Backend/package.json` to run `node --test` and add integration tests for all controllers and MongoDB aggregations.
- Add CORS middleware in `Backend/server.js` for production deployments where frontend and backend are hosted on separate origins.
- Add pagination or search on the client and technician intervention lists for larger datasets.

**GeoAssist** is a full-stack web application for managing geolocated technical maintenance interventions. It connects clients who need equipment repairs at their physical sites with nearby available field technicians, centralizing breakdown reporting, proximity search, mission lifecycle tracking, and sector-based performance statistics.

## Table of Contents

1. [Project Title and Description](#1-project-title-and-description)
2. [Main Features](#2-main-features)
3. [User Roles and Workflow](#3-user-roles-and-workflow)
4. [Technologies Used](#4-technologies-used)
5. [Project Architecture](#5-project-architecture)
6. [Database Design](#6-database-design)
7. [Authentication and Authorization](#7-authentication-and-authorization)
8. [API Documentation](#8-api-documentation)
9. [Installation and Configuration](#9-installation-and-configuration)
10. [Environment Variables](#10-environment-variables)
11. [Running the Application](#11-running-the-application)
12. [Geolocation and Nearby Interventions](#12-geolocation-and-nearby-interventions)
13. [Business Rules](#13-business-rules)
14. [Error Handling and Validation](#14-error-handling-and-validation)
15. [Testing](#15-testing)
16. [Current Project Status](#16-current-project-status)
17. [Future Improvements](#17-future-improvements)

---

## 1. Project Title and Description

### Overview
Maintenance teams often coordinate breakdowns over the phone and track interventions in spreadsheets, making it difficult to know which technician is closest to a site or how long repairs take per sector. **GeoAssist** solves this by centralizing:

- **Client site management** with geographic coordinates (GeoJSON `Point`).
- **Breakdown reporting** linked to active sectors and geolocated sites.
- **Proximity-based mission discovery** for technicians within a configurable radius (`0.1` to `50` km).
- **Step-by-step intervention tracking** with a chronological journal (status history and notes).
- **Sector statistics** calculating total interventions, completed interventions, and average resolution time in minutes.

### How It Works
1. A **Client** logs in, registers their technical sites on an interactive map, and reports a breakdown on a site in an active sector. The intervention starts with the status `a_prendre_en_charge`.
2. A **Technician** logs in, marks themselves as available, and saves their current GPS or map-selected position.
3. The technician searches for open interventions within a chosen radius, accepts one (`affectee`), starts it on site (`en_cours`), and closes it when finished (`terminee`).
4. Both the client author and the assigned technician can add notes to the intervention journal while it is open.

---

## 2. Main Features

### Client
- **Authentication**: Log in with email/password, persistent session (`localStorage` / `sessionStorage`), and log out.
- **Dashboard & Statistics**: Filter statistics by date range (`dateDebut`, `dateFin`) and sector; view KPI cards (total, completed, average resolution time, open interventions), sector breakdown bars, status donut chart, and recent interventions.
- **Site Management**: View owned sites on a list and map, create new sites in active sectors by picking coordinates on a Leaflet map, and edit existing sites (with automatic locking of sector and location after the first intervention).
- **Breakdown Reporting**: Report a breakdown on any owned site belonging to an active sector, with live site map preview and confirmation modal.
- **Intervention Tracking**: List and filter interventions by status and sector (including inactive sectors for historical records).
- **Intervention Journal**: View full details, assigned technician, chronological status history, and notes; add notes (1–1000 characters) while the intervention is open.

### Technician
- **Authentication**: Log in, persistent session, and log out.
- **Availability Management**: Toggle availability status (`Disponible` / `Indisponible`) from the dashboard.
- **Geolocation Management**: Update current position using browser GPS (`navigator.geolocation`) or manual selection on a Leaflet map.
- **Nearby Intervention Search**: Search for up to 5 open interventions within a `0.1`–`50` km radius, with synchronized map markers, radius circle, and blocked/empty state handling. *(Note: Backend proximity query currently has an unfixed bug in `Backend/src/repositories/interventionRepository.js`; see [Current Project Status](#16-current-project-status).)*
- **Mission Acceptance & Lifecycle**: Accept a nearby intervention (`affectee`), start it (`en_cours`), and complete it (`terminee`).
- **Intervention Journal**: View mission details, site/technician map, status progress bar, chronological history, and add notes while open.

---

## 3. User Roles and Workflow

### Roles
| Role | Responsibilities |
|---|---|
| **Client** (`client`) | Manage own sites, report breakdowns in active sectors, track own interventions, add notes, and view sector statistics. |
| **Technician** (`technicien`) | Toggle availability, update GPS/map position, search nearby open interventions, accept one mission at a time, advance mission status, and add notes. |

*Note: Public registration, role switching, site deletion, and intervention cancellation/transfer are outside the scope of this project.*

### Intervention Lifecycle

```mermaid
flowchart LR
    A["Client reports breakdown<br/>(a_prendre_en_charge)"] --> B["Eligible Technician accepts<br/>(affectee)"]
    B --> C["Assigned Technician starts<br/>(en_cours)"]
    C --> D["Assigned Technician completes<br/>(terminee)"]
```

---

## 4. Technologies Used

### Frontend
- **React** (`^19.3.1`) — UI library using functional components and basic hooks (`useState`, `useEffect`, `useContext`).
- **JavaScript (JSX)** — Application logic without TypeScript.
- **Vite** (`^8.4.0`) — Build tool and development server with `/api` proxy.
- **React Router DOM** (`^7.18.7`) — Client-side routing and role-based route protection.
- **React Context API** — Global authentication/session state (`AuthContext`).
- **Fetch API** — Native browser HTTP requests wrapped in `frontend/src/services/api.js`.
- **Leaflet** (`^1.9.4`) & **React Leaflet** (`^5.0.0`) — Interactive OpenStreetMap maps, markers, popups, and search radius circles.
- **Tailwind CSS (CDN)** + **Google Fonts** (`Inter`, `Red Hat Mono`, `Material Symbols Outlined`) — Styling and iconography configured in `frontend/index.html`.

### Backend
- **Node.js** — JavaScript runtime.
- **Express** (`^5.3.0`) — REST API framework.
- **MongoDB** & **Mongoose** (`^9.13.2`) — NoSQL database, schemas, validation, and `2dsphere` geospatial indexes.
- **JSON Web Token (`jsonwebtoken` `^9.0.3`)** — Stateless JWT authentication.
- **bcryptjs** (`^3.0.3`) — Password hashing and verification.
- **dotenv** (`^18.0.10`) — Environment variable loading.
- **swagger-ui-express** — Interactive OpenAPI 3.0 documentation served at `/api-docs`.

### Development Tools
- **npm** — Package management and scripts.
- **ESLint** (`^10.15.0`) — Frontend linting (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`).
- **Node.js Test Runner (`node:test`)** — Backend unit tests in `Backend/src/tests/`.
- **Git** — Version control.

---

## 5. Project Architecture

### Overview
- **Frontend**: Single-page React application organized by feature (`auth`, `client`, `technician`) and shared components (`common`). API calls are centralized in `src/services/`.
- **Backend**: Layered Express architecture separating **Routes → Controllers → Services → Repositories → Models**, with centralized authentication/authorization and error-handling middlewares.
- **Database**: MongoDB with 4 Mongoose collections (`Users`, `Secteurs`, `Sites`, `Interventions`) and `2dsphere` indexes for geospatial queries.
- **Communication**: In development, Vite proxies all `/api/*` requests from `http://localhost:5173` to the Express backend at `http://localhost:5000`, avoiding CORS configuration issues.

### Directory Structure

```text
GeoAssist/
├── Backend/
│   ├── database/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── interventionController.js
│   │   │   ├── secteurController.js
│   │   │   ├── siteController.js
│   │   │   ├── statistiqueController.js
│   │   │   └── technicienController.js
│   │   ├── middlewares/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Intervention.js
│   │   │   ├── Secteur.js
│   │   │   ├── Site.js
│   │   │   └── User.js
│   │   ├── repositories/
│   │   │   ├── interventionRepository.js
│   │   │   ├── secteurRepository.js
│   │   │   ├── siteRepository.js
│   │   │   ├── statistiqueRepository.js
│   │   │   ├── technicienRepository.js
│   │   │   └── userRepository.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── interventionRoutes.js
│   │   │   ├── secteurRoutes.js
│   │   │   ├── siteRoutes.js
│   │   │   ├── statistiqueRoutes.js
│   │   │   └── technicienRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── interventionService.js
│   │   │   ├── secteurService.js
│   │   │   ├── siteService.js
│   │   │   ├── statistiqueService.js
│   │   │   └── technicienService.js
│   │   └── tests/
│   │       └── interventionService.test.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── client/
│       │   ├── common/
│       │   └── technician/
│       ├── context/
│       │   ├── authContext.js
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── auth/
│       │   ├── client/
│       │   └── technician/
│       ├── services/
│       │   ├── api.js
│       │   ├── authService.js
│       │   ├── interventionService.js
│       │   ├── siteService.js
│       │   ├── statisticsService.js
│       │   └── technicianService.js
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── info/
│   ├── Class.plantuml
│   ├── ContextProject.txt
│   ├── FrontDesigne/
│   ├── implementation_plan.md
│   ├── issues.md
│   └── task.md
└── README.md
```

### Folder Responsibilities
- `frontend/src/components/` — Reusable UI elements (`Layout`, `MapView`, `StatusBadge`, `ConfirmModal`, `InterventionJournal`, `SiteFormModal`, `PositionModal`, `ProtectedRoute`).
- `frontend/src/pages/` — Page components mapped to routes for `auth`, `client`, and `technician`.
- `frontend/src/context/` — Global `AuthContext` and `AuthProvider` managing user profile and session state.
- `frontend/src/services/` — HTTP client (`api.js`) and endpoint functions per domain.
- `Backend/src/config/` — MongoDB connection (`db.js`) and OpenAPI specification (`swagger.js`).
- `Backend/src/models/` — Mongoose schemas, validations, and `2dsphere` indexes.
- `Backend/src/routes/` — Express route definitions and role-based middleware bindings.
- `Backend/src/controllers/` — HTTP request parsing, basic input checks, and response status codes.
- `Backend/src/services/` — Business rules, eligibility checks, and status transitions.
- `Backend/src/repositories/` — Mongoose queries and MongoDB aggregation pipelines.
- `Backend/src/middlewares/` — JWT verification (`authenticate`), role checking (`authorize`), and centralized error formatting (`errorHandler`).

---

## 6. Database Design

GeoAssist uses **MongoDB** with **Mongoose** ODM across 4 collections:

1. **Users (`User.js`)**: Stores clients and technicians (`name`, `email`, hashed `password`, `role`). Technicians also have `availability`, `location` (GeoJSON `Point`), and `lastPositionUpdate`. Indexed with `2dsphere` on `location`.
2. **Secteurs (`Secteur.js`)**: Geographic/technical sectors (`code`, `label`, `isActive`).
3. **Sites (`Site.js`)**: Client facilities (`name`, `address`, `client` ref, `secteur` ref, `location` GeoJSON `Point`). Indexed with `2dsphere` on `location`.
4. **Interventions (`Intervention.js`)**: Breakdown reports (`title`, `description`, `client` ref, `site` ref, `secteur` ref, `technicien` ref, `location` GeoJSON `Point` copied from site, `status`, embedded `notes`, embedded `statusHistory`, `closedAt`). Indexed with `2dsphere` on `location`.

### Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ SITE : "owns (client)"
    USER ||--o{ INTERVENTION : "reports (client)"
    USER ||--o{ INTERVENTION : "assigned to (technicien)"
    SECTEUR ||--o{ SITE : "categorizes"
    SECTEUR ||--o{ INTERVENTION : "categorizes"
    SITE ||--o{ INTERVENTION : "locates"

    USER {
        ObjectId _id
        string name
        string email
        string role
        boolean availability
        GeoPoint location
        date lastPositionUpdate
    }
    SECTEUR {
        ObjectId _id
        string code
        string label
        boolean isActive
    }
    SITE {
        ObjectId _id
        string name
        string address
        GeoPoint location
    }
    INTERVENTION {
        ObjectId _id
        string title
        string description
        string status
        GeoPoint location
        date createdAt
        date closedAt
    }
```

### GeoJSON Format
All geographic coordinates strictly follow the GeoJSON `Point` specification with **`[longitude, latitude]`** order:

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

---

## 7. Authentication and Authorization

- **Mechanism**: Stateless JWT (`Bearer <token>`) signed with `JWT_SECRET`.
- **Login**: `POST /api/auth/login` verifies credentials using `bcrypt.compare` and returns `{ token, user }`.
- **Session Persistence**: The frontend stores the token in `localStorage` (if "Mémoriser ma session" is checked) or `sessionStorage`, and restores the user profile on load via `GET /api/auth/me`.
- **Logout**: Clears the stored token from both `localStorage` and `sessionStorage` and resets `AuthContext`.
- **Backend Protection**:
  - `authenticate` middleware (`Backend/src/middlewares/auth.js`) validates the `Authorization: Bearer <token>` header and attaches `req.userId` and `req.userRole`.
  - `authorize(...roles)` middleware restricts endpoints to `"client"`, `"technicien"`, or both.
- **Frontend Protection**: `ProtectedRoute.jsx` redirects unauthenticated users to `/login` and redirects users with a mismatched role to their own dashboard (`/client/dashboard` or `/tech/dashboard`).

---

## 8. API Documentation

Interactive Swagger UI documentation is mounted at **`GET /api-docs`**.

### Authentication
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user and return JWT + basic user info | Public |
| `GET` | `/api/auth/me` | Return authenticated user's full profile | Bearer JWT |

- **`POST /api/auth/login`** — Body: `{ "email": "...", "password": "..." }`. Responses: `200`, `400`, `401`.
- **`GET /api/auth/me`** — Responses: `200`, `401`, `404`.

### Sectors & Sites
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `GET` | `/api/secteurs` | List sectors (optional `?active=true`) | Bearer JWT (`client`) |
| `GET` | `/api/sites` | List sites belonging to the logged-in client | Bearer JWT (`client`) |
| `POST` | `/api/sites` | Create a new site in an active sector | Bearer JWT (`client`) |
| `PATCH` | `/api/sites/:id` | Update site details (respecting lock rules) | Bearer JWT (`client`) |

- **`POST /api/sites`** — Body: `{ name, address, secteurId, location: { type: "Point", coordinates: [lng, lat] } }`. Responses: `201`, `400`, `401`, `403`, `404`.
- **`PATCH /api/sites/:id`** — Body: `{ name?, address?, secteurId?, location? }`. Responses: `200`, `400`, `401`, `403`, `404`.

### Interventions
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `GET` | `/api/interventions` | List interventions for client or technician (`?status=&secteur=`) | Bearer JWT (`client`, `technicien`) |
| `POST` | `/api/interventions` | Report a new breakdown on an owned active-sector site | Bearer JWT (`client`) |
| `GET` | `/api/interventions/proches` | Find up to 5 open interventions within `?rayon=` km | Bearer JWT (`technicien`) |
| `GET` | `/api/interventions/:id` | Get full intervention details, notes, and history | Bearer JWT (`client`, `technicien`) |
| `PATCH` | `/api/interventions/:id/prise-en-charge` | Accept an open intervention within radius | Bearer JWT (`technicien`) |
| `PATCH` | `/api/interventions/:id/statut` | Transition status (`en_cours` or `terminee`) | Bearer JWT (`technicien`) |
| `POST` | `/api/interventions/:id/notes` | Add a note (`1`–`1000` chars) to an open intervention | Bearer JWT (`client`, `technicien`) |

- **`POST /api/interventions`** — Body: `{ title, description?, siteId }`. Responses: `201`, `400`, `401`, `403`.
- **`GET /api/interventions/proches`** — Query: `rayon` (`0.1`–`50`). Responses: `200`, `400`, `401`, `403`.
- **`PATCH /api/interventions/:id/prise-en-charge`** — Body: `{ rayon }`. Responses: `200`, `400`, `401`, `403`, `404`, `409`.
- **`PATCH /api/interventions/:id/statut`** — Body: `{ status: "en_cours" | "terminee" }`. Responses: `200`, `400`, `401`, `403`, `404`, `409`.
- **`POST /api/interventions/:id/notes`** — Body: `{ text }`. Responses: `201`, `400`, `401`, `403`, `404`.

### Technicians & Statistics
| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `PATCH` | `/api/techniciens/me/position` | Save technician GeoJSON location & timestamp | Bearer JWT (`technicien`) |
| `PATCH` | `/api/techniciens/me/disponibilite` | Set technician availability (`true` / `false`) | Bearer JWT (`technicien`) |
| `GET` | `/api/statistiques/secteurs` | Get client intervention stats per sector (`?dateDebut=&dateFin=`) | Bearer JWT (`client`) |

- **`PATCH /api/techniciens/me/position`** — Body: `{ location: { type: "Point", coordinates: [lng, lat] } }`. Responses: `200`, `400`, `401`, `403`.
- **`PATCH /api/techniciens/me/disponibilite`** — Body: `{ availability: boolean }`. Responses: `200`, `400`, `401`, `403`.
- **`GET /api/statistiques/secteurs`** — Query: `dateDebut`, `dateFin` (optional). Responses: `200`, `401`, `403`.

---

## 9. Installation and Configuration

### Prerequisites
- **Node.js** (v18+ recommended; uses built-in `node:test` and `fetch`)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Git**

### Clone the Project
```bash
git clone git@github.com:mouna-saoui/GeoAssist.git
cd GeoAssist
```

### Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
```
Edit `Backend/.env` with your MongoDB URI and JWT secret, then optionally seed sample data:
```bash
npm run seed
```

### Frontend Setup
```bash
cd frontend
npm install
```
No `.env` file is required for the frontend in development; `frontend/vite.config.js` proxies `/api` requests to `http://localhost:5000`.

---

## 10. Environment Variables

### Backend (`Backend/.env`)
Defined in `Backend/.env.example`:

| Variable | Purpose | Example Placeholder |
|---|---|---|
| `PORT` | Port where the Express server listens | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/geoassist` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs | `your_jwt_secret_here` |
| `JWT_EXPIRES_IN` | Expiration duration for generated JWTs | `7d` |

### Frontend
No frontend environment variables are currently configured. API requests target `/api` and rely on the Vite dev proxy in `frontend/vite.config.js`.

---

## 11. Running the Application

Start the **Backend** first, then the **Frontend**:

1. **Start Backend** (from `Backend/`):
   ```bash
   npm start
   ```
   - Backend API: `http://localhost:5000`
   - Swagger UI: `http://localhost:5000/api-docs`

2. **Start Frontend** (from `frontend/`):
   ```bash
   npm run dev
   ```
   - Frontend App: `http://localhost:5173`

Other verified frontend scripts in `frontend/package.json`:
- `npm run build` — Production build (`dist/`)
- `npm run lint` — Run ESLint

---

## 12. Geolocation and Nearby Interventions

- **Site & Technician Locations**: Stored in MongoDB as GeoJSON `Point` objects (`[longitude, latitude]`). On the frontend, `MapView.jsx` converts between GeoJSON `[lng, lat]` and Leaflet's `[lat, lng]`.
- **Geospatial Indexes**: `User`, `Site`, and `Intervention` models define `{ location: "2dsphere" }` indexes. Interventions copy the site's `location` at creation time.
- **Nearby Search & Acceptance**:
  - `interventionService.getProches` validates technician availability, saved position, and radius (`0.1`–`50` km), then delegates to `interventionRepository.findProches(coordinates, maxDistanceMeters)`. *(See [Current Project Status](#16-current-project-status) regarding the `findProches` bug.)*
  - `interventionService.prendreEnCharge` re-verifies eligibility, checks that the technician has no active mission, and calculates Haversine distance in km to enforce the selected radius before atomically assigning the mission.
- **Client Statistics Aggregation**: `statistiqueRepository.getStatsBySecteur` uses a MongoDB aggregation pipeline (`$match` → `$group` → `$lookup` → `$unwind` → `$project` → `$sort`) to compute per-sector totals, completed counts, and average resolution time in minutes.

---

## 13. Business Rules

| Rule | Status | Implementation |
|---|---|---|
| **Active sectors only for new sites/reports** | Implemented | `siteService.js` & `interventionService.js` reject inactive sectors; `ClientSitesPage` & `ReportInterventionPage` filter to active sectors. |
| **Inactive sectors remain readable** | Implemented | `ClientInterventionsPage` and `statistiqueRepository.js` include inactive sectors for existing interventions. |
| **Site sector & location locked after 1st intervention** | Implemented | `siteService.updateSite` checks `hasInterventions(siteId)` and blocks `secteurId`/`location` changes; `SiteFormModal` disables those fields. |
| **Technician eligibility (available + location + no active mission)** | Implemented | Checked in `interventionService.getProches` / `prendreEnCharge` and displayed as empty/blocked states in `NearbyInterventionsPage`. |
| **One active mission per technician** | Implemented | `findActiveMissionByTech` blocks accepting a second mission with HTTP `409`. |
| **Valid status transitions only** | Implemented | `affectee` → `en_cours` → `terminee` enforced in `interventionService.updateStatut` (returns `409` on invalid transition). |
| **Journal notes (1–1000 chars, open interventions only)** | Implemented | `interventionService.addNote` and `InterventionJournal.jsx` enforce length and disable adding notes when `terminee`. |
| **Nearby search `$geoNear` pipeline** | Needs fix | `Backend/src/repositories/interventionRepository.js` defines `findProch` instead of `findProches` (causes `ReferenceError`). |

---

## 14. Error Handling and Validation

- **Backend**:
  - Controllers validate required fields (`400 Bad Request`).
  - `auth.js` handles missing/invalid/expired JWTs (`401`) and role mismatches (`403`).
  - Services throw errors with explicit HTTP status codes (`400`, `403`, `404`, `409`).
  - Mongoose validates schema types, enums, and GeoJSON coordinate bounds (`[-180..180, -90..90]`).
  - `errorHandler.js` catches forwarded errors and returns `{ message }` with the appropriate status code.
- **Frontend**:
  - `api.js` parses backend `{ message }` errors and throws `Error` objects with `.status`.
  - Pages and modals display inline validation messages and error banners.

---

## 15. Testing

### Backend Unit Tests
- **Framework**: Node.js built-in test runner (`node:test` and `node:assert/strict`) with method mocking (`t.mock.method`).
- **File**: `Backend/src/tests/interventionService.test.js`.
- **Covered cases**:
  1. Valid `prendreEnCharge` updates status to `affectee`, assigns technician, and appends `statusHistory`.
  2. Unavailable or already-busy technician is rejected (`403` / `409`).
  3. Assigned technician cannot complete (`terminee`) an intervention still in `affectee` status.
- **How to run**:
  ```bash
  cd Backend
  node --test src/tests/interventionService.test.js
  ```
  *(Note: `Backend/package.json` `"test"` script is currently a placeholder. Tests were not executed during this documentation-only task.)*

### Frontend Verification
- `npm run build` and `npm run lint` in `frontend/` were previously verified (see `info/task.md`).

---

## 16. Current Project Status

Based on `info/task.md` and `info/issues.md`:

- **Implemented**:
  - Frontend application (Tasks 1–8) with `AuthContext`, Client pages, Technician pages, Leaflet maps, and Vite `/api` proxy.
  - Backend REST API for authentication, sectors, sites, interventions, technicians, and sector statistics.
  - Swagger OpenAPI 3.0 documentation at `/api-docs`.
- **Known Issues**:
  - **Critical (`Backend/src/repositories/interventionRepository.js`)**: Defines `findProch` instead of `findProches` (while exporting `findProches`), causing a `ReferenceError` when loading `interventionRepository.js`. Additionally, the `$geoNear` pipeline in `findProch` uses a hardcoded `maxDistance: 5000` and lacks status filtering, `limit(5)`, and `$lookup` for `site`/`secteur`.
- **Incomplete**:
  - End-to-end live integration testing between frontend and backend (Task 9) and final verification (Task 10) are pending resolution of the `findProches` backend issue.

---

## 17. Future Improvements

*The following are suggested future enhancements not yet implemented:*

- Fix `findProches` in `Backend/src/repositories/interventionRepository.js` so `/api/interventions/proches` and backend startup work as specified.
- Configure `npm test` in `Backend/package.json` to run `node --test` and add integration tests for all controllers and MongoDB aggregations.
- Add CORS middleware in `Backend/server.js` for production deployments where frontend and backend are hosted on separate origins.
- Add pagination or search on the client and technician intervention lists for larger datasets.
