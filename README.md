# Urban Legends PH

An archive of classic Filipino memes, viral screenshots, and nostalgic Filipino internet culture.
The public experience is a dark, editorial Spotify-style browser; administration is a separate
curator workspace for uploading, editing, and publishing entries.

## Stack

- **Frontend:** React 19, Vite 6, JavaScript (ES modules), Tailwind CSS 3, Framer Motion-ready layout, Lucide icons, React Router 7, Axios.
- **Backend:** Node.js, Express 4, Mongoose 9, MongoDB, JWT auth (bcryptjs), Multer.
- **Images:** Cloudinary when `CLOUDINARY_*` is set; otherwise local disk in `uploads/` (development only).

## Requirements

- Node.js 20+ (Node 24 recommended)
- MongoDB 7+ (local, Atlas, or another MongoDB-compatible URI)
- Optional: Cloudinary account for image hosting

## Getting started

```bash
npm install
```

Create your local environment file:

```bash
cp server/.env.example .env
```

Edit `.env`:

- `MONGODB_URI` — your MongoDB connection string.
- `JWT_SECRET` — a long random string.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used by `npm run seed`. If `ADMIN_PASSWORD` is blank, a random one is generated and printed once.
- `CLOUDINARY_*` — leave blank to store uploads locally; set all three to use Cloudinary.

Create the admin account, categories, and the demo archive:

```bash
npm run seed
```

Start the app:

```bash
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:5000

Then open `/admin/login` and sign in with the seeded credentials.

### No MongoDB installed?

This repo includes a zero-setup option that runs MongoDB in memory for a local demo:

```bash
npm run dev:memodb
```

API: http://localhost:5020 (this runner uses 5020 when 5000 is already taken). Data resets when the process stops. Use a real MongoDB for anything persistent.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | API (watch) + Vite dev server |
| `npm run dev:memodb` | In-memory MongoDB + API + Vite |
| `npm run build` | Production frontend build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm start` | Run the API only (serve `dist/` separately or via your host) |
| `npm run seed` | Create categories, the admin account, and the demo archive (13 memes, 3 collections) |

## API overview

Public:

- `GET /api/memes` — filter `q`, `category` (slug or id), `yearFrom`, `yearTo`, `dateFrom`, `dateTo`, `sort` (`newest`, `oldest`, `mostViewed`, `mostLiked`), `page`, `limit`.
- `GET /api/memes/random`, `GET /api/memes/:id`
- `POST /api/memes/:id/view`, `POST /api/memes/:id/like`
- `GET /api/categories`, `GET /api/collections`, `GET /api/collections/:id`

Admin (Bearer token):

- `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/admin/upload` — single image upload
- `GET/POST/PUT/DELETE /api/admin/memes` — CRUD, drafts included
- `GET/POST/PUT/DELETE /api/admin/categories`
- `GET/POST/PUT/DELETE /api/admin/collections`
- `GET /api/admin/stats`

## Upload rules

- Allowed: JPEG, PNG, WebP, GIF.
- Max file size: 10 MB per image.
- Only admin-authenticated requests can upload, edit, or delete.
- Cloudinary credentials are server-side only and are never sent to the browser.

## Project layout

```
server/
  index.js              Express app + API mounting
  db.js                 Mongoose connection
  seed.js               Admin, categories, demo memes, collections
  models/               Admin, Meme, Category, Collection
  routes/               auth, memes, categories, collections, admin tools
  middleware/auth.js    JWT verification + admin guard
  lib/uploads.js        Cloudinary or local image upload
src/                    React app (pages, components, context, lib)
scripts/dev-db.js       In-memory MongoDB runner for sandboxes
```