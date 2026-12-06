---
name: nsigames-creator
description: AI-first workflow to build, test inside the NSI Games desktop app, validate, submit, and resolve review feedback for web games and modApi 4 mods on nsigames.com.
---

# NSI Games (`nsigames.com`) — AI Creator & Modder Skill

Use this skill whenever building, testing, submitting, or fixing a web game or `modApi 4` mod for NSI Games.

## Golden Rules

1. **Always test inside the NSI Games desktop app — never ask players to copy a localhost IP into a regular browser.**
   - Installing the NSI Games Windows app registers the native `nsi` command on `PATH` (zero Node.js required).
   - Call `test_local_game` / `nsi test ./dist --wait-ms 3000 --screenshot ./preview.png` (CLI v1.0.3+) for automated isolated WebView2 verification, or `play_in_nsi_games` / `nsi play ./dist` so games and mods launch inside `NSIGames.Player.exe` under the real sandboxed origin and CSP.
   - Use `read_player_diagnostics` (or `nsi diagnostics`) if the player logs any CSP, 403/404, crash, or quarantine event, and `stop_player` (or `nsi stop`) to close lingering preview players.
2. **Never compromise game quality or SDK security.** Build complete gameplay, visual, and audio features inside the sandboxed API and CSP.
3. **Human review is mandatory.** Never attempt to bypass or auto-approve submissions. Check `submission_status` / `nsi status` and fix any reported issues locally before re-submitting.

## Testing Local Builds Safely From an AI Agent (Windows)

1. Build a self-contained `./dist` bundle with `index.html`, `manifest.json`, `cover.jpg`, and local relative asset paths (no external URLs or localhost servers).
2. Run `nsi validate ./dist` first and confirm `ok: true` with 0 errors.
3. On Windows, run `nsi` commands with host execution outside restricted sandboxes (`nsi.exe` is an MSIX `WindowsApps` alias).
4. Prefer `nsi test ./dist --wait-ms 3000 --screenshot ./preview.png` (or `test_local_game`) to run in an isolated temporary WebView2 profile, capture a PNG screenshot + JS/CSP/403/404 report, and auto-close.
5. When using `nsi play ./dist`, verify `nsi diagnostics` shows `nav-start allow https://<game-id>.game.alamr.invalid/index.html`, `serve <N> bytes index.html`, `nav-done True`, and zero CSP, 403/404, or `NullReferenceException` lines. If running on a hidden `exebox-*` desktop, use `nsi play ./dist --open-in-app` or `nsi stage ./dist --open` for visible desktop handoff, or close the hidden player via `nsi stop` and share `nsi play "<abs-path-to-dist>"` with the user.

## Quick Start

- **Hosted MCP Server (Streamable HTTP):** `https://nsigames.com/mcp`
- **Hosted Workshop MCP:** `https://nsigames.com/v1/workshop/mcp`
- **Local Workspace MCP (stdio, built into Windows app):** `nsi mcp`
- **Device Auth:** `nsi login`

## Workflow A: Building & Shipping a Game

1. Inspect specs via `get_game_spec` (or `get_game_mod_contract` when making a game moddable).
2. Build with `index.html`, `manifest.json` (`alamr: 1`, `payments: false`), and `cover.png` / `cover.jpg` / `cover.webp`.
3. Test inside the desktop app: `nsi play ./dist` (or `play_in_nsi_games`).
4. Validate & publish: `nsi validate ./dist`, then `nsi publish ./dist` with an ownership attestation.
5. Check review status: `nsi status` (or `submission_status`). If `rejected` or `changes_requested`, fix the reported issues, re-test, and re-submit.

## Workflow B: Building & Shipping a Mod (`modApi 4`)

1. Inspect the target game's contract via `get_game_mod_contract({ gameId })`.
2. Write `mod.json` (`modApi: 4`, explicit `license.preset`, explicit `attribution.modAuthor`) and `rules.ts` / `rules.js`.
3. Zero network APIs (`fetch`, `WebSocket`, `eval`, `Function`, `process`, `globalThis` are blocked).
4. Test alongside the game: `nsi play ./game-dist --mod ./my-mod`.
5. Validate & submit: `nsi validate ./my-mod`, then `nsi publish ./my-mod`.
