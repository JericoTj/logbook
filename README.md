# 📖 Assignment LogBook

A full-stack assignment tracker built with **Next.js 14** (App Router) + **Tailwind CSS**.

## Getting Started

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Features

- ✅ List, create, update, delete assignments
- 🔍 Search + filter by status & priority
- 📊 Stats bar (total, pending, in-progress, completed, overdue)
- ⚠️ Overdue detection
- 🎨 Responsive UI with Tailwind CSS

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assignments` | List all (supports `?status`, `?priority`, `?search`) |
| POST | `/api/assignments` | Create assignment |
| GET | `/api/assignments/:id` | Get by ID |
| PUT | `/api/assignments/:id` | Update assignment |
| DELETE | `/api/assignments/:id` | Delete assignment |

## Project Structure

```
app/
  page.js                     ← Dashboard UI
  layout.js
  globals.css
  api/assignments/
    route.js                  ← GET, POST
    [id]/route.js             ← GET, PUT, DELETE
lib/
  store.js                    ← In-memory data store
  validate.js                 ← Input validation
```
