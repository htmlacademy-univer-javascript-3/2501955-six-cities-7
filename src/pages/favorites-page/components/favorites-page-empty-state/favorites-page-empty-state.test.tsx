import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FavoritesPageEmptyState from './favorites-page-empty-state';

describe('FavoritesPageEmptyState', () => {
  it('should explain that there are no saved offers', () => {
    render(<FavoritesPageEmptyState />);

    expect(screen.getByText('Nothing yet saved.')).toBeVisible();
  });
});
