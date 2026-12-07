# NSI Games SDK

Public TypeScript definitions, manifest schemas, starter templates, and AI creator skill for building web games and `modApi 4` mods on **[NSI Games](https://nsigames.com)** (`nsigames.com`).

---

## Ecosystem Overview (Public SDK vs. Closed Core)

NSI Games uses an **open creator ecosystem** paired with a **closed, signed platform core**:

| Layer | Availability | Purpose |
| --- | --- | --- |
| **This Repository (`@nsigames/sdk`)** | Public (MIT License) | TypeScript definitions, JSON schemas, `modApi 4` license presets, starter templates, and AI Creator Skill |
| **NSI Games Desktop App & CLI (`nsi`)** | Public Signed Binaries ([Download](https://nsigames.com/download)) | WinUI 3 launcher, sandboxed WebView2 player (`NSIGames.Player`), and zero-Node `nsi` CLI |
| **Platform Backend & Review Pipeline** | Closed Source | Package signing, security checks, accounts, Discord community bridge, and mandatory human review |

---

## Quick Start

### 1. Install the NSI Games App (Includes `nsi` CLI)

Install the desktop app from **[nsigames.com/download](https://nsigames.com/download)** to register the native `nsi` CLI (no Node.js required):

```powershell
nsi login
nsi play ./templates/canvas2d-starter
nsi validate ./templates/canvas2d-starter
nsi publish ./templates/canvas2d-starter
```

To test a `modApi 4` mod inside the real sandboxed desktop player alongside a game:

```powershell
nsi play ./templates/canvas2d-starter --mod ./templates/mod-api-4-starter
nsi validate ./templates/mod-api-4-starter
nsi publish ./templates/mod-api-4-starter
```

### 2. Build With AI Agents (Skill Installer, MCP & `/skill.md`)

- **Install Skill via Agent Skills CLI:** `npx skills add eckonode/nsigames-sdk`
- **Install SDK + Skill Locally (Auditable Repo Script):**
  ```powershell
  git clone https://github.com/eckonode/nsigames-sdk.git
  powershell -ExecutionPolicy Bypass -File .\nsigames-sdk\scripts\install.ps1
  ```
  *(macOS/Linux: `sh ./nsigames-sdk/scripts/install.sh` — installs SDK files to `~/.nsigames/sdk` and adds `nsigames-creator` to `~/.claude/skills`, `~/.agents/skills`, and detected Cursor/Antigravity skill folders.)*
- **Creator Skill:** [`skill/SKILL.md`](./skill/SKILL.md) (raw GitHub: `https://raw.githubusercontent.com/eckonode/nsigames-sdk/main/skill/SKILL.md`, also on `https://nsigames.com/skill.md`)
- **Agent Index:** [`llms.txt`](./llms.txt)
- **Hosted MCP Server:** `https://nsigames.com/mcp` (supports `start_device_auth` + `poll_device_auth`)
- **Local Workspace MCP (stdio):** `nsi mcp`
- **Package Size Spec:** Up to **200 MiB** per game bundle (direct hosted MCP/Worker uploads support up to **25 MiB compressed ZIP / 50 MiB uncompressed, 20 MiB per file**).

---

## Repository Structure

```text
types/
  index.d.ts                 # Barrel TypeScript exports
  nsi-game-sdk.d.ts          # window.AlamR & GameManifest types
  mod-api-4.d.ts             # Zero-network modApi 4 runtime types
schemas/
  game-manifest.schema.json  # manifest.json schema (alamr: 1)
  mod-api-4.schema.json      # mod.json schema (modApi: 4)
  license-presets.json       # Nexus-style license presets with mandatory attribution
skill/
  SKILL.md                   # AI Creator & Modder workflow instructions
templates/
  canvas2d-starter/          # Playable zero-asset Canvas 2D starter game
  mod-api-4-starter/         # Procedural modApi 4 starter mod
scripts/
  verify.mjs                 # Schema, sandbox, and privacy/sanitary verification
```

---

## Security, Sandboxing & Creator Rights

- **Zero-Network Mod Sandbox:** `modApi 4` scripts execute inside isolated Web Workers with no DOM access and no network APIs (`fetch`, `WebSocket`, `XMLHttpRequest`, `eval`, and `Function` are blocked).
- **Mandatory Attribution & Granular Control:** Games opt in or out of modding per title. Every `modApi 4` mod requires explicit creator attribution (`attributionRequired: true`) and a Nexus-style license preset (`open-attribution`, `open-commercial`, `share-alike`, `modifications-only`, `parlor-closed`, or `custom`).
- **Mandatory Human Review:** All public game and mod submissions undergo automated security checks followed by human review before listing.
- **Vulnerability Reporting:** See [SECURITY.md](./SECURITY.md).

---

## Contributing

Community contributions to starter templates, procedural helpers, TypeScript definitions, and SDK RFCs are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) and run `npm test` before opening a pull request.

---

## Official Links

- **Storefront & Platform:** https://nsigames.com
- **Discord Community:** https://discord.gg/u5vGAePAXC
- **X (Twitter):** https://x.com/nsigames
- **Support & Security:** `support@nsigames.com`
