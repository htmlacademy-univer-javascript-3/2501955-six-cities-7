import { createAction } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import type { AppRoute } from '../../enums/app-route';

export const redirectToRoute = createAction<AppRoute>(`${ActionNamespace.App}/redirectToRoute`);
