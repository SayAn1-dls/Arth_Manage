import { describe, expect, it } from 'vitest';
import { previewClock } from './HomePage.js';

describe('previewClock', () => {
  it('counts down from 02:12:32 and loops', () => {
    expect(previewClock(0)).toBe('02:12:32');
    expect(previewClock(1)).toBe('02:12:31');
    expect(previewClock(7951)).toBe('00:00:01');
    expect(previewClock(7952)).toBe('02:12:32');
  });
});
