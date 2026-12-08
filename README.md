# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

- **Student:** Keyur Rana (`D25DCE176`, Batch C)
- **Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## 1. Environment & MongoDB Setup
1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/swiftparcel`) or provide a MongoDB Atlas URI.
2. Copy `.env.example` values into `backend/.env` and `frontend/.env` (never commit real `.env` files):
   - `backend/.env`: `PORT=5000`, `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`, `JWT_SECRET=...`
   - `frontend/.env`: `VITE_API_URL=http://localhost:5000/api/v1`
3. Install dependencies and seed initial hubs (4 hubs including 1 non-operational) and demo accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   - Demo Customer: `keyur@swiftparcel.in` / `Customer@123`
   - Demo Agent: `agent@swiftparcel.in` / `Agent@123`

## 2. Backend & Frontend Run Instructions
**Backend (port 5000):**
```bash
cd backend
npm install
npm start    # runs: node server.js
```

**Frontend (Vite dev server, port 5173):**
```bash
cd frontend
npm install
npm run dev
```

---

## 3. Richardson Maturity Model Assessment (Task 3)
- **Level Reached:** **Level 2 (Resources + HTTP Verbs & Status Codes)**
- **Justification:** The API organizes endpoints around clean nouns/resources (`/api/v1/hubs`, `/api/v1/parcels/my`, `/api/v1/parcels/:id/cancel`) and pairs them with proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia `_links` in responses.

---

## 4. Lazy Loading Bundle Size Measurement (Task 2)
Measured with `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Version | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Lazy Chunk (`AgentPanel-*.js`) |
|---|---|---|---|
| **Before `React.lazy`** (static import) | `175.31 kB` | `56.84 kB` | None (bundled into main JS) |
| **After `React.lazy`** (code-split) | `176.18 kB` *(includes Login quick-fill & preload)* | `57.30 kB` | **`2.11 kB`** (`1.06 kB` gzip) — loaded only on `/agent` |

---

## 5. `GET /api/v1/hubs` In-Memory Caching Benchmark (Task 5b)
Measured client round-trip times (with `X-Cache: MISS` vs `X-Cache: HIT`, cache invalidated via `PATCH /api/v1/hubs/:id`):

| Cache State | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| **`X-Cache: MISS`** (MongoDB query) | `13.88` | `7.57` | `19.86` | **`13.77 ms`** |
| **`X-Cache: HIT`** (`node-cache` RAM) | `4.37` | `3.99` | `18.30` | **`8.89 ms`** |

*(Server middleware `requestLogger` also recorded `12 ms` on MongoDB MISS vs `1–2 ms` on warm RAM HITs.)*

**Interpretation:** Cache hits skip the MongoDB query execution, network socket round-trip, and Mongoose hydration by serving the hub list directly from Node's in-memory RAM, reducing average response time noticeably.

---

## 6. Horizontal Scaling Analysis — 3 Backend Instances (Task 5d)
If SwiftParcel runs across 3 Express instances behind a load balancer, both `node-cache` and in-process `EventEmitter` break **stateless service design** because each keeps state inside a single Node process's local RAM:
1. **`node-cache` issue → Replace with Redis:** Calling `PATCH /hubs/:id` on Instance 1 only deletes `hubs:all` in Instance 1's memory while Instances 2 and 3 keep serving stale hub data; an external **Redis** cluster gives all 3 instances one shared cache.
2. **`EventEmitter` issue → Replace with RabbitMQ / BullMQ / Kafka:** Events emitted on one instance never reach listeners on others, lack retries across restarts, and disappear if that container crashes; a durable **message queue** decouples producers and background worker consumers safely.
