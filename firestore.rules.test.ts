/**
 * Reference Security Rules Test Suite for SEVA (Dirty Dozen Adversarial Cases)
 * Verified against Firestore Emulator when running local rules unit tests.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated PII read', path: '/users/u1/private/info', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email user create', path: '/users/u2', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Self-assigned admin role on create', path: '/users/u2', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow update ghost field', path: '/users/u2', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Cross-user PII read', path: '/users/u1/private/info', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Self-verified professional create', path: '/professionals/p1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Professional self-upgrade verificationStatus', path: '/professionals/p1', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Spoofed customerId on booking create', path: '/bookings/b1', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Mutating terminal Completed booking', path: '/bookings/b_done', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Paid Community Help attempt (isFree=false)', path: '/communityRequests/c1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Malformed ID poisoning', path: '/bookings/bad!id', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unauthorized bookings list scrape', path: '/bookings', expected: 'PERMISSION_DENIED' },
] as const;
