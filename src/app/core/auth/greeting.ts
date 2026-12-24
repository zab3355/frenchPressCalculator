import { CurrentUser } from './current-user.model';

/**
 * Resolves the name to greet a signed-in user by. Google supplies given_name
 * and family_name for most accounts but neither is guaranteed, so this walks a
 * fallback chain rather than assuming the parts are there. Kept as a pure
 * function so both the nav control and the dashboard read the same name.
 */
export function greetingName(user: CurrentUser): string {
  const nameParts = [user.firstName, user.lastName].map(blankToNull).filter(isPresent);

  if (nameParts.length > 0) {
    return nameParts.join(' ');
  }

  const displayName = blankToNull(user.displayName);
  if (displayName !== null) {
    return displayName;
  }

  return user.email.split('@')[0];
}

/** Single uppercase letter for the avatar badge. */
export function greetingInitial(user: CurrentUser): string {
  return greetingName(user).charAt(0).toUpperCase();
}

function blankToNull(value: string | null): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

function isPresent(value: string | null): value is string {
  return value !== null;
}
