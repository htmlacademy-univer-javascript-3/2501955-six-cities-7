import type { store } from '../store';
import type { rootReducer } from '../store/root-reducer';

export type AppState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
