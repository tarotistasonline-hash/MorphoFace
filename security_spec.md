# Security Specification — Morphoface Counters (Hardened)

## 1. Data Invariants
1. `stats/counters` is the only valid document in `/stats/{statId}`.
2. Every counter field (`visitorCount`, `creatorVisitsCount`, `sharesCount`, `creatorActionsCount`) must be a non-negative integer (`is int && >= 0`).
3. Public (unauthenticated) clients may ONLY:
   - Read `stats/counters` (`allow get`) and check individual `visit_sessions/{sessionId}` (`allow get`).
   - Atomically increment `visitorCount` by `+1` once per new valid `sessionId` (minimum length 12, `^[a-zA-Z0-9_-]+$`, `isCreator == false`) co-committed with `stats/counters`.
   - Atomically increment `sharesCount` by `+1`.
4. Public clients are strictly FORBIDDEN from:
   - Decreasing any counter (`visitorCount` or `sharesCount`).
   - Creating or updating `creatorVisitsCount`, `creatorActionsCount`, or `isCreator: true` sessions.
   - Listing or deleting any collection or document.
5. Creator Admin (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'tarotistasonline@gmail.com'`) is required for:
   - Recording `creatorVisitsCount` or `creatorActionsCount`.
   - Marking `visit_sessions/{sessionId}` with `isCreator: true`.
   - Retroactively excluding a public session (`visitorCount - 1`, `creatorVisitsCount + 1`).

## 2. Adversarial Payloads Blocked (Dirty Dozen)
1. Shadow key injection on `stats/counters`: `{ visitorCount: 1, ..., isAdmin: true }` -> DENIED (`hasOnly` check).
2. Arbitrary counter inflation: `{ visitorCount: 999999, ... }` -> DENIED (delta must be `+1`).
3. Public decrement / wipe of `visitorCount`: `{ visitorCount: 0, ... }` without `isCreatorAdmin()` -> DENIED.
4. Spoofed creator email with `email_verified: false` -> DENIED (`email_verified == true` check).
5. Different Google user trying creator actions (`attacker@gmail.com`) -> DENIED (`email == 'tarotistasonline@gmail.com'`).
6. Short brute-force session ID (`visit_sessions/abc`) -> DENIED (`sessionId.size() >= 12`).
7. Public user forging `visit_sessions/{id}` with `isCreator: true` -> DENIED (`isCreatorAdmin()` required).
8. Client-forged timestamp (`updatedAt` / `createdAt != request.time`) -> DENIED.
9. Wrong document ID in `/stats`: `stats/hacked` -> DENIED (`statId == 'counters'`).
10. Collection scraping via `list` on `/visit_sessions` or `/stats` -> DENIED (`allow list: if false`).
11. Creating `visit_sessions/{id}` without atomically updating `stats/counters` -> DENIED (`existsAfter` + `getAfter`).
12. Deleting any document -> DENIED (`allow delete: if false`).
