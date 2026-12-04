const AUTH_TOKEN_KEY: string = 'six-cities-token';

export const getAuthToken = (): string => localStorage.getItem(AUTH_TOKEN_KEY) ?? '';
export const saveAuthToken = (token: string): void => localStorage.setItem(AUTH_TOKEN_KEY, token);
export const dropAuthToken = (): void => localStorage.removeItem(AUTH_TOKEN_KEY);
