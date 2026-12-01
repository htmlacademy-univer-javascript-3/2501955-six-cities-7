import { type TypedUseSelectorHook, useSelector } from 'react-redux';
import type { AppState } from '../types/app-state';

export const useAppSelector: TypedUseSelectorHook<AppState> = useSelector;
