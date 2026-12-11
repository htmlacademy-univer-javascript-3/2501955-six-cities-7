import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import type { AppState } from '@six-cities/types/app-state';
import type { UserState } from '@six-cities/types/user-state';

export const getUser = (state: AppState): UserState => state.user;
export const getAuthorizationStatus = (state: AppState): AuthorizationStatus => state.user.authorizationStatus;
export const getIsAuthorized = (state: AppState): boolean => getAuthorizationStatus(state) === AuthorizationStatus.Auth;
