# AI Fashion Companion (`AI-FASHION-OTD`)

Backend API for the **AI Fashion Companion** platform built with **Node.js**, **Express 5**, **TypeScript**, **MongoDB Atlas / Mongoose 9**, **MongoDB GridFS**, **JWT**, **Zod**, **Vitest**, and a **FastAPI + FashionCLIP** garment-recognition microservice.

## Quick Start

### 1. Node.js Backend
```bash
npm install
npm run typecheck
npm test
npm run build
npm start
```

### 2. FastAPI FashionCLIP Service (`ai-service/`)
```bash
cd ai-service
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Set `AI_SERVICE_URL=http://127.0.0.1:8000` in `.env` to enable `POST /api/wardrobe/recognize`.
