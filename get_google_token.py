"""Get a Google Calendar OAuth token for the agent's MCP credential.

Opens a browser for you to sign in with the Google account whose calendar the
agent should access, then writes the resulting tokens into .env so
setup_agent.py can store them in the Anthropic vault.

Prerequisite: client_secret.json in this folder (a "Desktop app" OAuth client
downloaded from Google Cloud Console). See README.md step 3.
"""

import json
import os
import sys
from pathlib import Path

from dotenv import load_dotenv, set_key
from google_auth_oauthlib.flow import InstalledAppFlow

ENV_FILE = Path(__file__).parent / ".env"
CLIENT_SECRET_FILE = Path(__file__).parent / "client_secret.json"

load_dotenv(ENV_FILE)

DEFAULT_SCOPE = "https://www.googleapis.com/auth/calendar.readonly"


def main() -> None:
    if not CLIENT_SECRET_FILE.exists():
        sys.exit(
            "client_secret.json not found.\n"
            "Download a 'Desktop app' OAuth client from Google Cloud Console\n"
            "(APIs & Services -> Credentials) and save it here as client_secret.json.\n"
            "See README.md step 3."
        )

    scope = os.environ.get("GOOGLE_CALENDAR_SCOPE", DEFAULT_SCOPE)
    flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_FILE), scopes=[scope])
    creds = flow.run_local_server(port=0)

    if not creds.refresh_token:
        sys.exit(
            "Google returned no refresh token. Remove this app's access at\n"
            "https://myaccount.google.com/permissions and run this script again."
        )

    client_config = json.loads(CLIENT_SECRET_FILE.read_text())["installed"]

    if not ENV_FILE.exists():
        ENV_FILE.write_text("")
    set_key(ENV_FILE, "GOOGLE_CLIENT_ID", client_config["client_id"])
    set_key(ENV_FILE, "GOOGLE_CLIENT_SECRET", client_config["client_secret"])
    set_key(ENV_FILE, "GOOGLE_ACCESS_TOKEN", creds.token)
    set_key(ENV_FILE, "GOOGLE_REFRESH_TOKEN", creds.refresh_token)
    set_key(ENV_FILE, "GOOGLE_TOKEN_EXPIRY", creds.expiry.strftime("%Y-%m-%dT%H:%M:%SZ"))
    set_key(ENV_FILE, "GOOGLE_CALENDAR_SCOPE", scope)

    print(f"Google tokens saved to {ENV_FILE.name}.")
    print("Next: python setup_agent.py")


if __name__ == "__main__":
    main()
