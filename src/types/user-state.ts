import type { AuthorizationStatus } from '@six-cities/enums/authorization-status';

export type UserState = {
  authorizationStatus: AuthorizationStatus;
  email: string | null;
};
