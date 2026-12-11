import { render, screen, type RenderResult } from '@testing-library/react';
import type MockAdapter from 'axios-mock-adapter';
import { StatusCodes } from 'http-status-codes';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import browserHistory from '@six-cities/constants/browser-history';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { redirect } from '@six-cities/store/middlewares/redirect';
import { makeOffer } from '@six-cities/testing/mocks/offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
import { makeOfferReview } from '@six-cities/testing/mocks/offer-review';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/test-store';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { AppState } from '@six-cities/types/app-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferReview } from '@six-cities/types/offer-review';
import type { Offer } from '@six-cities/types/offer';
import HistoryRouter from '../history-router/history-router';
import App from './app';

vi.mock('@six-cities/constants/browser-history', async () => ({
  default: (await import('history')).createMemoryHistory(),
}));

vi.mock('@six-cities/components/map/map', () => ({ default: () => null }));

type PreparedRoute = {
  mockApi: MockAdapter;
  renderApp: () => RenderResult;
};

type PreparedOfferRoute = Omit<PreparedRoute, 'mockApi'> & {
  review: OfferReview;
  nearbyOffer: OfferPreview;
};

describe('Application routing', () => {
  const offer: Offer = makeOffer();
  const offerRoute: string = `${AppRoute.Offer}/${offer.id}`;

  function prepareRoute(path: string, preloadedState: Partial<AppState> = { user: GUEST_USER }): PreparedRoute {
    const { store, mockApi }: TestStoreContext = createTestStore(preloadedState, [redirect]);
    browserHistory.replace(path);

    return {
      mockApi,
      renderApp: () => render(
        <Provider store={store}>
          <HistoryRouter history={browserHistory}>
            <App />
          </HistoryRouter>
        </Provider>
      ),
    };
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Main page route', () => {
    it('should render the main page at /', () => {
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Root, {
        offers: { offers: [], status: RequestStatus.Succeeded },
      });

      renderApp();

      expect(screen.getByText('No places to stay available')).toBeVisible();
    });
  });

  describe('Login route', () => {
    it('should show the sign-in page to a guest at /login', () => {
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Login);

      renderApp();

      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    it('should send an authorized user at /login back to the main page', () => {
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Login, { user: AUTHORIZED_USER });

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Root);
    });
  });

  describe('Favorites route', () => {
    it('should send a guest at /favorites to the sign-in page', () => {
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Favorites);

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Login);
      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    it('should show saved offers for an authorized user at /favorites', () => {
      const card: OfferPreview = makeOfferPreview();
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Favorites, {
        user: AUTHORIZED_USER,
        favorites: { ...favorites.getInitialState(), status: RequestStatus.Succeeded, offers: [card] },
      });

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Favorites);
      expect(screen.getByRole('heading', { name: 'Saved listing' })).toBeVisible();
    });

    it('should keep the favorites URL while the session is being checked', () => {
      const { renderApp }: PreparedRoute = prepareRoute(AppRoute.Favorites, {});

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Favorites);
      expect(screen.getByRole('status')).toHaveTextContent('Checking your session...');
    });
  });

  describe('Offer route', () => {
    function prepareOfferRoute(status: StatusCodes): PreparedOfferRoute {
      const { mockApi, renderApp } = prepareRoute(offerRoute);
      const review: OfferReview = makeOfferReview();
      const nearbyOffer: OfferPreview = makeOfferPreview({ id: 'offer-2', title: 'Quiet studio nearby' });
      const offerEndpoint: string = `${APIRoute.Offers}/${offer.id}`;
      mockApi.onGet(offerEndpoint).reply(status, status === StatusCodes.OK ? offer : undefined);
      mockApi.onGet(`${offerEndpoint}/nearby`).reply(StatusCodes.OK, [nearbyOffer]);
      mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(StatusCodes.OK, [review]);

      return { renderApp, review, nearbyOffer };
    }

    describe('Loaded offer', () => {
      let preparedOfferRoute: PreparedOfferRoute;

      beforeEach(() => {
        preparedOfferRoute = prepareOfferRoute(StatusCodes.OK);
        preparedOfferRoute.renderApp();
      });

      it('should show the requested offer at /offer/:id', async () => {
        expect(await screen.findByRole('heading', { name: offer.title })).toBeVisible();
      });

      it('should show nearby offers on the offer route', async () => {
        expect(await screen.findByRole('link', { name: preparedOfferRoute.nearbyOffer.title })).toBeVisible();
      });

      it('should show the loaded review on the offer route', async () => {
        expect(await screen.findByText(preparedOfferRoute.review.comment)).toBeVisible();
      });
    });

    it('should render the 404 page after the server reports a missing offer', async () => {
      const { renderApp }: PreparedOfferRoute = prepareOfferRoute(StatusCodes.NOT_FOUND);
      vi.spyOn(browserHistory, 'replace');

      renderApp();

      expect(await screen.findByRole('heading', { name: '404. Page not found' })).toBeVisible();
      expect(browserHistory.replace).toHaveBeenCalledWith(AppRoute.NotFound);
    });

    it('should display an error and stay on the offer page after a server failure', async () => {
      const { renderApp }: PreparedOfferRoute = prepareOfferRoute(StatusCodes.INTERNAL_SERVER_ERROR);

      renderApp();

      expect(await screen.findByRole('alert')).toHaveTextContent('Could not load this offer.');
      expect(browserHistory.location.pathname).toBe(offerRoute);
    });
  });

  describe('Unknown URL', () => {
    beforeEach(() => {
      const { renderApp }: PreparedRoute = prepareRoute('/unknown-path');
      renderApp();
    });

    it('should render the 404 page', () => {
      expect(screen.getByRole('heading', { name: '404. Page not found' })).toBeVisible();
    });

    it('should link back to the main page', () => {
      expect(screen.getByRole('link', { name: 'Go to main page' })).toHaveAttribute('href', AppRoute.Root);
    });
  });
});
