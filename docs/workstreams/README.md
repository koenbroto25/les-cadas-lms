# LES CADAS LMS — Parallel workstream register

**Integration branch:** `main` only. **Baseline CI:** #1026 PASS on `ce665eaac869c5204a98dea1406ccb5ab4996494`.  
**Integration accountable:** repository maintainer. Each lane owns only its named scope; changes are integrated serially into main after targeted checks.

| Lane | Accountable workstream | Charter | Primary acceptance |
|---|---|---|---|
| B1 | Owner/Admin workflows | [B1](B1-OWNER-ADMIN.md) | role separation, journey states, denial and navigation tests |
| B2 | Tutor/Student learning | [B2](B2-TUTOR-STUDENT.md) | mocked vertical journey, class scope, publish and xAPI invariants |
| B3 | Guardian lifecycle | [B3](B3-GUARDIAN.md) | one-time invitation, linked-child isolation, revoke/expiry |
| B4 | API contracts/traceability | [B4](B4-API-TRACEABILITY.md) | 65-route inventory, schemas, route-to-policy/test links |
| B5 | Backend/Finance | [B5](B5-BACKEND-FINANCE.md) | service boundaries, idempotency and separately labelled PostgreSQL proof |
| B6 | Backup/recovery | [B6](B6-BACKUP-RECOVERY.md) | reproducible manifest and approved restore rehearsal |
| B7 | UX/accessibility | [B7](B7-UX-ACCESSIBILITY.md) | automated axe, keyboard/reflow, human review checklist |

## Execution protocol
1. A0 CI recovery is the serial gate; CI #1026 passed on its exact SHA. The expired-session browser test passed in this run, so no speculative test weakening or code change is justified.
2. Lanes may audit and prepare isolated file changes in parallel, but commits to the single `main` branch are serialized to avoid lost updates and CI cancellation.
3. Before each integration: fetch latest main, inspect changed-file overlap, run lane-targeted tests, then commit.
4. After all integrations: run full CI on the final SHA and update this register, roadmap and full audit with exact evidence.
5. External approvals remain blockers. No deployment, Production migration/write, account provisioning, extra database/branch, snapshot deletion or restore is implied.

## Evidence labels
- **CI/mock:** deterministic unit/browser/fixture tests; not live PostgreSQL or real-user proof.
- **Source audit:** code and documentation inspection; not deployed runtime evidence.
- **Live Production read-only:** catalog/function observations only; not populated-data RLS proof.
- **External/manual:** operator approval, real accounts, H5P isolated origin, manual assistive-technology review and restore rehearsal.
