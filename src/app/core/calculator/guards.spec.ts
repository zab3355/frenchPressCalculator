import { requirePositive, requirePositiveInteger } from './guards';

describe('requirePositive', () => {
  it('returns the value when positive', () => {
    expect(requirePositive(0.25, 'nope')).toBe(0.25);
  });

  it.each([0, -1, NaN, Infinity, -Infinity])('rejects %p', (value) => {
    expect(() => requirePositive(value, 'nope')).toThrowError('nope');
  });
});

describe('requirePositiveInteger', () => {
  it('returns the value when a positive integer', () => {
    expect(requirePositiveInteger(3, 'nope')).toBe(3);
  });

  it('rejects a positive non-integer', () => {
    expect(() => requirePositiveInteger(1.5, 'nope')).toThrowError('nope');
  });

  it.each([0, -2, NaN, Infinity])('rejects %p', (value) => {
    expect(() => requirePositiveInteger(value, 'nope')).toThrowError('nope');
  });
});
