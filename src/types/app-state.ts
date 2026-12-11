import type { store } from '@six-cities/store';
import type { rootReducer } from '@six-cities/store/root-reducer';

export type AppState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
