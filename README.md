# StadiumLens &#8212; See More. Understand More. Enjoy the Game.

StadiumLens is a local cricket companion for spectators who have a distant view of the ground. It combines a top-down field view, match events, and a cricket Q&A assistant so people can follow both the action and the tactics.

## The problem

From far-away seats, it can be difficult to identify where fielders are positioned or notice when the captain changes the field. Looking repeatedly at the stadium screen can also mean missing action on the field.

## The solution

StadiumLens brings a simulated match scoreboard, an interactive cricket field, a chronological timeline, and an AI Cricket Companion into one dashboard. An operator can update a player's position or add an event; those changes are saved in the local SQLite database and appear in the spectator view.

## Key features

- **Interactive cricket field:** 13 selectable markers for 11 fielders and 2 batters, player details, and indicators showing previous positions and movement trails.
- **Match dashboard:** a sample India vs Australia scoreboard and match details fetched from the backend.
- **Match timeline:** chronological match events loaded from SQLite through the API.
- **AI Cricket Companion:** asks Gemini cricket questions using the current match, player positions, and recent events as context. Answers distinguish stored match facts from possible tactical explanations.
- **Operator Panel:** updates player coordinates and creates match events through the API. Successful changes persist in SQLite and refresh the relevant spectator view.

All match content is labelled as simulated/sample data; this project does not connect to a live feed.

## Screenshots

Screenshots have not been captured yet. These relative paths are placeholders for images to add later:

- Dashboard: [placeholder — `docs/screenshots/dashboard.png`](docs/screenshots/dashboard.png)
- Interactive field: [placeholder — `docs/screenshots/field-view.png`](docs/screenshots/field-view.png)
- Operator controls: [placeholder — `docs/screenshots/operator-controls.png`](docs/screenshots/operator-controls.png)

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS, SVG |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Database | SQLite |
| AI | Google Gemini Developer API through Google's official `google-genai` Python SDK |

## System architecture

For dashboard data and operator changes:

```text
React frontend ── HTTP/JSON ──> FastAPI ── SQLAlchemy ──> SQLite
       ^                            |
       └──── refreshed API data ────┘
```

The AI question flow is:

```text
React Companion
  └─ POST /ai/ask ─> FastAPI
                       ├─ reads match, all players, and recent events from SQLite
                       ├─ builds structured match context
                       └─ sends the question and context to Gemini
                            └─ returns the generated answer and model to React
```

The Gemini key stays in the backend environment. The frontend calls only the FastAPI endpoint.

## Project structure

```text
Stadium_lens/
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── ai_service.py          # Gemini setup, prompt, response and error handling
│   ├── database.py            # SQLite engine and SQLAlchemy sessions
│   ├── initialize_db.py       # Creates tables and inserts missing sample records
│   ├── main.py                # FastAPI app and HTTP endpoints
│   ├── models.py              # SQLAlchemy Match, Player and MatchEvent models
│   ├── requirements.txt       # Python dependencies
│   ├── schemas.py             # Pydantic request/response validation
│   ├── seed_data.py           # Sample match, players and events
│   └── stadiumlens.db         # Local SQLite database (created/used at startup)
└── frontend/
    ├── .gitignore
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── README.md              # Original Vite starter documentation
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.jsx
        ├── assets/            # hero.png and starter SVG assets
        ├── components/        # Dashboard, field, timeline, chat and operator UI
        ├── data/              # Frontend sample/reference data
        ├── hooks/             # Shared API resource loading state
        ├── services/api.js    # Native fetch calls to FastAPI
        ├── index.css
        └── main.jsx
```

The `backend/venv`, `frontend/node_modules`, and `frontend/dist` directories are local generated folders and are not shown above. The SQLite file is stored at `backend/stadiumlens.db`; FastAPI creates its tables and seeds missing sample records when it starts.

## Run locally on Windows

### Prerequisites

- Python 3.10 or newer.
- Node.js and npm.
- A Gemini API key for the AI question feature. The rest of the local dashboard can be explored without a configured key, but AI requests need one.

### 1. Set up and start the backend

Open PowerShell in the project folder, then run:

```powershell
cd .\backend
if (-not (Test-Path .\venv)) { python -m venv venv }
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
if (-not (Test-Path .\.env)) { Copy-Item .env.example .env }
notepad .env
```

In `backend/.env`, set `GEMINI_API_KEY` to your own key. `GEMINI_MODEL` is optional; if it is unset, the backend uses `gemini-3.5-flash-lite`. Do not put the key in frontend files or commit it.

Start FastAPI from the same `backend` directory with the virtual environment active:

```powershell
uvicorn main:app --reload
```

On startup, FastAPI runs `initialize_database()`. It creates the SQLite tables and inserts sample records that are missing; no separate database initialization command is needed. Existing records are retained across restarts.

If PowerShell blocks virtual environment activation, you can allow scripts for the current terminal session only, then activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

### 2. Set up and start the frontend

Leave the backend running. Open a second PowerShell terminal in the project folder:

```powershell
cd .\frontend
npm install
npm run dev
```

The frontend API utility uses `http://127.0.0.1:8000` for the backend.

### Local URLs

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- FastAPI Swagger UI: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

## Environment variables

The backend reads its environment file from `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required by Gemini requests. Keep the value private and only in the backend environment. |
| `GEMINI_MODEL` | Optional Gemini model name. The backend default is `gemini-3.5-flash-lite`. |

`backend/.env.example` lists these variable names. Copy it to `.env` for local setup and replace the key placeholder locally; never copy a real key into this README or frontend code.

## API overview

These are the routes currently defined in `backend/main.py`:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Returns a simple success response. |
| `GET` | `/match` | Returns the current stored match scoreboard and innings information. |
| `GET` | `/players` | Returns all stored players, coordinates, and movement fields. |
| `PATCH` | `/players/{player_id}/position` | Updates a player's `x` and `y` coordinates; accepts X from 0–600 and Y from 0–720 and saves the previous coordinates. |
| `GET` | `/events` | Returns match events in chronological order. |
| `POST` | `/events` | Creates an event with `event_type`, `title`, `description`, and `over`. |
| `GET` | `/ai/status` | Reports whether Gemini is configured and the model name, without returning a key. |
| `POST` | `/ai/ask` | Accepts a `question` and returns an AI `answer` and `model`. |

Use Swagger UI at `/docs` to inspect request and response schemas and try the endpoints locally.

## How AI answers use match context

For each `POST /ai/ask` request, FastAPI loads the current match, every player and their current/previous coordinates, and up to ten recent events from SQLite. It assembles those database records into structured context and passes that context with the spectator's question to the Gemini service. The configured model generates a new answer for each request; the application does not use hardcoded answer text.

The instructions sent to Gemini identify the match as simulated, ask it to use stored values for match-specific facts, and distinguish confirmed database facts from plausible tactical explanations. Coordinates alone do not prove a captain's intent. The app does not store conversation history in the database.

## Sample data and limitations

The included India vs Australia match, player positions, and timeline events are simulated sample data. Operator changes are saved to the local SQLite database, but no external match feed supplies updates.

StadiumLens currently has no live match feed, computer vision, GPS-based tracking, automatic player tracking, or integration with real stadium systems. The field shows stored coordinates and operator changes only.

## Future possibilities

Possible future work could include a licensed live-score source, real-time field visualization, and additional spectator-focused match explanations. These are ideas only; they are not implemented in the current prototype.

## Security

- Store `GEMINI_API_KEY` in `backend/.env` only. Never put it in React code or responses.
- `backend/.gitignore` excludes `.env` and `.env.*`, while allowing the sanitized `.env.example` template.
- Keep credentials out of commits, screenshots, logs, and shared documentation. If a key is exposed, revoke it with its provider and replace it.
- This is a local prototype; the API does not implement user authentication.
