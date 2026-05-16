# RUN.md — Setting up & deploying Aurelius AI

This guide takes you from a fresh clone to a running app, and then to a live
deployment.

---

## 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 18 or newer | `node --version` |
| npm | 9 or newer | `npm --version` |
| Python | 3.10 or newer | `python3 --version` |

No Docker, no Postgres, no Redis — the app uses SQLite, created automatically.

---

## 2. Get your API keys

Aurelius AI needs **two free keys** for its AI features. Both studios share them.

| Key | Used for | Where to get it | Required? |
|---|---|---|---|
| `GROQ_API_KEY` | The LLM behind every agent | <https://console.groq.com/keys> | **Yes** |
| `TAVILY_API_KEY` | Live web search (Scriptorium + Atelier research) | <https://tavily.com> | **Yes** |
| `GITHUB_TOKEN` | Atelier scaffolding real repos | <https://github.com/settings/tokens> | Optional |
| Firebase config | Google / GitHub sign-in | <https://console.firebase.google.com> | Optional |

Both required keys have free tiers that are plenty for development.

---

## 3. Configure environment files

### Backend — `backend/.env`

Copy the template and fill it in:

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set, at minimum:

```
GROQ_API_KEY=your_groq_key_here
TAVILY_API_KEY=your_tavily_key_here
WEBHOOK_SECRET=any-random-string
```

`GITHUB_TOKEN` is only needed if you want Atelier to create real repositories.
If you leave it blank, everything else still works and Atelier simply skips the
repo-creation step.

### Frontend — `frontend/.env.local`

```bash
cd frontend
cp .env.local.example .env.local
```

- `NEXT_PUBLIC_API_URL` defaults to `http://localhost:8000` — correct for local dev.
- The `NEXT_PUBLIC_FIREBASE_*` values are **optional**. If you leave the
  placeholders in place, social sign-in is disabled but **"Continue as Guest"
  (Demo Mode) works fully** — you can use both studios end to end.

To enable Google / GitHub sign-in: create a free Firebase project, enable the
Google and GitHub providers under **Authentication → Sign-in method**, then
copy the web-app SDK config values into `frontend/.env.local`.

---

## 4. Run it

### Easiest — one command

```bash
./start.sh        # macOS / Linux
.\start.ps1       # Windows PowerShell
```

This installs everything and starts both servers.

### Manual — two terminals

**Terminal 1 — backend:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open <http://localhost:3000>.

A quick health check: <http://localhost:8000/health> should return
`{"status":"ok",...}`, and <http://localhost:8000/health/ready> reports which
API keys it detected.

---

## 5. Using the app

1. Landing page → **Enter Aurelius**.
2. Sign in with Google/GitHub, or click **Continue as Guest**.
3. The **Hub** appears — pick a studio:
   - **Scriptorium** — type a topic, choose a format and depth, run the research.
   - **Atelier** — describe a startup idea and watch the 7-agent build stream live.
4. Atelier keeps a **Build History** at `/atelier/history`.

---

## 6. Production build

**Frontend:**
```bash
cd frontend
npm run build      # produces an optimized production build
npm run start      # serves it on port 3000
```

**Backend:**
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000   # no --reload in production
```

---

## 7. Deploying

The frontend and backend deploy independently.

### Frontend → Vercel (recommended)

1. Push the repo to GitHub and import it into Vercel.
2. Set the **Root Directory** to `frontend`.
3. Add environment variables (Project Settings → Environment Variables):
   - `NEXT_PUBLIC_API_URL` → your deployed backend URL
   - the `NEXT_PUBLIC_FIREBASE_*` values (if using social sign-in)
4. Deploy. Vercel auto-detects Next.js.

### Backend → Railway / Render

1. Create a new service from the same repo, **Root Directory** `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables from your `backend/.env`
   (`GROQ_API_KEY`, `TAVILY_API_KEY`, `WEBHOOK_SECRET`, optionally `GITHUB_TOKEN`).
5. Set `FRONTEND_URL` to your Vercel URL so CORS allows it.

> **SQLite note:** SQLite lives on the server's local disk. It works for a
> single backend instance. If you scale to multiple instances, point
> `DATABASE_URL` at a managed Postgres database instead — `backend/db/schema.sql`
> is Postgres-compatible.

After both are live, update the frontend's `NEXT_PUBLIC_API_URL` to the backend
URL and redeploy.

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| "Sign-in provider not configured" | Expected if Firebase isn't set up. Use **Continue as Guest**, or add Firebase keys to `frontend/.env.local`. |
| Scriptorium / Atelier returns a 503 | A required key is missing. Check `backend/.env` has `GROQ_API_KEY` and `TAVILY_API_KEY`, then restart the backend. Visit `/health/ready` to see what's detected. |
| Research returns a 502 | The web-search call failed — usually an invalid or rate-limited `TAVILY_API_KEY`. |
| Frontend can't reach the API | Confirm the backend is on port 8000 and `NEXT_PUBLIC_API_URL` matches. Restart `npm run dev` after changing `.env.local`. |
| CORS error in the browser console | Set `FRONTEND_URL` in `backend/.env` to the exact frontend origin, then restart the backend. |
| `npm run build` fails | Ensure Node.js is 18+. Delete `frontend/node_modules` and `.next`, then `npm install` again. |

---

## 9. What changed in the merge

This project is the unified successor to two standalone tools:

- The former **Multi-Agent Research Summary System** (a Streamlit app) was
  rebuilt as the native Next.js **Scriptorium** studio. It no longer needs a
  separate Streamlit process — it calls the shared FastAPI backend.
- The former **ForgeAI** startup builder became the **Atelier** studio,
  restyled into the shared Aurelius theme.

One frontend, one backend, one set of API keys, one design language.
