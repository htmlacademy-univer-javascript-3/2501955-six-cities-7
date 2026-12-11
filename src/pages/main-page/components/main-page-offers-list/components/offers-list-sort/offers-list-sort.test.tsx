import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { OffersListSortState } from '../../enums/offers-list-sort-state';
import OffersListSort from './offers-list-sort';

describe('OffersListSort', () => {
  let onSortStateChange: Mock<[OffersListSortState], void>;

  beforeEach(() => {
    onSortStateChange = vi.fn();
    render(<OffersListSort activeSortState={OffersListSortState.TopRatedFirst} onSortStateChange={onSortStateChange} />);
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

  it('should toggle the sorting options when the current value is clicked', async () => {
    const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
    const trigger: HTMLElement = screen.getByTestId('sorting-trigger');
    expect(trigger).toHaveTextContent(OffersListSortState.TopRatedFirst);

    await user.click(trigger);

    expect(screen.getByRole('list')).toHaveClass('places__options--opened');

    await user.click(trigger);

    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('should notify the parent and close the options after a new selection', async () => {
    const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
    await user.click(screen.getByTestId('sorting-trigger'));
    await user.click(within(screen.getByRole('list')).getByText(OffersListSortState.PriceLowToHigh));

    expect(onSortStateChange).toHaveBeenCalledWith(OffersListSortState.PriceLowToHigh);
    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('should not notify the parent when selecting the current option', async () => {
    const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
    await user.click(screen.getByTestId('sorting-trigger'));
    await user.click(within(screen.getByRole('list')).getByText(OffersListSortState.TopRatedFirst));

    expect(onSortStateChange).not.toHaveBeenCalled();
  });
});
