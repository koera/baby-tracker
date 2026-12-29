import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { HOUR, NOW, fakeProviders, flush } from '../../testing/fakes';
import { TodayPage } from './today.page';

async function setup() {
  const fakes = fakeProviders();
  TestBed.configureTestingModule({ providers: [...fakes.providers, provideRouter([])] });
  const store = TestBed.inject(ActionStore);
  await store.load();
  const fixture = TestBed.createComponent(TodayPage);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const card = (name: string) => ([...el.querySelectorAll('app-action-card button')] as HTMLButtonElement[]).find((b) => b.textContent?.includes(name))!;
  return { fakes, store, fixture, el, card };
}

describe('TodayPage', () => {
  afterEach(() => jest.useRealTimers());

  it('shows the date, one card per action and an add button', async () => {
    const { el } = await setup();
    expect(el.querySelector('.sub')?.textContent).toMatch(/Monday 14 December/);
    expect(el.querySelectorAll('app-action-card')).toHaveLength(5);
    expect(el.querySelector('a.add')?.getAttribute('href')).toBe('/actions');
  });

  it('logs an action when its card is tapped and offers undo', async () => {
    const { store, card, fixture, el } = await setup();
    card('Feeding').click();
    await flush();
    fixture.detectChanges();
    expect(store.logs()).toHaveLength(1);
    expect(el.querySelector('.toast')?.textContent).toContain('Logged Feeding');
    expect(card('Feeding').textContent).toContain('Last: <1m ago');
    expect(el.querySelector('app-latest-list')?.textContent).toContain('Feeding');
  });

  it('undoes the last log', async () => {
    const { store, card, fixture, el } = await setup();
    card('Diaper').click();
    await flush();
    fixture.detectChanges();
    (el.querySelector('.toast button') as HTMLButtonElement).click();
    await flush();
    fixture.detectChanges();
    expect(store.logs()).toEqual([]);
    expect(el.querySelector('.toast')).toBeNull();
  });

  it('opens the value screen for actions that record a value', async () => {
    const { card } = await setup();
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    card('Glycemie').click();
    await flush();
    expect(navigate).toHaveBeenCalledWith(['/value', 'glycemie']);
  });

  it('refreshes the due state every 30 seconds', async () => {
    const { fakes, store, el, fixture } = await setup();
    await store.log('feeding');
    fixture.destroy();
    jest.useFakeTimers();
    const again = TestBed.createComponent(TodayPage);
    again.detectChanges();
    expect(again.nativeElement.textContent).not.toContain('Due now');
    fakes.clock.time = NOW + 3 * HOUR;
    jest.advanceTimersByTime(30_000);
    again.detectChanges();
    expect(again.nativeElement.textContent).toContain('Due now');
    expect(el).toBeTruthy();
  });

  it('stops the timer when destroyed', async () => {
    const { fixture } = await setup();
    const spy = jest.spyOn(globalThis, 'clearInterval');
    fixture.destroy();
    expect(spy).toHaveBeenCalled();
  });
});
