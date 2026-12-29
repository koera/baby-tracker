import { TestBed } from '@angular/core/testing';
import { ActionStore } from '../core/action-store.service';
import { HOUR, NOW, fakeProviders } from '../../testing/fakes';
import { StatsPage } from './stats.page';

async function setup() {
  const fakes = fakeProviders();
  TestBed.configureTestingModule({ providers: fakes.providers });
  const store = TestBed.inject(ActionStore);
  await store.load();
  // feeding: -4h and -1h; glycemie: 80, 85, 82
  for (const [h, id, v] of [[4, 'feeding', undefined], [1, 'feeding', undefined], [3, 'glycemie', 80], [2, 'glycemie', 85], [0, 'glycemie', 82]] as const) {
    fakes.clock.time = NOW - h * HOUR;
    await store.log(id, v);
  }
  fakes.clock.time = NOW;
  const fixture = TestBed.createComponent(StatsPage);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const chip = (label: string) => ([...el.querySelectorAll('.chip')] as HTMLButtonElement[]).find((c) => c.textContent?.trim() === label)!;
  const kpis = () => [...el.querySelectorAll('.kpi b')].map((b) => b.textContent);
  return { store, fixture, el, chip, kpis };
}

describe('StatsPage', () => {
  it('starts on the first action with a chip per action', async () => {
    const { el, chip } = await setup();
    expect(el.querySelectorAll('.chip')).toHaveLength(5);
    expect(chip('Feeding').classList).toContain('on');
  });

  it('shows today count, average gap and time since last', async () => {
    const { kpis } = await setup();
    expect(kpis()).toEqual(['2', '3h', '1h']);
  });

  it('draws the per-day bar chart without a value chart for plain actions', async () => {
    const { el } = await setup();
    expect(el.querySelector('app-bar-chart')).not.toBeNull();
    expect(el.querySelector('app-line-chart')).toBeNull();
  });

  it('switches action and shows the value chart for value actions', async () => {
    const { chip, fixture, el, kpis } = await setup();
    chip('Glycemie').click();
    fixture.detectChanges();
    expect(chip('Glycemie').classList).toContain('on');
    expect(el.querySelectorAll('app-line-chart circle')).toHaveLength(3);
    expect(kpis()[0]).toBe('3');
  });

  it('shows dashes when an action has no history', async () => {
    const { chip, fixture, kpis } = await setup();
    chip('Medicine').click();
    fixture.detectChanges();
    expect(kpis()).toEqual(['0', '–', '–']);
  });

  it('shows an empty state without actions', async () => {
    const { store, fixture, el } = await setup();
    store.actions.set([]);
    fixture.detectChanges();
    expect(el.textContent).toContain('Add an action to see statistics');
  });
});
