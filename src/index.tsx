import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { checkAuthorizationStatus, fetchOffers } from './store/api-actions';
import App from './components/app/app';

store.dispatch(fetchOffers());
store.dispatch(checkAuthorizationStatus());

const root: Root = createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
