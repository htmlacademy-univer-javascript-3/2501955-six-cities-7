import { render, screen, waitFor, within, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type MockAdapter from 'axios-mock-adapter';
import { StatusCodes } from 'http-status-codes';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import browserHistory from '@six-cities/constants/browser-history';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import * as authToken from '@six-cities/services/auth-token';
import { favorites } from '@six-cities/store/favorites/favorites';
import { redirect } from '@six-cities/store/middlewares/redirect';
import { sessionListener } from '@six-cities/store/middlewares/session-listener';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import { createTestStore } from '@six-cities/testing/utils/create-test-store';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { AppState } from '@six-cities/types/app-state';
import type { AuthorizationData } from '@six-cities/types/authorization-data';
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

type PreparedOfferRoute = PreparedRoute & {
  review: OfferReview;
  nearbyOffer: OfferPreview;
};

describe('Application routing', () => {
  const offer: Offer = makeOffer();
  const offerRoute: string = `${AppRoute.Offer}/${offer.id}`;

  function prepareRoute(path: string, preloadedState: Partial<AppState> = { user: GUEST_USER }): PreparedRoute {
    const { store, mockApi } = createTestStore(preloadedState, [sessionListener.middleware, redirect]);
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
      const { renderApp } = prepareRoute(AppRoute.Root, {
        offers: { offers: [], status: RequestStatus.Succeeded },
      });

      renderApp();

      expect(screen.getByText('No places to stay available')).toBeVisible();
    });
  });

  describe('Login route', () => {
    it('should show the sign-in page to a guest at /login', () => {
      const { renderApp } = prepareRoute(AppRoute.Login);

      renderApp();

      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    it('should send an authorized user at /login back to the main page', () => {
      const { renderApp } = prepareRoute(AppRoute.Login, { user: AUTHORIZED_USER });

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Root);
    });
  });

  describe('Favorites route', () => {
    it('should send a guest at /favorites to the sign-in page', () => {
      const { renderApp } = prepareRoute(AppRoute.Favorites);

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Login);
      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    it('should show saved offers for an authorized user at /favorites', () => {
      const card: OfferPreview = makeOfferPreview();
      const { renderApp } = prepareRoute(AppRoute.Favorites, {
        user: AUTHORIZED_USER,
        favorites: { ...favorites.getInitialState(), status: RequestStatus.Succeeded, offers: [card] },
      });

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Favorites);
      expect(screen.getByRole('heading', { name: 'Saved listing' })).toBeVisible();
      expect(screen.getByRole('link', { name: card.title })).toBeVisible();
    });

    it('should keep the favorites URL while the session is being checked', () => {
      const { renderApp } = prepareRoute(AppRoute.Favorites, {});

      renderApp();

      expect(browserHistory.location.pathname).toBe(AppRoute.Favorites);
      expect(screen.getByRole('status')).toHaveTextContent('Checking your session...');
    });
  });

  describe('Offer route', () => {
    function prepareOfferRoute(status: StatusCodes, state?: Partial<AppState>): PreparedOfferRoute {
      const { mockApi, renderApp } = prepareRoute(offerRoute, state);
      const review: OfferReview = makeOfferReview();
      const nearbyOffer: OfferPreview = makeOfferPreview({ id: 'offer-2', title: 'Quiet studio nearby' });
      const offerEndpoint: string = `${APIRoute.Offers}/${offer.id}`;
      mockApi.onGet(offerEndpoint).reply(status, status === StatusCodes.OK ? offer : undefined);
      mockApi.onGet(`${offerEndpoint}/nearby`).reply(StatusCodes.OK, [nearbyOffer]);
      mockApi.onGet(`${APIRoute.Comments}/${offer.id}`).reply(StatusCodes.OK, [review]);

      return { mockApi, renderApp, review, nearbyOffer };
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

    it('should show the new review after an authorized user submits it', async () => {
      const { mockApi, renderApp } = prepareOfferRoute(StatusCodes.OK, { user: AUTHORIZED_USER });
      const review: OfferReview = makeOfferReview({
        id: 'submitted-review', comment: 'A quiet apartment near the river. We would gladly stay here again.', rating: 5,
      });
      mockApi.onPost(`${APIRoute.Comments}/${offer.id}`, { comment: review.comment, rating: review.rating })
        .reply(StatusCodes.CREATED, review);

      renderApp();
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
      await user.click(await screen.findByRole('textbox', { name: 'Your review' }));
      await user.paste(review.comment);
      await user.click(screen.getByTitle('perfect'));
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(await screen.findByText(review.comment)).toBeVisible();
    });

    it('should render the 404 page after the server reports a missing offer', async () => {
      const { renderApp } = prepareOfferRoute(StatusCodes.NOT_FOUND);
      vi.spyOn(browserHistory, 'replace');

      renderApp();

      expect(await screen.findByRole('heading', { name: '404. Page not found' })).toBeVisible();
      expect(browserHistory.replace).toHaveBeenCalledWith(AppRoute.NotFound);
    });

    it('should display an error and stay on the offer page after a server failure', async () => {
      const { renderApp } = prepareOfferRoute(StatusCodes.INTERNAL_SERVER_ERROR);

      renderApp();

      expect(await screen.findByRole('alert')).toHaveTextContent('Could not load this offer.');
      expect(browserHistory.location.pathname).toBe(offerRoute);
    });
  });

  describe('Session interactions', () => {
    beforeEach(() => {
      vi.spyOn(authToken, 'saveAuthToken').mockImplementation(() => undefined);
      vi.spyOn(authToken, 'dropAuthToken').mockImplementation(() => undefined);
    });

    it('should return to the main page after signing in through the form', async () => {
      const { mockApi, renderApp } = prepareRoute(AppRoute.Login);
      const credentials: AuthorizationData = { email: AUTHORIZED_USER.email, password: 'pass1' };
      mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.OK, { email: credentials.email, token: 'test-token' });
      mockApi.onGet(APIRoute.Favorite).reply(StatusCodes.OK, []);

      renderApp();
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
      await user.type(screen.getByLabelText('E-mail'), credentials.email);
      await user.type(screen.getByLabelText('Password'), credentials.password);
      await user.click(screen.getByRole('button', { name: 'Sign in' }));

      await waitFor(() => expect(browserHistory.location.pathname).toBe(AppRoute.Root));
    });

    it('should return to sign in after signing out from the protected favorites page', async () => {
      const { mockApi, renderApp } = prepareRoute(AppRoute.Favorites, { user: AUTHORIZED_USER });
      mockApi.onDelete(APIRoute.Logout).reply(StatusCodes.NO_CONTENT);

      renderApp();
      await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }));

      expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
    });
  });

  describe('Bookmark interactions', () => {
    it('should update the header count after an offer is saved from the main page', async () => {
      const card: OfferPreview = makeOfferPreview();
      const { mockApi, renderApp } = prepareRoute(AppRoute.Root, {
        user: AUTHORIZED_USER,
        offers: { offers: [card], status: RequestStatus.Succeeded },
        favorites: { ...favorites.getInitialState(), status: RequestStatus.Succeeded },
      });
      mockApi.onPost(`${APIRoute.Favorite}/${card.id}/1`).reply(StatusCodes.OK, { ...card, isFavorite: true });

      renderApp();
      await userEvent.setup().click(within(screen.getByRole('article')).getByRole('button'));

      await waitFor(() => expect(screen.getByTestId('favorites-count')).toHaveTextContent(/^1$/));
    });

    it('should remove the last saved offer from Favorites and update the header count', async () => {
      const card: OfferPreview = makeOfferPreview();
      const { mockApi, renderApp } = prepareRoute(AppRoute.Root, {
        user: AUTHORIZED_USER,
        favorites: { ...favorites.getInitialState(), status: RequestStatus.Succeeded, offers: [card] },
      });
      mockApi.onPost(`${APIRoute.Favorite}/${card.id}/0`).reply(StatusCodes.OK, { ...card, isFavorite: false });

      renderApp();
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
      await user.click(screen.getByRole('link', { name: `${AUTHORIZED_USER.email} 1` }));
      expect(browserHistory.location.pathname).toBe(AppRoute.Favorites);
      const savedOffer: HTMLElement = screen.getByRole('article');
      expect(within(savedOffer).getByRole('link', { name: card.title })).toBeVisible();
      expect(screen.getByTestId('favorites-count')).toHaveTextContent(/^1$/);

      await user.click(within(savedOffer).getByRole('button'));

      expect(await screen.findByText('Nothing yet saved.')).toBeVisible();
      expect(screen.queryByRole('article')).not.toBeInTheDocument();
      expect(screen.getByTestId('favorites-count')).toHaveTextContent(/^0$/);
    });
  });

  describe('Unknown URL', () => {
    beforeEach(() => {
      const { renderApp } = prepareRoute('/unknown-path');
      renderApp();
    });

    it('should render the 404 page', () => {
      expect(screen.getByRole('heading', { name: '404. Page not found' })).toBeVisible();
    });

    it('should link back to the main page', () => {
      expect(screen.getByRole('link', { name: 'Go to main page' })).toHaveAttribute('href', AppRoute.Root);
    });

    it('should navigate home when the return link is clicked', async () => {
      await userEvent.setup().click(screen.getByRole('link', { name: 'Go to main page' }));

      expect(browserHistory.location.pathname).toBe(AppRoute.Root);
    });
  });
});
