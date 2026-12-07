---
name: nsigames-creator
description: AI-first workflow to build, test inside the NSI Games desktop app, validate, submit, and resolve review feedback for web games and modApi 4 mods on nsigames.com.
---

# NSI Games (`nsigames.com`) — AI Creator & Modder Skill

Use this skill whenever building, testing, submitting, or fixing a web game or `modApi 4` mod for NSI Games.

## Golden Rules

1. **Always test inside the NSI Games desktop app — never ask players to copy a localhost IP into a regular browser.**
   - Installing the NSI Games Windows app registers the native `nsi` command on `PATH` (zero Node.js required for validating, testing, playing, and publishing a built `./dist` bundle; Vite/TS game repos still use Node.js for their own build step).
   - Call `test_local_game` / `nsi test ./dist --wait-ms 3000 --screenshot ./preview.png` (CLI v1.0.3+) for automated isolated WebView2 verification, or `play_in_nsi_games` / `nsi play ./dist` so games and mods launch inside `NSIGames.Player.exe` under the real sandboxed origin and CSP.
   - Use `read_player_diagnostics` (or `nsi diagnostics`) if the player logs any CSP, 403/404, crash, or quarantine event, and `stop_player` (or `nsi stop`) to close lingering preview players.
   - On macOS/Linux/cloud environments, use the hosted MCP server (`https://nsigames.com/mcp`) and multipart `POST https://nsigames.com/v1/submit`.
2. **Never compromise game quality or SDK security.** Build complete gameplay, visual, and audio features inside the sandboxed API and CSP.
3. **Human review is mandatory.** Never attempt to bypass or auto-approve submissions. Check `submission_status` / `nsi status` and fix any reported issues locally before re-submitting.

## Testing Local Builds Safely From an AI Agent (Windows)

1. Build a self-contained `./dist` bundle with `index.html`, `manifest.json`, `cover.jpg`, and local relative asset paths (no external URLs or localhost servers).
2. Run `nsi validate ./dist` first and confirm `ok: true` with 0 errors.
3. On Windows, run `nsi` commands with host execution outside restricted sandboxes (`nsi.exe` is an MSIX `WindowsApps` alias).
4. Prefer `nsi test ./dist --wait-ms 3000 --screenshot ./preview.png` (or `test_local_game`) to run in an isolated temporary WebView2 profile, capture a PNG screenshot + JS/CSP/403/404 report, and auto-close.
5. When using `nsi play ./dist`, verify `nsi diagnostics` shows `nav-start allow https://<game-id>.game.alamr.invalid/index.html`, `serve <N> bytes index.html`, `nav-done True`, and zero CSP, 403/404, or `NullReferenceException` lines. If running on a hidden `exebox-*` desktop, use `nsi play ./dist --open-in-app` or `nsi stage ./dist --open` for visible desktop handoff, or close the hidden player via `nsi stop` and share `nsi play "<abs-path-to-dist>"` with the user.

## Quick Start & Authentication

- **Public SDK & Skill Mirror (GitHub):** `https://github.com/eckonode/nsigames-sdk`
- **Hosted MCP Server (Streamable HTTP):** `https://nsigames.com/mcp`
- **Hosted Workshop MCP:** `https://nsigames.com/v1/workshop/mcp`
- **Local Workspace MCP (stdio, built into Windows app):** `nsi mcp`
- **Auth for CLI:** `nsi login`
- **Auth for Hosted-MCP-Only Clients (`https://nsigames.com/mcp`):**
  1. Call MCP tool `start_device_auth` (returns `deviceCode`, `userCode`, and `verificationUrl`).
  2. Have the creator open `verificationUrl` (`https://nsigames.com/join?device=...`), redeem their Discord invite code on `/join` if new, and click **Approve**.
  3. Call `poll_device_auth` with `deviceCode` to receive `accessToken`, then pass `Authorization: Bearer <accessToken>` on `get_app_install_info`, `submit_game`, `submit_mod`, `list_my_submissions`, and `submission_status`.
- **Scripted HTTP Clients (RFC 9110 User-Agent):** When calling `https://nsigames.com/mcp` from Python `urllib` or custom HTTP scripts, send a descriptive `User-Agent` header (e.g. `User-Agent: NSIGames-MCP-Client/1.0`) instead of bare library defaults.

## Workflow A: Building & Shipping a Game

1. Inspect specs via `get_game_spec` (or `get_game_mod_contract` when making a game moddable).
2. Build with `index.html`, `manifest.json` (`alamr: 1`, `payments: false`), and `cover.png` / `cover.jpg` / `cover.webp`.
3. Test inside the desktop app: `nsi test ./dist --wait-ms 3000` / `nsi play ./dist` (or `test_local_game` / `play_in_nsi_games`).
4. Validate & publish:
   - Local: `nsi validate ./dist`, then `nsi publish ./dist` with an ownership attestation.
   - Hosted MCP: `validate_game` (platform spec is **200 MiB**; direct Worker uploads support up to **25 MiB compressed ZIP / 50 MiB uncompressed, 20 MiB per file**; for >15 MiB 3D bundles, send text/code files in `files` and binary `.glb`/`.png`/`.jpg`/`.ogg` assets as metadata in `assetSizes: [{ path, sizeBytes }]`), then `submit_game` or multipart `POST https://nsigames.com/v1/submit`.
5. Check review status: `nsi status` (or `submission_status`). If `rejected` or `changes_requested`, fix the reported issues, re-test, and re-submit.

## Workflow B: Building & Shipping a Mod (`modApi 4`)

1. Inspect the target game's contract via `get_game_mod_contract({ gameId })`.
2. Write `mod.json` (`modApi: 4`, explicit `license.preset`, explicit `attribution.modAuthor`) and `rules.ts` / `rules.js`.
3. Zero network APIs (`fetch`, `WebSocket`, `eval`, `Function`, `process`, `globalThis` are blocked).
4. Test alongside the game: `nsi play ./game-dist --mod ./my-mod`.
5. Validate & submit: `nsi validate ./my-mod`, then `nsi publish ./my-mod`.
