"""
Campus Club Hub API

A FastAPI application that lets university students browse campus clubs
and sign up for club activities, with live seat availability.
"""
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
import os
from pathlib import Path

app = FastAPI(title="Campus Club Hub API",
              description="API for browsing university clubs and signing up for club activities")

# Mount the static files directory
current_dir = Path(__file__).parent
app.mount("/static", StaticFiles(directory=os.path.join(Path(__file__).parent,
          "static")), name="static")

# In-memory club activity database
activities = {
    "Photography Club": {
        "description": "Weekly photo walks around campus, portrait sessions and photo editing workshops for all levels",
        "schedule": "Saturdays, 2:00 PM - 4:00 PM",
        "max_participants": 25,
        "participants": ["alex@campus.edu", "mia@campus.edu"]
    },
    "Coding Club": {
        "description": "Build side projects together, practice algorithms and prepare for hackathons",
        "schedule": "Tuesdays and Thursdays, 7:00 PM - 9:00 PM",
        "max_participants": 30,
        "participants": ["leo@campus.edu", "nora@campus.edu"]
    },
    "Badminton Club": {
        "description": "Casual games and friendly tournaments for players of all skill levels",
        "schedule": "Mondays and Wednesdays, 6:00 PM - 8:00 PM",
        "max_participants": 20,
        "participants": ["sam@campus.edu", "ivy@campus.edu"]
    },
    "Debate Society": {
        "description": "Weekly debates on tech, campus life and current affairs, plus public speaking practice",
        "schedule": "Fridays, 7:00 PM - 9:00 PM",
        "max_participants": 16,
        "participants": ["omar@campus.edu"]
    }
}


@app.get("/")
def root():
    return RedirectResponse(url="/static/index.html")


@app.get("/activities")
def get_activities():
    return activities


@app.post("/activities/{activity_name}/signup")
def signup_for_activity(activity_name: str, email: str):
    """Sign up a student for a club activity"""
    # Validate activity exists
    if activity_name not in activities:
        raise HTTPException(status_code=404, detail="Activity not found")

    # Get the specific activity
    activity = activities[activity_name]

    # Reject duplicate signups and full activities
    if email in activity["participants"]:
        raise HTTPException(status_code=400, detail="Already signed up for this activity")
    if len(activity["participants"]) >= activity["max_participants"]:
        raise HTTPException(status_code=400, detail="Activity is full")

    # Add student
    activity["participants"].append(email)
    return {"message": f"Signed up {email} for {activity_name}"}
