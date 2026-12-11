import { act, renderHook, type RenderHookResult } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { useMainPageOffers } from './use-main-page-offers';

type HookResult = RenderHookResult<ReturnType<typeof useMainPageOffers>, unknown>;

describe('useMainPageOffers', () => {
  const parisOffer: OfferPreview = makeOfferPreview({ id: 'paris-offer' });
  const cologneOffer: OfferPreview = makeOfferPreview({
    id: 'cologne-offer',
    city: { ...parisOffer.city, name: CityName.Cologne },
  });
  let hook: HookResult;

  beforeEach(() => {
    const { wrapper } = createTestProviders({
      offers: { offers: [parisOffer, cologneOffer], status: RequestStatus.Succeeded },
    });
    hook = renderHook(useMainPageOffers, { wrapper });
  });

  it('should expose offers from the selected city', () => {
    expect(hook.result.current.activeTabOffers).toEqual([parisOffer]);
  });

  it('should map the selected city offers to map points', () => {
    expect(hook.result.current.points).toEqual([{ id: parisOffer.id, ...parisOffer.location }]);
  });

  it('should update the hovered offer', () => {
    act(() => hook.result.current.handleOfferHover(parisOffer.id));

    expect(hook.result.current.hoveredOfferId).toBe(parisOffer.id);
  });

  it('should update the selected city on tab change', () => {
    act(() => hook.result.current.handleTabChange(CityName.Cologne));

    expect(hook.result.current.activeTab).toBe(CityName.Cologne);
  });

  it('should clear the hovered offer on tab change', () => {
    act(() => hook.result.current.handleOfferHover(parisOffer.id));

    act(() => hook.result.current.handleTabChange(CityName.Cologne));

    expect(hook.result.current.hoveredOfferId).toBeNull();
  });
});
