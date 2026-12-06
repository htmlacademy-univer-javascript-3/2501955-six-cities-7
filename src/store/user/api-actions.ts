import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { APIRoute } from '@six-cities/enums/api-route';
import { dropAuthToken, saveAuthToken } from '@six-cities/services/auth-token';
import type { APIThunkConfig } from '@six-cities/types/api-thunk-config';
import type { AuthorizationData } from '@six-cities/types/authorization-data';
import type { UserData } from '@six-cities/types/user-data';

export const checkAuthorizationStatus = createAsyncThunk<string, undefined, APIThunkConfig>(
  `${ActionNamespace.User}/checkAuthorizationStatus`,
  async (_arg, { extra: api, signal }) => {
    try {
      const { data } = await api.get<UserData>(APIRoute.Login, { signal });
      return data.email;
    } catch (error) {
      if (!signal.aborted) {
        dropAuthToken();
      }

      throw error;
    }
  },
);

export const login = createAsyncThunk<string, AuthorizationData, APIThunkConfig<string>>(
  `${ActionNamespace.User}/login`,
  async (credentials, { extra: api, rejectWithValue, signal }) => {
    try {
      const { data } = await api.post<UserData>(APIRoute.Login, credentials, { signal });
      if (!signal.aborted) {
        saveAuthToken(data.token);
      }

      return data.email;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === Number(StatusCodes.BAD_REQUEST)) {
        return rejectWithValue('Invalid email or password');
      }

      throw error;
    }
  },
);

export const logout = createAsyncThunk<void, undefined, APIThunkConfig>(
  `${ActionNamespace.User}/logout`,
  async (_arg, { extra: api, signal }) => {
    try {
      await api.delete(APIRoute.Logout, { signal });
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== Number(StatusCodes.UNAUTHORIZED)) {
        throw error;
      }
    }

    if (!signal.aborted) {
      dropAuthToken();
    }
  },
);
