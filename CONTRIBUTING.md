# Contributing to NSI Games SDK

We welcome community contributions to starter templates, `modApi 4` procedural examples, documentation, and SDK RFCs.

## What Belongs Here

- Game and `modApi 4` starter templates (2D Canvas, Three.js, WebGL, Godot HTML5, custom engines)
- Procedural geometry, shader, and Web Audio helpers with zero external binary dependencies
- TypeScript definition improvements and schema clarifications
- Guides and AI Creator Skill improvements

## Requirements for Every Pull Request

1. **Zero-Network & Strict CSP Compliance:** Templates and mods must never use `fetch`, `WebSocket`, `XMLHttpRequest`, `eval`, `new Function`, or inline `<script>` / `onclick` handlers.
2. **Mandatory Creator Attribution:** All `modApi 4` templates and examples must include valid `license` (`attributionRequired: true`) and `attribution` metadata.
3. **Zero PII & Clean Metadata:** Never commit personal emails, local filesystem paths, API tokens, or image EXIF/metadata chunks.
4. **Validation Must Pass:** Run `npm test` locally and confirm all checks pass before opening a pull request.
