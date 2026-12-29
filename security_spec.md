# Pishin Fruit Market Online — Firestore Security Spec

## 1. Data Invariants
- All user profiles (`/users/{userId}`) contain PII (`email`, `phone`) and are strictly readable and writable only by the owner (`request.auth.uid == userId`) or a verified admin.
- Users cannot self-assign `role: "admin"` or `verified: true` during account creation.
- Farmers (`/farmers/{farmerId}`), Fruits (`/fruits/{fruitId}`), and Daily Market Rates (`/marketRates/{rateId}`) are publicly readable catalog collections; writes require verified Google authentication (`email_verified == true`) and ownership or admin privilege.
- Orders (`/orders/{orderId}`) are private to `buyerUid == request.auth.uid` or admin. Status transitions from terminal values (`delivered`, `cancelled`) are locked except for admin override.
- Complaints and fraud reports (`/complaints/{complaintId}`) are private to `reporterUid == request.auth.uid` or admin. Non-admins may only create tickets with `status: "open"` and cannot modify `adminNote` or resolve their own ticket.
- Every document ID is validated by `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
- Every string has explicit `.size()` bounds; every array has a strict max `.size() <= MAX`.
- Timestamps (`createdAt`, `updatedAt`) are verified server-side against `request.time`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Privilege Escalation**: Creating `/users/u1` with `{ role: "admin", verified: true }`.
2. **Identity Spoofing (Order)**: Creating `/orders/o1` with `buyerUid: "victim_uid"`.
3. **PII Read Leak**: Reading `/users/otherUser` or listing `/orders` without `where('buyerUid', '==', uid)`.
4. **Shadow Field Injection**: Updating `/fruits/f1` with unexpected field `{ secretDiscount: 99 }`.
5. **Email Spoofing**: Presenting admin email with `email_verified: false`.
6. **ID Poisoning**: Creating `/fruits/../../invalid!id` with non-alphanumeric chars or >128 length.
7. **Timestamp Forgery**: Creating `/orders/o2` with client-supplied `createdAt: "2020-01-01"`.
8. **Value Poisoning**: Updating `/marketRates/r1` with `modalPrice: "free"` (string instead of number).
9. **Terminal State Unlock**: Non-admin updating an order whose `status` is already `"delivered"`.
10. **Self-Approving Complaint**: Reporter updating `/complaints/c1` to `{ status: "resolved", adminNote: "closed" }`.
11. **Unbounded Items Array**: Creating `/orders/o3` with `items.size() > 25`.
12. **Orphaned Admin Escalation**: Non-admin writing to `/admins/self`.

## 3. Verification Matrix
All 12 attack payloads are blocked by `firestore.rules`:
- Default-deny catch-all at top of `match /databases/{database}/documents`.
- Standalone `isValid[Entity](data)` validators called on both `create` and `update`.
- `affectedKeys().hasOnly(...)` on every update action branch.
- Strict `email_verified == true` for all standard authenticated writes and admin email check.
