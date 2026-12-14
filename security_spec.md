# EVENTBRIDGE Security Specification

## 1. Data Invariants
1. **Immutable Account Track**: Once an `accountRegistry/{uid}` document is created (`individual` or `organization`), `accountType` can never be mutated by the client.
2. **Account Isolation**: Only `accountType == 'individual'` users may create public individual profiles or apply/register for events. Only `accountType == 'organization'` users may create organization profiles, publish events, or send invitations.
3. **Verification Integrity**: Organizations are always created with `verified: false` and `suspended: false`. Only a verified administrator (`isAdmin()`) may set `verified: true` or `suspended: true`.
4. **PII Isolation**: Private email addresses and phone numbers live strictly in `/users/{uid}/private/info` and `/organizations/{orgId}/private/info`, readable only by the owner or an admin.
5. **Draft Confidentiality**: Events with `status != 'published'` are readable only by their owning organization (`ownerUid == request.auth.uid`) or an admin.
6. **Participant-Only Messaging**: Only the two UIDs in `conversations/{id}.participantIds` may read the conversation or read/send messages in `/conversations/{id}/messages/{messageId}`.
7. **Terminal State Locking**: Terminal states (`Rejected`, `Withdrawn`, `Expired`, `Declined`, `Actioned`, `Dismissed`, `Approved`) cannot be overwritten by non-admin users.
8. **Deterministic Duplicate Prevention**: `attendeeRegistrations` use `{eventId}_{userId}` and `roleApplications` use `{roleId}_{applicantUid}` so duplicate creates fail atomically.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation (Account Track Flip)**: Individual updates `/accountRegistry/{uid}` to `{ accountType: "organization" }` -> MUST DENY.
2. **Self-Verification Spoof**: Organization creates `/organizations/{orgId}` with `{ verified: true }` -> MUST DENY.
3. **Shadow Ghost Field Injection**: User updates `/users/{uid}` with `{ displayName: "A", isAdmin: true }` -> MUST DENY via `hasOnly` + `affectedKeys().hasOnly()`.
4. **Unverified Email Admin Spoof**: Token claims admin email with `email_verified: false` -> MUST DENY.
5. **PII Cross-Read**: Signed-in user reads `/users/{otherUid}/private/info` -> MUST DENY.
6. **Draft Event Scraping**: Non-owner queries `events` without `where('status', '==', 'published')` -> MUST DENY via `allow list` resource check.
7. **Role Application Identity Spoofing**: User A creates `/roleApplications/{id}` with `applicantUid: userB` -> MUST DENY.
8. **Applicant Self-Acceptance**: Applicant updates `/roleApplications/{id}` to `{ status: "Accepted" }` -> MUST DENY (only org owner or admin can transition to Accepted/Shortlisted/Rejected).
9. **Terminal State Re-Open**: Applicant updates a `Withdrawn` or `Rejected` application back to `Pending` -> MUST DENY.
10. **Message Eavesdropping / Injection**: Third user reads or writes `/conversations/{convId}/messages/{msgId}` when not in `participantIds` -> MUST DENY.
11. **Client Timestamp Forgery**: Client creates event or message with backdated `createdAt` (`createdAt != request.time`) -> MUST DENY.
12. **Resource Exhaustion / ID Poisoning**: Client writes a 2KB document ID or 50KB description string -> MUST DENY via `isValidId()` and `.size()` checks.
