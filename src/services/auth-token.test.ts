import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dropAuthToken, getAuthToken, saveAuthToken } from './auth-token';

type TestStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

describe('Auth token service', () => {
  const token: string = 'test-token';
  const key: string = 'six-cities-token';
  let storage: TestStorage;

  beforeEach(() => {
    storage = {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('getAuthToken', () => {
    it('should read the stored token', () => {
      vi.mocked(storage.getItem).mockReturnValue(token);

      expect(getAuthToken()).toBe(token);
      expect(storage.getItem).toHaveBeenCalledWith(key);
    });

    it('should return an empty string when the token is missing', () => {
      expect(getAuthToken()).toBe('');
    });
  });

  describe('saveAuthToken', () => {
    it('should store the token under the session key', () => {
      saveAuthToken(token);

      expect(storage.setItem).toHaveBeenCalledWith(key, token);
    });
  });

  describe('dropAuthToken', () => {
    it('should remove the token from storage', () => {
      dropAuthToken();

      expect(storage.removeItem).toHaveBeenCalledWith(key);
    });
  });
});
