import { clamp } from './clamp';

describe('clamp', () => {
  it('passes through a value already inside the range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('clamps to the bounds', () => {
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });

  it('treats the bounds as inclusive', () => {
    expect(clamp(0, 0, 10)).toBe(0);
    expect(clamp(10, 0, 10)).toBe(10);
  });

  it('returns the bound when min and max are equal', () => {
    expect(clamp(42, 3, 3)).toBe(3);
  });
});
