# Maison Aurélie — Backend API

Production-ready REST API for the luxury perfume storefront. Built with **Node.js + Express + Supabase PostgreSQL**. The HTML/CSS frontend is untouched — it talks to this API over HTTP.

## Contents

1. [Installation](#installation)
2. [Environment Variables](#environment-variables)
3. [Database Setup](#database-setup)
4. [Running the Server](#running-the-server)
5. [API Endpoints](#api-endpoints)
6. [Authentication Flow](#authentication-flow)
7. [Admin Authentication](#admin-authentication)
8. [API Documentation / Examples](#api-documentation--examples)

---

## Installation

```bash
cd backend
npm install
```

Create a Supabase project (see [Database Setup](#database-setup)), then copy the env file:

```bash
cp .env.example .env
# edit .env with your real Supabase values
```

## Database Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL editor**, paste the contents of `sql/schema.sql`, then `sql/helpers.sql`, and click **Run** (or run them in sequence).
3. Create the admin account:

```bash
npm run create:admin
```

4. (Optional) Seed the catalogue (12 perfumes):

```bash
npm run seed
```

## Running the Server

```bash
npm run dev        # nodemon, watches files
npm start          # plain node
```

Visit 👉 http://localhost:3001/api/health

Expected response:

```json
{ "success": true, "message": "Perfume API is running" }
```

## API Endpoints

All routes are under `/api`.

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | Health check |
| POST | `/auth/register` | — | Register |
| POST | `/auth/login` | — | Login |
| POST | `/auth/logout` | — | Logout (client discards token) |
| GET | `/auth/me` | — | Current session user |
| GET | `/users/me` | user | Profile |
## Authentication Flow

1. **Register** — `POST /api/auth/register` → returns `{ user, token }`.
2. Store the `token` (JWT) — send it as `Authorization: Bearer <token>` on subsequent requests.
3. **Me** — `GET /api/auth/me` validates the token and resolves the latest user from the DB.
4. Roles (`customer` / `admin`) are read **from the database** on every request — never trusted from the token alone.

## Admin Authentication

- Regular users get 403 on any `/api/admin/*` route.
- Admin users get access to product CRUD, order management, user management, journal, contacts, and dashboard stats.
- Create the first admin: `npm run create:admin`.

## API Documentation & Examples

### Register

```http
POST /api/auth/register
Content-Type: application/json

{ "name": "Camille Rouge", "email": "camille@example.com", "password": "Secret123" }
```

```json
{
  "success": true,
  "data": {
    "user": { "id": "c…", "name": "Camille Rouge", "email": "camille@example.com", "role": "customer" },
    "token": "eyJhbGci.…"
  }
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "camille@example.com", "password": "Secret123" }
```

### List products (with filters)

```http
GET /api/products?category=Floral&gender=women&minPrice=50&maxPrice=200&page=1&limit=9
```

```json
{
  "success": true,
  "data": {
    "products": [ { "id": "…", "name": "AURELIA", "slug": "aurelia", "price": 98 } ],
    "pagination": { "page": 1, "limit": 9, "total": 12, "pages": 2 }
  }
}
```

### Create an order (cart → order)

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": {
    "fullName": "Camille Rouge",
    "address": "10 Rue de la Paix",
    "city": "Paris",
    "country": "France",
    "phone": "+33 6 00 00 00 00"
  }
}
```

Prices and stock are read from the DB server-side; any `price`/`total` sent by the client is ignored.

### Submit the scent quiz

```http
POST /api/quiz
Authorization: Bearer <token>
Content-Type: application/json

{
  "environment": ["night", "city"],
  "mood": ["bold", "mysterious"],
  "preferredTime": "night",
  "preferredNotes": ["Oud", "Vanilla", "Rose"],
  "personality": "confident"
}
```

```json
{
  "success": true,
  "data": {
    "identity": {
      "name": "Midnight Explorer",
      "description": "Mysterious, confident, calm…",
      "family": "Woody Oriental",
      "notes": ["Oud", "Amber", "Vanilla", "Bergamot"]
    },
    "recommendations": [ { "id": "…", "name": "NOIR 07", "price": 129 } ]
  }
}
```

### Contact form (public, rate-limited)

```http
POST /api/contact
Content-Type: application/json

{ "name": "Camille", "email": "c@example.com", "subject": "Question", "message": "…" }
```
| GET | `/products` | — | List + filters |
| GET | `/products/:id` | — | Single (by id) |
| GET | `/products/slug/:slug` | — | Single (by slug) |
| POST | `/products` | admin | Create |
| PUT | `/products/:id` | admin | Update |
| DELETE | `/products/:id` | admin | Delete |
| GET | `/cart` | user | Cart summary |
| POST | `/cart` | user | Add item |
| PUT | `/cart/:itemId` | user | Update qty |
| DELETE | `/cart/:itemId` | user | Remove item |
| DELETE | `/cart` | user | Clear cart |
| POST | `/orders` | user | Create order |
| GET | `/orders` | user | User orders |
| GET | `/orders/:id` | user | Single order |
| POST | `/orders/:id/cancel` | user | Cancel order |
| POST | `/quiz` | user | Submit quiz → identity + recommendations |
| GET | `/quiz/my-results` | user | History |
| GET | `/journal` | — | Articles |
| GET | `/journal/:slug` | — | Single article |
| POST | `/journal` | admin | Create |
| PUT | `/journal/:id` | admin | Update |
| DELETE | `/journal/:id` | admin | Delete |
| POST | `/contact` | — | Submit message (rate-limited) |
| GET | `/contact` | admin | All messages |
| POST | `/contact/:id/read` | admin | Mark read |
| GET | `/admin/dashboard` | admin | Statistics |
| GET | `/admin/orders` | admin | All orders |
| PUT | `/admin/orders/:id/status` | admin | Change status |
| GET | `/admin/users` | admin | List users |
| PUT | `/admin/users/:id/role` | admin | Change role |