"""Chat with your Client Follow-Up Assistant.

Starts a session that references the agent you built in the Claude Console,
attaches the vault with your Google Calendar credential, and streams the
agent's replies to the terminal.

Usage:
    python followup.py            # interactive chat
    python followup.py --check    # one-turn calendar connectivity test

Run setup_agent.py once before first use.
"""

import json
import sys
from pathlib import Path

import anthropic
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

CONFIG_FILE = Path(__file__).parent / "agent_config.json"

CHECK_PROMPT = (
    "Connectivity check: confirm you can reach my Google Calendar and list my "
    "next 2-3 upcoming events (title, date, attendees). Don't do anything else."
)


def load_config() -> dict:
    if not CONFIG_FILE.exists():
        sys.exit("agent_config.json not found — run `python setup_agent.py` first.")
    return json.loads(CONFIG_FILE.read_text())


def create_session(client: anthropic.Anthropic, config: dict):
    session = client.beta.sessions.create(
        agent=config["agent_id"],
        environment_id=config["environment_id"],
        vault_ids=[config["vault_id"]],
        title="Client follow-up chat",
    )
    print(f"Session: {session.id}")
    print(f"Watch live: https://platform.claude.com/workspaces/default/sessions/{session.id}\n")
    return session


def run_turn(client: anthropic.Anthropic, session_id: str, text: str) -> bool:
    """Send one message and stream the reply. Returns False if the session died."""
    # Open the stream before sending so no events are missed.
    with client.beta.sessions.events.stream(session_id=session_id) as stream:
        client.beta.sessions.events.send(
            session_id=session_id,
            events=[{"type": "user.message", "content": [{"type": "text", "text": text}]}],
        )
        for event in stream:
            if event.type == "agent.message":
                for block in event.content:
                    if block.type == "text":
                        print(block.text, end="", flush=True)
                print()
            elif event.type == "agent.mcp_tool_use":
                print(f"  [calendar: {event.name}]", flush=True)
            elif event.type == "agent.tool_use":
                print(f"  [tool: {event.name}]", flush=True)
            elif event.type == "session.error":
                message = getattr(getattr(event, "error", None), "message", "unknown error")
                print(f"\n[session error: {message}]")
                print("If this mentions the calendar MCP server, refresh your Google")
                print("token: python get_google_token.py && python setup_agent.py")
            elif event.type == "session.status_idle":
                stop_reason = getattr(event, "stop_reason", None)
                if stop_reason is not None and getattr(stop_reason, "type", "") == "requires_action":
                    # Waiting on something other than a user message (e.g. a tool
                    # confirmation). This agent's tools are always_allow, so just
                    # keep listening.
                    continue
                return True
            elif event.type == "session.status_terminated":
                print("\n[session terminated]")
                return False
    return True


def main() -> None:
    config = load_config()
    client = anthropic.Anthropic()
    session = create_session(client, config)

    if "--check" in sys.argv:
        print("Running calendar connectivity check...\n")
        run_turn(client, session.id, CHECK_PROMPT)
        return

    print("Chat with your follow-up assistant (Ctrl+C or 'quit' to exit).")
    print("Tip: start with 'What client meetings do I have this week?'\n")
    while True:
        try:
            text = input("you> ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if not text:
            continue
        if text.lower() in {"quit", "exit"}:
            break
        if not run_turn(client, session.id, text):
            break

    # Sessions are per-run and disposable; archive to free resources.
    try:
        client.beta.sessions.archive(session_id=session.id)
    except anthropic.APIError:
        pass


if __name__ == "__main__":
    main()
