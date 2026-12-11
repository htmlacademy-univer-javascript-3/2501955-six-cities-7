import faker from 'faker';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import type { UserState } from '@six-cities/types/user-state';

export const AUTHORIZED_USER: UserState & { email: string } = {
  authorizationStatus: AuthorizationStatus.Auth,
  email: faker.internet.exampleEmail(),
};

export const GUEST_USER: UserState = {
  authorizationStatus: AuthorizationStatus.NoAuth,
  email: null,
};
