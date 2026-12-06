import type { ReactElement } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Routes, Route } from 'react-router-dom';
import { AppRoute } from '@six-cities/enums/app-route';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import browserHistory from '@six-cities/constants/browser-history';
import MainPage from '@six-cities/pages/main-page/main-page';
import LoginPage from '@six-cities/pages/login-page/login-page';
import FavoritesPage from '@six-cities/pages/favorites-page/favorites-page';
import OfferPage from '@six-cities/pages/offer-page/offer-page';
import NotFoundPage from '@six-cities/pages/not-found-page/not-found-page';
import HistoryRouter from './components/history-router/history-router';
import ProtectedRoute from './components/protected-route/protected-route';
import RootLayout from './components/root-layout/root-layout';

function App(): ReactElement {
  return (
    <HelmetProvider>
      <HistoryRouter history={browserHistory}>
        <Routes>
          <Route element={<RootLayout />}>
            <Route
              path={AppRoute.Root}
              element={<MainPage />}
            />
            <Route
              path={AppRoute.Login}
              element={
                <ProtectedRoute
                  restrictedFor={AuthorizationStatus.Auth}
                  redirectTo={AppRoute.Root}
                >
                  <LoginPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={AppRoute.Favorites}
              element={
                <ProtectedRoute
                  restrictedFor={AuthorizationStatus.NoAuth}
                  redirectTo={AppRoute.Login}
                >
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={`${AppRoute.Offer}/:id`}
              element={<OfferPage />}
            />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </HistoryRouter>
    </HelmetProvider>
  );
}

export default App;
