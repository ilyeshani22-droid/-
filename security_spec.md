# Security Specification - Smart Child Health Notebook

## Data Invariants
1. A user can only access their own profile and sub-collections (growth, vaccinations, consultations, appointments).
2. The `userId` in the path must match the authenticated user's `uid`.
3. Critical fields like `id` and `childId` must be immutable or match predictable values.
4. Global collections are read-only for all authenticated users but write-restricted to admins.
5. Growth records must have valid numerical values for weight and height.
6. Vaccination status must be one of the predefined values.

## The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Identity Spoofing**: User A attempts to read User B's profile at `/users/userB_id`.
2. **Path Poisoning**: User A attempts to create a growth record with a malicious ID containing 1KB of junk.
3. **Privilege Escalation**: User A attempts to update their own profile with `role: "admin"`.
4. **Relational Sync Break**: User A attempts to create an appointment for a `childId` that doesn't exist.
5. **PII Leak**: An unauthenticated user attempts to list all users at `/users`.
6. **Data Injection**: User A attempts to save a growth record with `weight: "one hundred kg"` (wrong type).
7. **Shadow Update**: User A attempts to update a consultation with a hidden field `isVerified: true`.
8. **Resource Exhaustion**: User A attempts to upload an array of 10,000 tags in a notes field.
9. **Terminating State Bypass**: User A attempts to change an appointment status from `confirmed` back to `pending`.
10. **Timestamp Spoofing**: User A attempts to set a manual `createdAt` date in the past.
11. **Cross-User Write**: User A attempts to write a consultation log into User B's sub-collection.
12. **Admin Spoofing**: User A attempts to write to the global `campaigns` collection by claiming to be an admin in the payload.

## Test Runner (firestore.rules.test.ts)
(This will be implemented to verify these cases)
