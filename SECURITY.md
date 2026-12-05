# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in the NSI Games SDK, runtime sandbox, desktop launcher, or web platform (`nsigames.com`), please report it privately before disclosing it publicly.

- **Email:** `support@nsigames.com`
- **GitHub:** Open a private Security Advisory on this repository.

Please include clear reproduction steps, affected component or version, and potential impact. We aim to acknowledge reports within 48 hours and provide a remediation timeline once verified.

## Scope & Rules

- **In Scope:** Sandbox escapes, CSP or origin bypasses, privilege escalation in `NSIGames` / `NSIGames.Player` / `nsi.exe`, manifest or mod validation bypasses, and authentication/API vulnerabilities on `nsigames.com`.
- **Out of Scope:** Denial-of-service or automated stress testing against live infrastructure, social engineering, or accessing other users' data.
- **Zero-Bypass Policy:** Never attempt to bypass mandatory human review, creator opt-out controls, or package signature verification on live services.
