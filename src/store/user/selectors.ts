import { AuthorizationStatus } from '../../enums/authorization-status';
import type { AppState } from '../../types/app-state';
import type { UserState } from '../../types/user-state';

export const getUser = (state: AppState): UserState => state.user;
export const getAuthorizationStatus = (state: AppState): AuthorizationStatus => state.user.authorizationStatus;
export const getIsAuthorized = (state: AppState): boolean => getAuthorizationStatus(state) === AuthorizationStatus.Auth;
