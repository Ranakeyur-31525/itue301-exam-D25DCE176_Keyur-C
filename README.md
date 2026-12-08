# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

- **Student:** Keyur Rana (`D25DCE176`, Batch C)
- **Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) + `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

## 1. MongoDB Setup
1. Start local MongoDB service (`mongodb://127.0.0.1:27017/swiftparcel`) or configure an Atlas connection string.
2. Copy `.env.example` to `backend/.env` and `frontend/.env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`, and `VITE_API_URL`.
3. Seed hubs and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```

## 2. Backend Run Instructions
```bash
cd backend
npm install
npm start   # or: node server.js
```

## 3. Frontend Run Instructions
```bash
cd frontend
npm install
npm run dev
```

*(Measurement tables, Richardson Maturity Model note, and scaling analysis will be populated after task benchmarks.)*
