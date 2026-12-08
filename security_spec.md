# Security Specification — Acacia & Stone Realty

## 1. Data Invariants
1. **Admin Authority**: Only verified administrators (`request.auth.token.email_verified == true` with the agency admin email or a registered `/admins/{uid}` record) can create, update, or delete `/properties`, `/agents`, or `/admins`, or read/update/delete `/enquiries` and `/submissions`.
2. **PII Isolation**: `/enquiries` and `/submissions` contain customer names, emails, and phone numbers. Public visitors may create new enquiries (`status == 'New'`) and new property submissions (`status == 'Pending Review'`), but `get` and `list` are strictly restricted to `isAdmin()`.
3. **Referential Integrity**: Every `/properties/{propertyId}` document must reference an existing `/agents/{agentId}` document (`existsAfter`) and preserve immutable `ownerUid` and `createdAt`.
4. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time` on creation, and `updatedAt == request.time` on update with `createdAt` immutable.
5. **Bounded Arrays & Strings**: Every string enforces `.size()` limits, `images` is bounded to `1..6` items, and `features` is bounded to `<= 20` items.

## 2. Dirty Dozen Adversarial Payloads
1. **Unauthenticated property creation** -> `PERMISSION_DENIED`
2. **Non-admin user updating property priceKes** -> `PERMISSION_DENIED`
3. **Ghost field injection (`isVerified: true`) on `/enquiries` create** -> `PERMISSION_DENIED`
4. **Enquiry created with `status: 'Closed'` instead of `'New'`** -> `PERMISSION_DENIED`
5. **Unauthenticated `get` or `list` on `/enquiries`** -> `PERMISSION_DENIED`
6. **Non-admin `list` on `/submissions`** -> `PERMISSION_DENIED`
7. **Unverified admin email spoof (`email_verified: false`)** -> `PERMISSION_DENIED`
8. **Property creation referencing nonexistent `agentId`** -> `PERMISSION_DENIED`
9. **Oversized 1.5KB document ID (`isValidId` fail)** -> `PERMISSION_DENIED`
10. **Client-spoofed `createdAt` timestamp not equal to `request.time`** -> `PERMISSION_DENIED`
11. **Non-admin writing self to `/admins/{uid}` (privilege escalation)** -> `PERMISSION_DENIED`
12. **Mutating `ownerUid` or `createdAt` during property update** -> `PERMISSION_DENIED`
