import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import MainPageTabs from './main-page-tabs';

describe('MainPageTabs', () => {
  let onTabChange: Mock<[CityName], void>;

  beforeEach(() => {
    onTabChange = vi.fn();
    render(<MainPageTabs activeTab={CityName.Amsterdam} onTabChange={onTabChange} />);
  });

  it('should list all six cities in order', () => {
    const tabs: HTMLElement[] = screen.getAllByRole('link');

    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'Paris', 'Cologne', 'Brussels', 'Amsterdam', 'Hamburg', 'Dusseldorf',
    ]);
  });

  it('should mark only the selected city as active', () => {
    const activeTabs: HTMLElement[] = screen.getAllByRole('link').filter((tab) => tab.classList.contains('tabs__item--active'));

    expect(screen.getByRole('link', { name: 'Amsterdam' })).toHaveClass('tabs__item--active');
    expect(activeTabs).toHaveLength(1);
  });

  it('should notify the parent when another city is clicked', async () => {
    await userEvent.setup().click(screen.getByRole('link', { name: CityName.Paris }));

    expect(onTabChange).toHaveBeenCalledWith(CityName.Paris);
  });

  it('should not notify the parent when the active city is clicked', async () => {
    await userEvent.setup().click(screen.getByRole('link', { name: CityName.Amsterdam }));

    expect(onTabChange).not.toHaveBeenCalled();
  });
});
