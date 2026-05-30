# Lead CRM

A lightweight personal CRM for tracking leads and managing WhatsApp follow-ups. Built with React + Vite on the frontend and Express on the backend, deployed as a serverless app on Vercel with a Turso (SQLite) database.

## Features

- Add, edit, and delete leads with name, phone, note, status, and follow-up date
- Track lead status: **Hot**, **Warm**, or **Cold**
- Today's follow-ups surface automatically at the top
- **Overdue** badge for leads with a past follow-up date
- One-click WhatsApp deep link with a pre-filled message
- Configurable country code for WhatsApp links (default: `91` — saved to browser)
- Search leads by name or phone number
- Filter by status or today's follow-ups (click the stat cards)
- Sort by newest, oldest, name A–Z, or follow-up date
- Export all leads to a CSV file
- Optimistic UI — edits and deletes feel instant

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, Vite 5, Tailwind CSS 3  |
| Backend  | Express.js (Vercel serverless)    |
| Database | Turso (cloud SQLite via HTTP API) |
| Deploy   | Vercel                            |

## Project Structure

```
crm/
├── api/
│   └── index.js              Express API — 5 routes, Turso HTTP helper
├── src/
│   ├── components/
│   │   ├── LeadCard.jsx
│   │   ├── LeadForm.jsx
│   │   └── StatusBadge.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── vercel.json               Routes /leads & /followups → serverless function
└── .env
```

---

## Setup

### Step 1 — Set up Turso (free cloud SQLite)

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Sign up / log in
turso auth signup        # or: turso auth login

# Create your database
turso db create crm-leads

# Get the connection URL
turso db show crm-leads --url
# → libsql://crm-leads-yourname.turso.io

# Create an auth token
turso db tokens create crm-leads
# → eyJhbGci...
```

Save both values — you'll need them below.

### Step 2 — Deploy to Vercel

```bash
# Install Vercel CLI (if you don't have it)
npm i -g vercel

# In the project root:
npm install
vercel          # follow the prompts to link your Vercel account
```

### Step 3 — Add Environment Variables

In the Vercel dashboard → your project → **Settings → Environment Variables**, add:

| Key                    | Value                                    |
|------------------------|------------------------------------------|
| `TURSO_DATABASE_URL`   | `libsql://crm-leads-yourname.turso.io`   |
| `TURSO_AUTH_TOKEN`     | `eyJhbGci...` (token from Step 1)        |

Then redeploy:
```bash
vercel --prod
```

---

## Local Development

```bash
# Add your Turso credentials to .env
cp .env.example .env   # then fill in TURSO_DATABASE_URL and TURSO_AUTH_TOKEN

# Install dependencies
npm install

# Run frontend + API together (mirrors Vercel routing)
vercel dev
```

Open **http://localhost:3000**

> `vercel dev` uses `vercel.json` routing so API calls behave exactly like production. Running `npm run dev` starts only the Vite frontend without the API.

---

## How it works

```
Browser → GET /leads
  └── vercel.json rewrite → /api/index (serverless function)
       └── Express handles the route → Turso HTTP API → JSON response

Browser → GET /
  └── Vite-built dist/index.html (SPA)
```

## API Reference

| Method | Route              | Description             |
|--------|--------------------|-------------------------|
| GET    | `/leads`           | Fetch all leads         |
| GET    | `/followups/today` | Fetch today's follow-ups|
| POST   | `/leads`           | Create a lead           |
| PUT    | `/leads/:id`       | Update a lead           |
| DELETE | `/leads/:id`       | Delete a lead           |

### Lead object

```json
{
  "id": 1,
  "name": "Ravi Kumar",
  "phone": "9876543210",
  "note": "Interested in plan B, call before noon",
  "status": "Hot",
  "followUpDate": "2026-05-30"
}
```
