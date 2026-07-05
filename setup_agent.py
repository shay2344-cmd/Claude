"""One-time setup for the Client Follow-Up Assistant.

Creates the pieces your Console agent needs to run, and saves their IDs to
agent_config.json:

  1. An environment (the container template sessions run in).
  2. A vault holding your Google Calendar OAuth credential. Anthropic matches
     the credential to the agent's MCP server by URL and auto-refreshes the
     token using the refresh_token + Google's token endpoint.

Safe to re-run: reuses the existing environment/vault by name and rotates the
calendar credential with the latest tokens from .env.

Run get_google_token.py first so .env has your Google tokens.
"""

import json
import os
import sys
from pathlib import Path

import anthropic
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

CONFIG_FILE = Path(__file__).parent / "agent_config.json"
ENVIRONMENT_NAME = "client-followup-env"
VAULT_NAME = "Google Calendar credentials"
CREDENTIAL_NAME = "Google Calendar OAuth"
GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"


def require_env(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        sys.exit(f"{name} is not set in .env — see README.md.")
    return value


def get_or_create_environment(client: anthropic.Anthropic) -> str:
    for env in client.beta.environments.list():
        if env.name == ENVIRONMENT_NAME:
            print(f"Reusing environment {env.id}")
            return env.id
    env = client.beta.environments.create(
        name=ENVIRONMENT_NAME,
        config={"type": "cloud", "networking": {"type": "unrestricted"}},
    )
    print(f"Created environment {env.id}")
    return env.id


def get_or_create_vault(client: anthropic.Anthropic) -> str:
    for vault in client.beta.vaults.list():
        if vault.display_name == VAULT_NAME:
            print(f"Reusing vault {vault.id}")
            return vault.id
    vault = client.beta.vaults.create(display_name=VAULT_NAME)
    print(f"Created vault {vault.id}")
    return vault.id


def store_calendar_credential(client: anthropic.Anthropic, vault_id: str) -> None:
    """Store (or rotate) the Google OAuth credential for the calendar MCP server."""
    mcp_url = require_env("CALENDAR_MCP_URL")
    auth = {
        "type": "mcp_oauth",
        "mcp_server_url": mcp_url,
        "access_token": require_env("GOOGLE_ACCESS_TOKEN"),
        "expires_at": require_env("GOOGLE_TOKEN_EXPIRY"),
        "refresh": {
            "token_endpoint": GOOGLE_TOKEN_ENDPOINT,
            "client_id": require_env("GOOGLE_CLIENT_ID"),
            "scope": require_env("GOOGLE_CALENDAR_SCOPE"),
            "refresh_token": require_env("GOOGLE_REFRESH_TOKEN"),
            "token_endpoint_auth": {
                "type": "client_secret_post",
                "client_secret": require_env("GOOGLE_CLIENT_SECRET"),
            },
        },
    }

    # mcp_server_url must be unique per vault, so rotate the existing credential
    # if one already points at this server.
    existing = None
    for cred in client.beta.vaults.credentials.list(vault_id=vault_id):
        if cred.display_name == CREDENTIAL_NAME:
            existing = cred
            break

    if existing is not None:
        rotate_auth = {
            "type": "mcp_oauth",
            "access_token": auth["access_token"],
            "expires_at": auth["expires_at"],
            "refresh": {"refresh_token": auth["refresh"]["refresh_token"]},
        }
        client.beta.vaults.credentials.update(existing.id, vault_id=vault_id, auth=rotate_auth)
        print(f"Rotated credential {existing.id}")
    else:
        cred = client.beta.vaults.credentials.create(
            vault_id=vault_id, display_name=CREDENTIAL_NAME, auth=auth
        )
        print(f"Stored credential {cred.id} for {mcp_url}")


def main() -> None:
    require_env("ANTHROPIC_API_KEY")
    agent_id = require_env("AGENT_ID")
    client = anthropic.Anthropic()

    environment_id = get_or_create_environment(client)
    vault_id = get_or_create_vault(client)
    store_calendar_credential(client, vault_id)

    config = {"agent_id": agent_id, "environment_id": environment_id, "vault_id": vault_id}
    CONFIG_FILE.write_text(json.dumps(config, indent=2) + "\n")
    print(f"\nSaved IDs to {CONFIG_FILE.name}:")
    print(json.dumps(config, indent=2))
    print("\nSetup complete. Try: python followup.py --check")


if __name__ == "__main__":
    main()
