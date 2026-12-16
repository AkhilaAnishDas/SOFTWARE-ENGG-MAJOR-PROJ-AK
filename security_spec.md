# Security Specification — vidyut Firestore Rules

## 1. Data Invariants
1. **Default Deny**: Any unmatched path inside `/databases/{database}/documents` denies all reads and writes.
2. **Verified Identity**: All writes and personal reads require `request.auth != null && request.auth.token.email_verified == true`.
3. **Strict Owner Scoping & No PII Duplication**: `/users/{userId}` stores only non-PII UI preferences and workspace persona, strictly readable and writable only when `request.auth.uid == userId` (no `list` permission so users cannot enumerate other operators).
4. **Master Gate on Subcollections**: `/users/{userId}/savedSessions/{sessionId}` and `/users/{userId}/disputes/{disputeId}` require the parent `/users/{userId}` document to exist via `exists()` on create, and verify `ownerId == userId == request.auth.uid`.
5. **Immutable Identity & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation; `createdAt` and `updatedAt` must equal `request.time`.
6. **Terminal State Locking**: Once a `DisputeRecord` reaches `RESOLVED` or `REJECTED`, non-admin clients cannot mutate it; once a `SavedSessionRecord` reaches `COMPLETED` or `ABORTED`, non-admin clients cannot alter settled energy or amounts.
7. **Privilege Escalation Prevention**: Admin status is determined solely via `/admins/{uid}` (immutable to clients) or verified admin email (`akhilaanish8764@gmail.com` with `email_verified == true`), never from `workspacePersona` or client claims.

## 2. "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Creating `/users/userA` with `request.auth == null`.
2. **Unverified EmailSpoof**: Calling with `email: "akhilaanish8764@gmail.com"` and `email_verified: false`.
3. **UID Spoofing**: Authenticated as `userA`, creating `/users/userA` with `uid: "userB"`.
4. **Cross-User Profile Read**: Authenticated as `userA`, calling `get(/users/userB)`.
5. **Collection Enumeration**: Calling `list(/users)` as any non-admin signed-in user.
6. **Ghost / Shadow Field Injection**: Creating `/users/userA` with an unexpected field `isAdmin: true`.
7. **PII /Oversized String Poisoning**: Sending `displayName` of 5,000 characters on `/users/userA`.
8. **ID Poisoning**: Creating `/users/userA/disputes/..bad$id..` failing `^[a-zA-Z0-9_\-]+$`.
9. **Client Timestamp Forgery**: Creating a dispute with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time`.
10. **Orphan Subcollection Write**: Creating `/users/userA/savedSessions/ses-1` before `/users/userA` exists.
11. **Terminal State Bypass**: Updating a `RESOLVED` dispute back to `OPEN` as a non-admin owner.
12. **Immutable Owner Tampering**: Updating a dispute with `ownerId` changed from `userA` to `userB`.
