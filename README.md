# Client Follow-Up Assistant — Runner

Everything you need to run the **Client Follow-Up Assistant** agent you created in the
[Claude Console](https://platform.claude.com) (agent ID `agent_01MtcMZ8bNAHmZ4NgSsGRqCU`)
against your real Google Calendar.

The agent itself (model, system prompt, Google Calendar MCP server) already lives in the
Console. What's in this repo is the plumbing the agent needs to actually run:

| Piece | Why it's needed | Script that creates it |
|---|---|---|
| **Environment** | Every session runs in a sandboxed container; the environment is its template | `setup_agent.py` (once) |
| **Vault + Google OAuth credential** | The MCP server URL on the agent carries **no auth**. Credentials live in a vault, matched to the MCP server by URL, and Anthropic auto-refreshes the token | `setup_agent.py` (once) |
| **Session runner** | Starts a session that references your agent, streams its replies, lets you chat | `followup.py` (every use) |

## One-time setup

### 1. Install dependencies

```sh
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Anthropic API key

Create an API key at [platform.claude.com → API keys](https://platform.claude.com), then:

```sh
cp .env.example .env
# edit .env and paste your key into ANTHROPIC_API_KEY
```

### 3. Google Calendar OAuth credentials

The Calendar MCP server authenticates with a Google **OAuth token** (not an API key):

1. Go to [Google Cloud Console](https://console.cloud.google.com) → create/select a project.
2. **APIs & Services → Library** → enable the **Google Calendar API**.
3. **APIs & Services → OAuth consent screen** → configure it (External is fine; add your
   own Google account as a test user).
4. **APIs & Services → Credentials → Create credentials → OAuth client ID** →
   application type **Desktop app**.
5. Download the JSON and save it in this folder as `client_secret.json`.

Then run the token helper — it opens a browser, you sign in with the Google account whose
calendar the agent should read, and it writes the tokens into `.env`:

```sh
python get_google_token.py
```

### 4. Create the environment + vault

```sh
python setup_agent.py
```

This creates (once) the environment and the vault, stores your Google OAuth credential in
the vault, and saves the resulting IDs to `agent_config.json`. Safe to re-run: it reuses
the existing environment/vault and just rotates the credential.

## Using the agent

```sh
# quick connectivity check — asks the agent to list your next few calendar events
python followup.py --check

# interactive chat
python followup.py
```

Example prompts once you're chatting:

- *"What client meetings do I have this week?"*
- *"I sent Danny a proposal after our meeting last Tuesday — draft a friendly follow-up
  asking if he has any questions."*
- *"Find every meeting in the last two weeks that mentions a proposal and list who I
  should follow up with."*

Each session prints a **trace URL** — open it to watch the agent's tool calls live in the
Console.

## Notes & troubleshooting

- **The agent drafts follow-ups; it doesn't send them.** It only has calendar access.
  If you want it to actually send emails, the next step is adding a Gmail MCP server to
  the agent in the Console and a matching credential to the vault — same pattern as the
  calendar.
- **Read-only by default.** The Google token is requested with the
  `calendar.readonly` scope. If the MCP server rejects it or you want the agent to
  create events, set `GOOGLE_CALENDAR_SCOPE=https://www.googleapis.com/auth/calendar`
  in `.env` and re-run `get_google_token.py` + `setup_agent.py`.
- **MCP auth errors don't block session creation** — they show up as `session.error`
  events while chatting. If you see one about the calendar server, your Google token is
  the first thing to check (`python get_google_token.py` again, then `setup_agent.py`
  to rotate the credential into the vault).
- Secrets (`.env`, `client_secret.json`) and `agent_config.json` are gitignored.
