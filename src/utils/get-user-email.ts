import { getAuthToken } from '../services/auth-token';

const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+$/;

export function getUserEmail(): string | null {
  try {
    const bytes: Uint8Array = Uint8Array.from(atob(getAuthToken()), (character) => character.charCodeAt(0));
    const email: string = new TextDecoder('utf-8', { fatal: true }).decode(bytes);

    return EMAIL_PATTERN.test(email) ? email : null;
  } catch {
    return null;
  }
}
