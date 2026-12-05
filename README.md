# dingkwang-site

Personal homepage with an embedded AI chatbot powered by the Claude Agent SDK.

Live: https://dingkwang-site.fly.dev

## Architecture

```
Frontend (Next.js)            Backend (FastAPI)
Fly.io: dingkwang-site        Fly.io: dingkwang-backend
     │                              │
     │   POST /api/chat (SSE)       │
     │ ────────────────────────────>│
     │ <────────────────────────────│  Claude Agent SDK
     │   data: {type, content}      │  + in-process MCP tools
```

- **Frontend**: Next.js + Tailwind CSS. Homepage sections are server components; the chat panel is a client component.
- **Backend**: FastAPI + `claude-agent-sdk`. Streams responses over SSE and exposes profile/project/resume lookups as MCP tools.

## Editing content

All profile content (title, summary, links, projects, tech stack) lives in one file:

```
content/profile.json
```

After editing it, copy it into both build contexts (Fly builds `frontend/` and `backend/` separately):

```bash
python3 scripts/sync_content.py          # writes frontend/content/ and backend/data/
python3 scripts/sync_content.py --check  # fails if a copy is stale
```

The long-form resume the chatbot uses is `backend/data/resume.md`.

## Project Structure

```
dingkwang-site/
├── content/profile.json      # single source of profile content
├── scripts/sync_content.py   # copies profile.json into frontend/ and backend/
├── frontend/                 # Next.js app (App Router)
│   ├── app/                  # / and /chat
│   ├── components/           # Hero, Projects, TechStack, ChatBot, ChatThread, ...
│   └── lib/                  # profile loader, useChat hook
├── backend/                  # FastAPI app
│   ├── app/routers/chat.py   # SSE streaming endpoint
│   ├── app/agent/            # MCP tools and system prompt
│   ├── app/middleware/       # per-IP rate limiting
│   └── data/                 # profile.json (synced) + resume.md
├── docker-compose.yml
└── deploy-fly.sh
```

## Local Development

Prerequisites: Python 3.11+, Node.js 18+, an Anthropic API key. Docker is optional.

```bash
cp backend/.env.example backend/.env   # set ANTHROPIC_API_KEY
docker compose up                      # backend :8000, frontend :3000
```

Or without Docker:

```bash
cd backend && uv pip install -e . && uvicorn app.main:app --port 8000
cd frontend && npm install && npm run dev
```

Open http://localhost:3000

## Deployment (Fly.io)

See [FLY_DEPLOY.md](FLY_DEPLOY.md). Short version:

```bash
fly secrets set ANTHROPIC_API_KEY=... -a dingkwang-backend   # first time only
./deploy-fly.sh
```

## Environment Variables

| Variable | Location | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Backend (Fly secret) | Anthropic API key |
| `ALLOWED_ORIGINS` | Backend (`fly.toml`) | Comma-separated CORS origins |
| `RATE_LIMIT_PER_MINUTE` | Backend | Requests per client IP per minute (default 10) |
| `MAX_MESSAGE_LENGTH` | Backend | Max characters per chat message (default 2000) |
| `MODEL_NAME` | Backend | Claude model; empty uses the SDK default |
| `NEXT_PUBLIC_API_URL` | Frontend (build arg in `fly.toml`) | Backend URL |
