# Intervue Live Polls

### *Real-time classroom polling with a Teacher console and Student flow.*

<li> Live: chat, participants, and the current poll run in memory via Socket.IO</li>
<li> History: when a poll is closed, results are persisted to MongoDB Atlas and visible in a scrollable Poll History view</li>
<li> Deploy: Backend on Render, Frontend on Vercel</li>

## Features

- Teacher can create a question with options, set a timer, and start the poll
- Students vote and see live results
- Teacher can view participants and kick by name
- Poll History is persisted to MongoDB Atlas (closed polls only)
- Chat and roster are temporal (not stored in DB)

## Tech Stack

- Frontend: React (Vite), Socket.IO client
- Backend: Node.js, Express, Socket.IO
- DB: MongoDB Atlas (via Mongoose) — for Poll History
- Hosting: Vercel (frontend) + Render (backend)

## Install & Run (Local)

*After Setting env variables*

#### Backend
`cd backend`
`npm i`
`node server.js` or `nodemon server`

<!-- If not, it runs in-memory for live flow (history API will only return the last in-memory closed poll). -->

#### Frontend
`cd client`
`npm i`
`npm run dev`
