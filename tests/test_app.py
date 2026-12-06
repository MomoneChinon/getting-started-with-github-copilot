"""API tests for Campus Club Hub."""

import copy
import unittest

from fastapi.testclient import TestClient

from src import app as app_module


class CampusClubHubTests(unittest.TestCase):
    """Verify activity listing, static entry, and signup workflows."""

    def setUp(self) -> None:
        self._original_activities = copy.deepcopy(app_module.activities)
        self.client = TestClient(app_module.app)

    def tearDown(self) -> None:
        app_module.activities.clear()
        app_module.activities.update(copy.deepcopy(self._original_activities))

    def test_root_redirects_to_static_portal(self) -> None:
        response = self.client.get("/", follow_redirects=False)
        self.assertIn(response.status_code, (302, 307))
        self.assertEqual(response.headers["location"], "/static/index.html")

        page = self.client.get("/static/index.html")
        self.assertEqual(page.status_code, 200)
        self.assertIn("Campus Club Hub", page.text)

    def test_health_endpoint(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_get_activities_returns_clubs(self) -> None:
        response = self.client.get("/activities")
        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertGreaterEqual(len(data), 4)
        for club_name, details in data.items():
            self.assertIsInstance(club_name, str)
            for key in (
                "category",
                "description",
                "schedule",
                "location",
                "max_participants",
                "participants",
            ):
                self.assertIn(key, details)

    def test_signup_success_updates_roster(self) -> None:
        response = self.client.post(
            "/activities/Coding%20Club/signup",
            params={"email": "  New.Student@Campus.Edu  "},
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(
            payload["message"],
            "Signed up new.student@campus.edu for Coding Club",
        )

        activities = self.client.get("/activities").json()
        self.assertIn("new.student@campus.edu", activities["Coding Club"]["participants"])

    def test_signup_rejects_duplicate_email_case_insensitively(self) -> None:
        response = self.client.post(
            "/activities/Photography%20Club/signup",
            params={"email": "ALEX@campus.edu"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["detail"], "Already signed up for this activity")

    def test_signup_rejects_unknown_activity(self) -> None:
        response = self.client.post(
            "/activities/Unknown%20Club/signup",
            params={"email": "student@campus.edu"},
        )
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Activity not found")

    def test_signup_rejects_invalid_email(self) -> None:
        response = self.client.post(
            "/activities/Badminton%20Club/signup",
            params={"email": "not-an-email"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["detail"], "Please enter a valid email address")

    def test_signup_rejects_full_activity(self) -> None:
        app_module.activities["Debate Society"]["max_participants"] = len(
            app_module.activities["Debate Society"]["participants"]
        )
        response = self.client.post(
            "/activities/Debate%20Society/signup",
            params={"email": "latecomer@campus.edu"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["detail"], "Activity is full")


if __name__ == "__main__":
    unittest.main()
