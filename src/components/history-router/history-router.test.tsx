import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory, type MemoryHistory } from 'history';
import { Link } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import HistoryRouter from './history-router';

describe('HistoryRouter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should push a clicked link to the supplied history', async () => {
    const history: MemoryHistory = createMemoryHistory();
    render(<HistoryRouter history={history}><Link to={AppRoute.Login}>Sign in</Link></HistoryRouter>);

    await userEvent.setup().click(screen.getByRole('link', { name: 'Sign in' }));

    expect(history.location.pathname).toBe(AppRoute.Login);
  });

  it('should use the basename when building a link', () => {
    const basename: string = '/six-cities';
    const history: MemoryHistory = createMemoryHistory({ initialEntries: [`${basename}/`] });
    render(<HistoryRouter history={history} basename={basename}><Link to={AppRoute.Login}>Sign in</Link></HistoryRouter>);

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', `${basename}${AppRoute.Login}`);
  });

  it('should unsubscribe from the history on unmount', () => {
    const history: MemoryHistory = createMemoryHistory();
    const stopListening: ReturnType<typeof vi.fn<[], void>> = vi.fn();
    vi.spyOn(history, 'listen').mockReturnValue(stopListening);
    const { unmount } = render(<HistoryRouter history={history} />);

    act(unmount);

    expect(stopListening).toHaveBeenCalledTimes(1);
  });
});
