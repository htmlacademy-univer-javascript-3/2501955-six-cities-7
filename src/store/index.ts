import { configureStore } from '@reduxjs/toolkit';
import type { AppState } from '../types/app-state';
import { reducer } from './reducer';

export const store = configureStore<AppState>({ reducer });
