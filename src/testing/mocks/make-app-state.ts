import { rootReducer } from '@six-cities/store/root-reducer';
import type { AppState } from '@six-cities/types/app-state';

export function makeAppState(overrides: Partial<AppState> = {}): AppState {
  return { ...rootReducer(undefined, { type: 'unknown' }), ...overrides };
}
