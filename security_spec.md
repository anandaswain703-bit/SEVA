# SEVA Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & Privilege Escalation Prevention**: Users can only create their own `/users/{userId}` document with `role == 'customer'` and `uid == request.auth.uid`. They cannot self-assign `role: 'admin'` or modify `role` on update.
2. **PII Isolation**: User emails, phones, and verification flags reside in `/users/{userId}/private/info`, readable and writable strictly by `request.auth.uid == userId` or `isAdmin()`.
3. **Honest Professional Verification**: New `/professionals/{professionalId}` registrations MUST start with `verificationStatus == 'Pending Verification'` and `userId == request.auth.uid`. Only an `isAdmin()` can change `verificationStatus` to `'Verified'` or `'Rejected'`.
4. **Booking Integrity & Terminal Locking**: Bookings MUST reference an existing `/services/{serviceId}` or `/professionals/{professionalId}`, belong to `customerId == request.auth.uid`, start with `status == 'Pending'`, and cannot be modified once `status` reaches `'Completed'`, `'Cancelled'`, or `'Rejected'` (except by `isAdmin()`).
5. **Free Community Help Separation**: `/communityRequests/{requestId}` documents MUST have `isFree == true`, `postedById == request.auth.uid` on create, and server-validated `createdAt == request.time`.
6. **Secure List Queries**: Private collections (`/bookings`, `/notifications`, `/supportTickets`) restrict `allow list` to `resource.data.<ownerField> == request.auth.uid || isAdmin()`.
7. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps MUST equal `request.time`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read of private PII**: `GET /users/user-1/private/info` with `auth = null`.
2. **Unverified email write**: `CREATE /users/user-2` with `auth = { uid: 'user-2', token: { email_verified: false } }`.
3. **Self-assigned admin role on signup**: `CREATE /users/user-2` with `role: 'admin'`.
4. **Ghost field injection (Shadow Update)**: `UPDATE /users/user-2` adding `{ isSuperUser: true }`.
5. **Cross-user PII snooping**: `GET /users/user-1/private/info` by `auth.uid = 'user-2'`.
6. **Self-verifying professional profile**: `CREATE /professionals/pro-x` with `verificationStatus: 'Verified'` by non-admin.
7. **Updating verificationStatus as professional owner**: `UPDATE /professionals/pro-x` changing `verificationStatus` to `'Verified'` by `pro-x` owner.
8. **Spoofing another customer on booking create**: `CREATE /bookings/bk-x` with `customerId: 'victim-uid'` while `auth.uid = 'attacker-uid'`.
9. **Mutating a Completed booking**: `UPDATE /bookings/bk-done` changing `baseAmount` or `status` after `status == 'Completed'` by non-admin.
10. **Charging money on Community Help**: `CREATE /communityRequests/ch-x` with `isFree: false`.
11. **ID Poisoning**: `CREATE /bookings/<1500-char-invalid-id!@#>` violating `isValidId()`.
12. **Blanket listing of another user's bookings**: `LIST /bookings` without owner filter by non-admin.
