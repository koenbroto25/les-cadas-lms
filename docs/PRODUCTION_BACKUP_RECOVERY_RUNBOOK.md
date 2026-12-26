# LES CADAS LMS — Production Backup and Recovery Runbook

Updated: 2026-12-27
Target: Neon project orange-sea-38609437, database les_cadas_lms, sole default branch main.

## Current verified state
- One Neon branch exists: main (br-dawn-bird-bi6yp89z).
- One manual snapshot exists: snap-raspy-mouse-bizsbaiw, named pre-migrations-009-014-2026-12-27. It predates migration 015 and subsequent P0/P1 work.
- Snapshot schedule query returned an empty schedule.
- A new snapshot attempt on 2026-12-27 was rejected by Neon with snapshots limit exceeded. The existing pre-migration snapshot was not deleted or replaced.
- No automated snapshot schedule or logical dump has been proven in this session.

## Logical backup (Windows PowerShell)
Prerequisites: PostgreSQL client tools pg_dump and pg_restore; DATABASE_URL supplied securely to the current PowerShell process. Never put the connection string in Git, a command argument, terminal transcript, or chat.

From the repository root, load the secret from the approved password manager into the process environment, then run:

    ./scripts/backup-neon.ps1

The script expects DATABASE_URL to be present in the process environment. It writes a PostgreSQL custom-format dump, a TOC listing, and a SHA-256 manifest. It does not print the URL. Keep output outside Git and store it encrypted in an approved separate backup location.

Archive validation uses pg_restore --list; this proves the archive is readable, not that a restore succeeds.

## Restore policy and drill boundary
A full restore drill requires a separate writable target. The project operating rule prohibits creating another Neon branch/database, and CI must not provision an alternate database. Restoring over the only Production main would be destructive and is not authorized by this runbook. Therefore a full restore drill is BLOCKED until the operator explicitly approves a controlled recovery procedure and target. Do not run pg_restore against Production as a test.

## Recovery decision sequence
1. Stop application writes and record the incident window.
2. Preserve the current Production state and existing snapshot.
3. Confirm the desired recovery point with the operator.
4. Obtain explicit approval for the exact restore target and replacement operation.
5. Restore only under the approved procedure; verify schema migration ledger, RLS/policies/grants, role access, row counts and application health.
6. Re-open writes only after Owner approval and documented reconciliation.

## P0 acceptance
- [x] Existing snapshot inventory checked.
- [x] Snapshot schedule checked (none configured).
- [x] Logical backup script added with archive TOC and SHA-256 verification.
- [ ] Execute logical dump using operator-managed Production credentials.
- [ ] Store backup encrypted outside repository and verify retention.
- [ ] Full restore drill — blocked by single-branch policy and absence of an approved restore target.

Disposition: backup implementation is prepared, but P0 backup/recovery is not complete until an actual logical dump is created and a restore drill is authorized and evidenced.