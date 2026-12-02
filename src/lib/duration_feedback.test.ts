import { describe, expect, it } from 'vitest';
import { classify } from './validation';
import { checkAvailability } from './availability';
import { rooms, sampleBookings } from './data';
import { MAX_BOOKING_MINUTES } from './types';

// Issue #2: the 121-minute boundary was only pinned on the checkAvailability path (regression.test.ts R3).
// The verdict line in App.tsx reads classify().message, and nothing asserted that string. These cases pin
// the code, the text and the precedence on that path, and check that the two paths cannot disagree.

const NOW = 0; // 840 is comfortably in the future, so AC1 never interferes with AC2
const r1 = rooms.find((r) => r.id === 'r1');
const r3 = rooms.find((r) => r.id === 'r3');

describe('issue #2: 121-minute regression on the classify path', () => {
  it('refuses 121 minutes with E_DURATION_TOO_LONG', () => {
    const d = classify({ start: 840, end: 961 }, r1, sampleBookings, NOW);
    expect(d.available).toBe(false);
    expect(d.code).toBe('E_DURATION_TOO_LONG');
  });

  it('names the cap, the requested duration and the amount to remove', () => {
    const d = classify({ start: 840, end: 961 }, r1, sampleBookings, NOW);
    expect(d.message).toContain('120 minutes');
    expect(d.message).toContain('121 minutes');
    expect(d.message).toContain('shorten it by at least 1 minute');
  });

  it('keeps the cap inclusive: exactly 120 minutes is Available', () => {
    const d = classify({ start: 840, end: 960 }, r1, sampleBookings, NOW);
    expect(d.available).toBe(true);
    expect(d.code).toBe('OK');
  });

  it('keeps precedence: a zero-length request is still E_DURATION_ZERO_OR_NEGATIVE', () => {
    const d = classify({ start: 840, end: 840 }, r1, sampleBookings, NOW);
    expect(d.code).toBe('E_DURATION_ZERO_OR_NEGATIVE');
    expect(d.message).toBe('Duration must be greater than 0 minutes.');
  });

  it('uses the plural above two minutes', () => {
    const d = classify({ start: 600, end: 840 }, r1, sampleBookings, NOW); // 240 minutes
    expect(d.code).toBe('E_DURATION_TOO_LONG');
    expect(d.message).toContain('240 minutes');
    expect(d.message).toContain('shorten it by at least 120 minutes');
  });

  it('shows the student one wording, not two: classify and checkAvailability agree', () => {
    const viaClassify = classify({ start: 840, end: 961 }, r1, sampleBookings, NOW).message;
    const viaReasons = checkAvailability({ start: 840, end: 961 }, r1, sampleBookings, NOW).reasons;
    expect(viaReasons).toContain(viaClassify);
  });

  it('keeps the contract precedence: duration is judged before the blocked flag and before overlap', () => {
    // r2 is blocked and r3 has a booking at 15:00-16:00. A 121-minute request reports the cap first in both
    // rooms, which is what docs/01_contract.md fixes and what the low-code track answers too.
    const r2 = rooms.find((r) => r.id === 'r2');
    expect(classify({ start: 600, end: 721 }, r2, sampleBookings, NOW).code).toBe('E_DURATION_TOO_LONG');
    expect(classify({ start: 840, end: 961 }, r3, sampleBookings, NOW).code).toBe('E_DURATION_TOO_LONG');
    expect(classify({ start: 600, end: 660 }, r3, sampleBookings, NOW).code).toBe('E_OVERLAP');
  });

  it('does not mutate the booking data while refusing', () => {
    const before = JSON.stringify(sampleBookings);
    classify({ start: 840, end: 961 }, r1, sampleBookings, NOW);
    checkAvailability({ start: 840, end: 961 }, r1, sampleBookings, NOW);
    expect(JSON.stringify(sampleBookings)).toBe(before);
    expect(MAX_BOOKING_MINUTES).toBe(120);
  });
});
