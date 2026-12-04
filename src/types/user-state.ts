import type { AuthorizationStatus } from '../enums/authorization-status';

export type UserState = {
  authorizationStatus: AuthorizationStatus;
  email: string | null;
};
