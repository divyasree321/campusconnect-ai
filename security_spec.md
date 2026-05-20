# Firebase Security Specification

## Data Invariants
1. **Notes**: Must have a valid title, course, and authorId matching the creator. Only creator can delete. Public read.
2. **Teams**: Openings for projects. Must have authorId. Only creator can update/delete. Public read.
3. **Events**: Managed by admins. Public read.
4. **LostItems**: Campus lost and found. Must have authorId. Only creator can update status/delete. Public read.
5. **Products**: Marketplace. Must have authorId. Only creator can update/delete. Public read.
6. **Complaints**: Private to the author and admins. Status updates only by admins.
7. **UserProfiles**: Keyed by UID. Only the owner can write. Public read (for profile viewing).
8. **Notifications**: Private to the recipient (authorId).

## The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Identity Spoofing (Notes)**: Attempt to create a note with an `authorId` different from the authenticated user.
2. **Resource Poisoning (Teams)**: Attempt to create a team document with a 1.5KB string as the document ID.
3. **State Shortcutting (Complaints)**: A user attempting to set their own complaint status to 'Resolved' upon creation.
4. **Update-Gap (Products)**: Attempting to update a product and adding a `verified: true` field that isn't in the schema.
5. **PII Leak (Complaints)**: An authenticated user attempting to `list` complaints belonging to another user.
6. **Orphaned Writes (Notes)**: Creating a note with a `createdAt` timestamp that is in the future (not `request.time`).
7. **Cross-User Delete (LostItems)**: User A attempting to delete User B's lost item post.
8. **Admin Key Injection (Profiles)**: A user attempting to set `isAdmin: true` in their own profile document.
9. **Recursive Cost Attack (General)**: Attempting to `list` a collection with a massive query bypassing relational checks.
10. **Immutable Field Violation (Notes)**: Attempting to update the `authorId` of an existing note.
11. **Type Poisoning (Complaints)**: Attempting to update `updates` (number) with a string.
12. **Terminal State Bypass (Complaints)**: Attempting to update a "Resolved" complaint.

## Red Team Table

| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning |
| :--- | :--- | :--- | :--- |
| profiles | Blocked (isOwner) | N/A | Blocked (isValidId) |
| notes | Blocked (isValidNote) | N/A | Blocked (isValidId) |
| teams | Blocked (isValidTeam) | N/A | Blocked (isValidId) |
| events | Blocked (isAdmin) | N/A | Blocked (isValidId) |
| lostItems | Blocked (isValidLostItem)| N/A | Blocked (isValidId) |
| products | Blocked (isValidProduct) | N/A | Blocked (isValidId) |
| complaints| Blocked (isValidComplaint)| Blocked (isAdmin) | Blocked (isValidId) |
| notifications| Blocked (isOwner) | N/A | Blocked (isValidId) |
