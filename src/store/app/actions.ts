import { createAction } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import type { AppRoute } from '@six-cities/enums/app-route';

export const redirectToRoute = createAction<AppRoute>(`${ActionNamespace.App}/redirectToRoute`);
