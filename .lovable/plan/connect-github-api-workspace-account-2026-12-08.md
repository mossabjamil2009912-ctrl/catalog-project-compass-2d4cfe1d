# Connect GitHub API (workspace account)

Link one workspace-owned GitHub connection to this project, so the app's server code can use it.

## Steps
1. Check which GitHub connections exist in this new workspace.
2. Show the connect card so you can pick an existing GitHub connection or create a new one (one-click sign-in with GitHub).
3. Confirm the link worked and which access it has (repositories, profile, workflows).

## Technical details
- Connector: `github`, linked to the project (secrets synced as server-only env vars).
- Calls go through the connector gateway from server functions only; credentials never reach the browser.
- No app code changes in this step.
