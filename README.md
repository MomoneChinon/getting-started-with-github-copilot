# Campus Club Hub

**Campus Club Hub** is a lightweight university student club directory and activity registration web application. Students can browse weekly club sessions, filter by category or keyword, check real-time seat availability, and register with their campus email address.

## Features

- **Club Directory & Live Availability**: Displays each campus club with its category, description, weekly schedule, campus room location, capacity progress bar, and current participant roster.
- **Instant Filtering & Search**: Filter clubs by category (`Arts & Media`, `Technology`, `Sports`, `Humanities`) or search by club name, topic, or location.
- **One-Click Club Selection & Signup**: Pick any club directly from its card or dropdown menu and submit a registration through `POST /activities/{activity_name}/signup`.
- **Built-in Validation**: Prevents invalid email formats, duplicate registrations (case-insensitive), unknown clubs, and overbooking when a session reaches capacity.
- **Real-Time UI Sync**: Registration counts, open spots, and participant rosters update automatically right after a successful signup.

## Tech Stack

- **Backend**: Python 3, [FastAPI](https://fastapi.tiangolo.com/), [Uvicorn](https://www.uvicorn.org/)
- **Frontend**: Static HTML5, CSS3, and vanilla JavaScript (zero external CDN dependencies)
- **Testing**: Python `unittest` with FastAPI `TestClient` (`httpx`)

## Running Locally

### Prerequisites

- Python 3.10+

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Start the Development Server

From the repository root, run:

```bash
uvicorn src.app:app --reload
```

Or run the module directly:

```bash
python src/app.py
```

### 3. Open the Application

- **Web App**: http://127.0.0.1:8000 (automatically redirects to `/static/index.html`)
- **Interactive API Docs (Swagger UI)**: http://127.0.0.1:8000/docs
- **Health Check**: http://127.0.0.1:8000/health

## API Overview

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/` | Redirects to the static web portal (`/static/index.html`) |
| `GET` | `/health` | Returns `{"status": "ok"}` for health checks |
| `GET` | `/activities` | Returns all campus clubs with schedule, location, capacity, and participants |
| `POST` | `/activities/{activity_name}/signup?email=you@campus.edu` | Registers a student email for the specified club |

> **Note**: Activity rosters are stored in memory and reset to default sample clubs when the server restarts.

## Project Structure

```text
.
├── .devcontainer/
│   └── devcontainer.json   # Python dev container configuration
├── .vscode/
│   └── launch.json         # VS Code debug configuration for Uvicorn
├── src/
│   ├── README.md           # Backend API reference notes
│   ├── app.py              # FastAPI application and club signup endpoints
│   └── static/
│       ├── index.html      # Main portal markup
│       ├── styles.css      # Responsive styling and component layout
│       └── app.js          # Client-side fetching, filtering, and signup logic
├── tests/
│   └── test_app.py         # Automated API tests covering signup and edge cases
├── LICENSE                 # MIT License
├── pytest.ini              # Test runner path configuration
├── README.md               # Project overview and usage guide
└── requirements.txt        # Python dependencies
```

## Running Tests

```bash
python -m unittest discover -s tests -v
```

## License

This project is licensed under the [MIT License](LICENSE).
