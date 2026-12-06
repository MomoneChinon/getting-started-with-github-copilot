# Campus Club Hub Backend (`src/`)

This directory contains the FastAPI service and the static web frontend served at `/static`.

## Local Launch

Run from the repository root:

```bash
uvicorn src.app:app --reload
```

Then visit:

- Web portal: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/` | Redirects to `/static/index.html` |
| `GET` | `/health` | Service health check |
| `GET` | `/activities` | Lists all clubs, schedules, locations, capacities, and enrolled emails |
| `POST` | `/activities/{activity_name}/signup?email=student@campus.edu` | Registers a student email for the target club |

## Data Model

Each entry in the in-memory `activities` dictionary uses the club name as its key and stores:

- `category`: Club category label (e.g., `Technology`, `Arts & Media`, `Sports`, `Humanities`)
- `description`: Short summary of weekly sessions
- `schedule`: Meeting days and time window
- `location`: Campus building and room
- `max_participants`: Maximum capacity for the session
- `participants`: List of enrolled student emails

Data is held in memory and resets whenever the server restarts.
