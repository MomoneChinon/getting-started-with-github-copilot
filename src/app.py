"""
Campus Club Hub API

FastAPI backend powering the university student club directory and
activity signup portal with real-time seat availability.
"""

from pathlib import Path
import re

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="Campus Club Hub API",
    description="API for browsing university clubs and signing up for campus activities.",
    version="1.0.0",
)

STATIC_DIR = Path(__file__).resolve().parent / "static"
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# In-memory club activity catalog
activities: dict[str, dict] = {
    "Photography Club": {
        "category": "Arts & Media",
        "description": (
            "Weekly golden-hour photo walks around campus, portrait lighting labs, "
            "and Lightroom editing sessions open to all cameras and skill levels."
        ),
        "schedule": "Saturdays, 2:00 PM - 4:00 PM",
        "location": "Student Union, Room 204",
        "max_participants": 25,
        "participants": ["alex@campus.edu", "mia@campus.edu"],
    },
    "Coding Club": {
        "category": "Technology",
        "description": (
            "Collaborative open-source sprints, technical interview workshops, "
            "and weekend hackathon teams building real campus tools."
        ),
        "schedule": "Tuesdays & Thursdays, 7:00 PM - 9:00 PM",
        "location": "Engineering Hall, Lab 3B",
        "max_participants": 30,
        "participants": ["leo@campus.edu", "nora@campus.edu"],
    },
    "Badminton Club": {
        "category": "Sports",
        "description": (
            "Open-court doubles rallies, footwork drills, and friendly inter-faculty "
            "ladders with spare rackets available for newcomers."
        ),
        "schedule": "Mondays & Wednesdays, 6:00 PM - 8:00 PM",
        "location": "Campus Recreation Center, Court 2",
        "max_participants": 20,
        "participants": ["sam@campus.edu", "ivy@campus.edu"],
    },
    "Debate Society": {
        "category": "Humanities",
        "description": (
            "Structured parliamentary debates on technology policy, ethics, and "
            "current affairs, paired with weekly public speaking feedback."
        ),
        "schedule": "Fridays, 7:00 PM - 9:00 PM",
        "location": "Liberal Arts Hall, Room 102",
        "max_participants": 16,
        "participants": ["omar@campus.edu"],
    },
}


@app.get("/", include_in_schema=False)
def root() -> RedirectResponse:
    """Redirect the root URL to the web application."""
    return RedirectResponse(url="/static/index.html")


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}


@app.get("/activities")
def get_activities() -> dict[str, dict]:
    """Return all available campus club activities and current rosters."""
    return activities


@app.post("/activities/{activity_name}/signup")
def signup_for_activity(activity_name: str, email: str) -> dict[str, object]:
    """Sign up a student for a campus club activity."""
    if activity_name not in activities:
        raise HTTPException(status_code=404, detail="Activity not found")

    normalized_email = email.strip().lower()
    if not EMAIL_PATTERN.match(normalized_email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address",
        )

    activity = activities[activity_name]
    existing_emails = {member.strip().lower() for member in activity["participants"]}

    if normalized_email in existing_emails:
        raise HTTPException(
            status_code=400,
            detail="Already signed up for this activity",
        )

    if len(activity["participants"]) >= activity["max_participants"]:
        raise HTTPException(status_code=400, detail="Activity is full")

    activity["participants"].append(normalized_email)
    spots_left = activity["max_participants"] - len(activity["participants"])

    return {
        "message": f"Signed up {normalized_email} for {activity_name}",
        "activity": activity_name,
        "email": normalized_email,
        "spots_left": spots_left,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("src.app:app", host="127.0.0.1", port=8000, reload=True)
