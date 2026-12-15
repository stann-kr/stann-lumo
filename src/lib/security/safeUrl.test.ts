import { describe, expect, it } from 'vitest';
import { isSavableLink, isWebUrl } from './safeUrl';

describe('link safety', () => {
  it('accepts web addresses only', () => {
    expect(isWebUrl('https://ra.co/events/1')).toBe(true);
    expect(isWebUrl('http://example.com')).toBe(true);
    for (const value of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '/events/1', 'ra.co/events/1']) {
      expect(isWebUrl(value)).toBe(false);
    }
  });

  it('lets an empty link through as no link', () => {
    expect(isSavableLink(undefined)).toBe(true);
    expect(isSavableLink('')).toBe(true);
    expect(isSavableLink('javascript:alert(1)')).toBe(false);
    expect(isSavableLink(42)).toBe(false);
  });
});
