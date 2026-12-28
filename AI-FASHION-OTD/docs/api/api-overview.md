# API Overview

Base URL: `http://localhost:5000`

- `GET /health` — Service health probe
- `/api/auth` — Registration, login, refresh token rotation, logout
- `/api/profile` — User fashion profile management
- `/api/wardrobe` — Wardrobe CRUD, GridFS image upload/stream/delete, and AI garment recognition (`POST /api/wardrobe/recognize`)
- `/api/outfits` — Outfit CRUD, generation, ranking, repetition control, and wear history
- `/api/events` — Event planning & dress code tracking
- `/api/ai` — AI stylist conversations, messages, and outfit pipeline
- `/api/avatar`, `/api/preferences`, `/api/groups`, `/api/shopping`, `/api/social`, `/api/trends`, `/api/venues`, `/api/vibes`, `/api/virtual-try-on`, `/api/wardrobe-intelligence`, `/api/weather`
