import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { fetchOffers } from './store/offers/api-actions';
import { checkAuthorizationStatus } from './store/user/api-actions';
import App from './components/app/app';
import HistoryRouter from './components/history-router/history-router';
import browserHistory from './constants/browser-history';

store.dispatch(fetchOffers());
store.dispatch(checkAuthorizationStatus());

const root: Root = createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <Provider store={store}>
      <HistoryRouter history={browserHistory}>
        <App />
      </HistoryRouter>
    </Provider>
  </StrictMode>
);
