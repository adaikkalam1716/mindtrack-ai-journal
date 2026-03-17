# MindTrack AI Journal (Full-Stack)

AI-powered journaling app with authentication, mood detection, analytics, calendar, weekly summaries, search/filter, tagging, PDF export, and dark mode.

## Tech Stack
- Frontend: React + Tailwind CSS + Recharts
- Backend: Node.js + Express
- Database: MongoDB (Mongoose)
- AI: OpenAI API (`responses` API)

## Project Structure

```text
.
├── backend
│   ├── src
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/aiService.js
│   │   ├── utils/token.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend
│   ├── src
│   │   ├── api/client.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── utils/theme.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── package.json
└── README.md
```

## Features Implemented
1. JWT signup/login + protected routes
2. Daily journal creation/edit/delete
3. AI sentiment analysis (`sentimentScore`, `moodLabel`)
4. AI insights + reflection suggestions
5. 30-day mood trend dashboard + distribution chart
6. Search and filter by text/mood/tag
7. Tagging system + AI emotion/topic tags
8. Calendar view of entries
9. Weekly mood summary (stats + AI summary)
10. Export all journal entries as PDF
11. Dark/light theme toggle

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Environment files
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` values, especially:
- `MONGODB_URI`
- `JWT_SECRET`
- `OPENAI_API_KEY`

### 3. Run dev servers
```bash
npm run dev
```
- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:5000](http://localhost:5000)

## Core API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Journal
- `POST /api/journal`
- `GET /api/journal?q=&mood=&tag=&from=&to=`
- `GET /api/journal/:id`
- `PUT /api/journal/:id`
- `DELETE /api/journal/:id`
- `GET /api/journal/analytics`
- `GET /api/journal/calendar`
- `GET /api/journal/weekly-summary`
- `GET /api/journal/export/pdf`

## Notes
- If `OPENAI_API_KEY` is not configured, backend uses a heuristic fallback for sentiment and provides a placeholder weekly summary.
