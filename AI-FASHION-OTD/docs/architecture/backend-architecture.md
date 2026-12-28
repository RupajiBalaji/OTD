# Backend Architecture

The backend follows a modular layered architecture under `src/`:
- **Express Gateway (`src/app.ts`)**: Helmet, CORS, JSON/URL-encoded body parsing, cookie-parser, rate limiting, and global error/404 handlers.
- **Modules (`src/modules/*`)**: Each domain module encapsulates `routes`, `controller`, `service`, `validator` (Zod), and `types`.
- **Persistence (`src/models/*`, `src/config/gridfs.ts`)**: 32 Mongoose schemas and the `wardrobeImages` GridFS bucket.
- **AI Integration (`src/integrations/ai/*`, `ai-service/`)**: Node.js HTTP client forwarding garment images to the FastAPI FashionCLIP inference service.
