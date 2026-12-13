import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import type { UserState } from '@six-cities/types/user-state';
import { checkAuthorizationStatus, login, logout } from './api-actions';

const INITIAL_STATE: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  email: null,
};
const GUEST_USER: UserState = {
  authorizationStatus: AuthorizationStatus.NoAuth,
  email: null,
};

export const user = createSlice({
  name: ActionNamespace.User,
  initialState: INITIAL_STATE,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthorizationStatus.rejected, (state, action) => action.meta.aborted ? state : GUEST_USER)
      .addCase(logout.fulfilled, () => GUEST_USER)
      .addMatcher(isAnyOf(checkAuthorizationStatus.fulfilled, login.fulfilled), (_state, action) => ({
        authorizationStatus: AuthorizationStatus.Auth,
        email: action.payload,
      }));
  },
});
