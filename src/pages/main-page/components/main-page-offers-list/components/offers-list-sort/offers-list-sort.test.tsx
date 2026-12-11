import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OffersListSortState } from '../../enums/offers-list-sort-state';
import OffersListSort from './offers-list-sort';

describe('OffersListSort', () => {
  beforeEach(() => {
    render(<OffersListSort activeSortState={OffersListSortState.TopRatedFirst} onSortStateChange={vi.fn()} />);
  });

  it('should list the supported sorting options', () => {
    const options: HTMLElement[] = screen.getAllByRole('listitem');

    expect(options.map((option) => option.textContent)).toEqual([
      'Popular', 'Price: low to high', 'Price: high to low', 'Top rated first',
    ]);
  });

  it('should mark the current sorting option as active', () => {
    expect(screen.getAllByRole('listitem').find((option) => option.classList.contains('places__option--active')))
      .toHaveTextContent('Top rated first');
  });
});
