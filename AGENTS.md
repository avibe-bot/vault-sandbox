# Vault sandbox repository

This repository owns the protected-Vault browser runtime and immutable static
releases on `sandbox.avibe.bot`. The RP ID and existing encrypted records must
remain stable. The Avibe parent owns the locally packaged trust pin.

- `README.md`: runtime and v2 protocol surface.
- `docs/integrity.md`: canonical integrity invariants, reproducible snapshot
  procedure, retained-version/legacy policy, threat residuals and rollout gates.
- `src/fixtures/README.md`: public cryptographic vector provenance.
- `docs/bitcoin-acceptance.md`: isolated Bitcoin acceptance evidence.

Use `pr-delivery-loop` for implementation. A sandbox `main` merge only stages a
Production deployment; promoting it to `sandbox.avibe.bot` is a separate
owner-approved step (`docs/integrity.md`, Rollout). Preview CI or a merge is not
authorization to promote, publish a pin or operate real Vault keys.

Fixed promotion order after a reviewed PR merges to `main`:
1. `node scripts/promote.mjs proof [--pin <avibe-pin.json>]` (read-only; CI
   also runs `staged-proof.yml` automatically on each staged Production build).
2. `node scripts/promote.mjs request` (verifies proof + zero pending
   signing/Bitcoin requests first, then raises the single Vault Passkey fetch;
   owner approves anywhere, any time; pass operational IDs via env vars from
   the private runbook, never commit them).
3. `node scripts/promote.mjs readback [--pin <avibe-pin.json>]` (verifies the
   new path, every earlier retained build, frozen root and AASA on
   `sandbox.avibe.bot`).
4. Notify the Avibe PR that pins the promoted build.

Published `retained/` bytes are append-only. Use the explicit release tools,
never deployed bytes as the source of trust. Run focused tests and `npm run build`
(two deterministic builds plus snapshot verification); CI also protects retention
and reproduces the frozen legacy root. Do not introduce query-selected versioned
loader URLs, dynamic executable edges, permissive integrity switches or mutable
release fallbacks.
