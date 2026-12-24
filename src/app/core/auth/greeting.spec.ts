import { CurrentUser } from './current-user.model';
import { greetingName, greetingInitial } from './greeting';

function user(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 1,
    email: 'ada.lovelace@example.com',
    displayName: null,
    firstName: null,
    lastName: null,
    ...overrides,
  };
}

describe('greetingName', () => {
  it('combines first and last name when both are known', () => {
    expect(greetingName(user({ firstName: 'Ada', lastName: 'Lovelace' }))).toBe('Ada Lovelace');
  });

  it('uses the first name alone when there is no last name', () => {
    expect(greetingName(user({ firstName: 'Ada' }))).toBe('Ada');
  });

  it('uses the last name alone when there is no first name', () => {
    expect(greetingName(user({ lastName: 'Lovelace' }))).toBe('Lovelace');
  });

  it('falls back to the display name when no name parts are stored', () => {
    expect(greetingName(user({ displayName: 'Ada Lovelace' }))).toBe('Ada Lovelace');
  });

  it('falls back to the email local-part when nothing else is known', () => {
    expect(greetingName(user())).toBe('ada.lovelace');
  });

  it('ignores blank name parts rather than rendering stray whitespace', () => {
    expect(greetingName(user({ firstName: '  ', lastName: '  ', displayName: 'Ada' }))).toBe('Ada');
  });

  it('trims surrounding whitespace from the name parts it uses', () => {
    expect(greetingName(user({ firstName: ' Ada ', lastName: ' Lovelace ' }))).toBe('Ada Lovelace');
  });
});

describe('greetingInitial', () => {
  it('uses the first letter of the first name when known', () => {
    expect(greetingInitial(user({ firstName: 'ada', lastName: 'Lovelace' }))).toBe('A');
  });

  it('falls back to the first letter of the resolved greeting name', () => {
    expect(greetingInitial(user({ displayName: 'grace hopper' }))).toBe('G');
  });

  it('falls back to the email when no name is known', () => {
    expect(greetingInitial(user())).toBe('A');
  });
});
