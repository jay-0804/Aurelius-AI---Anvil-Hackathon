# Aurelius AI

**Two AI studios under one roof.** Aurelius AI unifies two formerly separate
tools into a single, deploy-ready web application with one shared design
language, one backend, and one sign-in.

| Studio | What it does |
|---|---|
| **Scriptorium** | Research & synthesis desk. Give it any topic; a two-agent pipeline (Researcher → Writer) searches the live web and returns a structured, cited briefing in the format you choose. |
| **Atelier** | Idea-to-execution builder. Describe a startup idea; a seven-agent autonomous pipeline plans, researches, designs, architects, markets, and scaffolds it — streaming progress live. |

A public landing page presents both studios; after sign-in, a **Hub** lets the
user move between them freely.

---

## Architecture

```
aurelius-ai/
├── frontend/        Next.js 15 + React 19 + Tailwind  (the entire UI)
│   └── app/
│       ├── page.tsx          Public landing page
│       ├── auth/             Sign-in (Google · GitHub · Guest/Demo)
│       ├── hub/              Post-login studio picker
│       ├── scriptorium/      Research studio
│       └── atelier/          Builder studio  (+ /atelier/history)
│
├── backend/         FastAPI + SQLite  (one API serves both studios)
│   └── app/
│       ├── scriptorium/      Research pipeline (Researcher + Writer)
│       ├── agents/           Atelier's 7-agent pipeline
│       ├── workflows/        Atelier orchestration (LangGraph)
│       ├── tools/            Shared tools (Tavily search, GitHub, …)
│       └── llm.py            Shared LLM module (Groq by default)
│
├── start.sh / start.ps1      One-shot dev launchers
└── RUN.md                    Full setup & deployment guide
```

Both studios share the **same backend, the same LLM provider, and the same
search tool** — so you only configure one set of API keys.

- **Frontend** is a single Next.js app (no Streamlit, no second process).
- **Backend** is a single FastAPI app exposing `/api/scriptorium/*` and
  `/api/workflows/*`.
- **Database** is SQLite — created automatically, no Docker required.

---

## Quick start

> Prerequisites: **Node.js 18+** and **Python 3.10+**

```bash
# macOS / Linux
./start.sh
```
```powershell
# Windows
.\start.ps1
```

The script creates the Python venv, installs all dependencies, copies the
example env files, and launches both servers:

- Frontend → <http://localhost:3000>
- Backend  → <http://localhost:8000> (interactive API docs at `/docs`)

You still need to add two free API keys before the AI features work — see
**[RUN.md](./RUN.md)** for the 2-minute walkthrough.

---

## Required setup (short version)

1. **Get two free API keys:**
   - Groq — <https://console.groq.com/keys>
   - Tavily — <https://tavily.com>
2. Open `backend/.env` and paste them into `GROQ_API_KEY` and `TAVILY_API_KEY`.
3. (Optional) For Google/GitHub sign-in, add a Firebase config to
   `frontend/.env.local`. **If you skip this, "Continue as Guest" still works.**

Full details, deployment instructions, and troubleshooting are in **[RUN.md](./RUN.md)**.

---

## Design

A single restrained theme runs across both studios: a deep obsidian canvas,
a royal-gold primary accent, an amethyst secondary accent, glass surfaces, and
a Cormorant Garamond / Outfit type pairing — futuristic but classic, never loud.
Scriptorium leans gold; Atelier leans amethyst; everything else is shared.
