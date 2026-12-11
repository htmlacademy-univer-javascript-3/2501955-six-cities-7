import type { Action, BrowserHistory, Location } from 'history';
import { type PropsWithChildren, type ReactElement, useLayoutEffect, useState } from 'react';
import { Router } from 'react-router-dom';

type HistoryRouterProps = PropsWithChildren<{
  history: BrowserHistory;
  basename?: string;
}>;

type HistoryRouterState = {
  action: Action;
  location: Location;
};

function HistoryRouter({ history, basename, children }: HistoryRouterProps): ReactElement {
  const [state, setState] = useState<HistoryRouterState>({
    action: history.action,
    location: history.location
  });

  useLayoutEffect(() => history.listen(setState), [history]);

  return (
    <Router
      basename={basename}
      location={state.location}
      navigationType={state.action}
      navigator={history}
    >
      {children}
    </Router>
  );
}

export default HistoryRouter;
