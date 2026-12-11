import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import MainPageTabs from './main-page-tabs';

describe('MainPageTabs', () => {
  beforeEach(() => {
    render(<MainPageTabs activeTab={CityName.Amsterdam} onTabChange={vi.fn()} />);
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
});
