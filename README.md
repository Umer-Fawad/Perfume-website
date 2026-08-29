# Maison Aurélie — Luxury Perfume Website

A luxury perfume storefront built with pure **HTML + CSS**, backed by a **Node.js + Express + Supabase PostgreSQL** REST API.

## Project Structure

```
├── index.html            # Home (hero video, featured collection)
├── collection.html       # Product catalogue
├── product.html          # Product detail page
├── cart.html             # Shopping cart & checkout
├── discover.html         # Fragrance finder quiz
├── result.html           # Quiz results
├── journal.html          # Editorial journal
├── article.html          # Journal article
├── about.html            # About the maison
├── contact.html          # Contact page
├── css/style.css         # All styling
├── images/               # Product & editorial artwork (SVG)
├── video/                # Hero video
└── backend/              # Express REST API (see backend/README.md)
    ├── src/              # Routes, controllers, services, middleware
    ├── sql/              # Supabase schema & helpers
    └── scripts/          # API smoke tests
```

## Frontend (Static Site)

No build step required — open `index.html` or serve the root folder with any static server.

**Deployed on Vercel:** https://perfume-website-hazel.vercel.app

## Backend (REST API)

```bash
cd backend
npm install
cp .env.example .env   # then fill in your Supabase + JWT values
npm run dev            # http://localhost:3001/api/health
```

See [backend/README.md](backend/README.md) for the full API reference, database setup, and authentication flow.

## License

[Boost Software License 1.0](LICENSE)
