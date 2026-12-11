import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import Logo from './logo';

describe('Logo', () => {
  it('should render a standalone image by default', () => {
    render(<Logo />);

    expect(screen.getByRole('img', { name: '6 cities logo' })).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('should link the footer logo to the main page', () => {
    render(<MemoryRouter><Logo withLink isFooterLogo /></MemoryRouter>);

    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', AppRoute.Root);
  });
});
