import { describe, expect, it } from 'vitest';
import branchesData from '../frontend/src/data/branches.json';
import { calculateLiveAratiState, getIstMinutesOfDay } from '../frontend/src/utils/arati';
import { computeHmacSha256Hex, constantTimeEqual, verifyHmacSha256 } from '../backend/functions/lib/crypto';
import {
  buildSessionCookie,
  extractSessionIdFromCookieHeader,
  hashPassword,
  verifyPassword,
} from '../backend/functions/lib/auth';

describe('22-Branch & 6 Holy Centers Dataset', () => {
  it('contains exactly 22 branches and 6 primary centers', () => {
    expect(branchesData.branches).toHaveLength(22);
    const primary = branchesData.branches.filter((b) => b.isPrimaryCenter);
    expect(primary).toHaveLength(6);
    expect(primary.map((b) => b.slug)).toEqual([
      'mayapur',
      'vrindaban',
      'bankura',
      'karol-bagh',
      'jalpaiguri',
      'balurghat',
    ]);
  });
});

describe('IST Arati Live Calculation', () => {
  it('converts UTC timestamp accurately to IST minutes of day', () => {
    // 00:00 UTC == 05:30 IST == 330 minutes
    expect(getIstMinutesOfDay('2026-08-26T00:00:00.000Z')).toBe(330);
    // 13:00 UTC == 18:30 IST == 1110 minutes
    expect(getIstMinutesOfDay('2026-08-26T13:00:00.000Z')).toBe(1110);
  });

  it('detects live Sandhya Arati window at 18:45 IST', () => {
    const state = calculateLiveAratiState(18 * 60 + 45);
    expect(state.isLive).toBe(true);
    expect(state.currentSlotName).toBe('Sandhya Arati');
  });

  it('computes next Arati countdown outside active windows', () => {
    const state = calculateLiveAratiState(18 * 60); // 18:00 IST -> 30 mins before Sandhya Arati
    expect(state.isLive).toBe(false);
    expect(state.nextSlotName).toBe('Sandhya Arati');
    expect(state.minutesUntilNext).toBe(30);
  });
});

describe('Constant-Time HMAC-SHA256 Verification', () => {
  it('verifies valid Razorpay-style HMAC-SHA256 signatures and rejects tampered ones', async () => {
    const secret = 'unit-test-hmac-secret';
    const payload = 'order_ABC123|pay_XYZ789';
    const sig = await computeHmacSha256Hex(secret, payload);

    expect(await verifyHmacSha256(secret, payload, sig)).toBe(true);
    expect(await verifyHmacSha256(secret, payload, sig.replace(/^./, sig[0] === 'a' ? 'b' : 'a'))).toBe(false);
    expect(constantTimeEqual('abc', 'abc')).toBe(true);
    expect(constantTimeEqual('abc', 'abd')).toBe(false);
    expect(constantTimeEqual('abc', 'abcd')).toBe(false);
  });
});

describe('Edge Auth PBKDF2 & Session Cookie', () => {
  it('hashes and verifies passwords with PBKDF2-SHA256', async () => {
    const hash = await hashPassword('UnitTestSample!99');
    expect(hash.startsWith('pbkdf2$')).toBe(true);
    expect(await verifyPassword('UnitTestSample!99', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('builds and extracts signed HttpOnly session cookies', async () => {
    const cookie = await buildSessionCookie('sess-uuid-123', 'test-secret', true);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Secure');

    const extracted = extractSessionIdFromCookieHeader(cookie.split(';')[0]);
    expect(extracted?.sessionId).toBe('sess-uuid-123');
  });
});
