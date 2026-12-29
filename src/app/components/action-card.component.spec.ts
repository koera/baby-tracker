import { TestBed } from '@angular/core/testing';
import { ActionDef, DEFAULT_ACTIONS } from '../core/models';
import { HOUR, MIN, NOW } from '../../testing/fakes';
import { ActionCardComponent } from './action-card.component';

const feeding = DEFAULT_ACTIONS[0];
const glycemie = DEFAULT_ACTIONS[4];

function setup(action: ActionDef, lastAt?: number, lastValue?: number) {
  const fixture = TestBed.createComponent(ActionCardComponent);
  fixture.componentRef.setInput('action', action);
  fixture.componentRef.setInput('lastAt', lastAt);
  fixture.componentRef.setInput('lastValue', lastValue);
  fixture.componentRef.setInput('now', NOW);
  fixture.detectChanges();
  return { fixture, text: (fixture.nativeElement as HTMLElement).textContent ?? '' };
}

describe('ActionCardComponent', () => {
  it('shows the name and that nothing was logged yet', () => {
    const { text } = setup(feeding);
    expect(text).toContain('Feeding');
    expect(text).toContain('Not done yet');
    expect(text).not.toContain('Due now');
  });

  it('treats null (what templates pass for a missing log) as never done', () => {
    const fixture = TestBed.createComponent(ActionCardComponent);
    fixture.componentRef.setInput('action', glycemie);
    fixture.componentRef.setInput('lastAt', null);
    fixture.componentRef.setInput('lastValue', null);
    fixture.componentRef.setInput('now', NOW);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Not done yet');
    expect(text).not.toContain('null');
  });

  it('shows time since the last log and time until the next one', () => {
    const { text } = setup(feeding, NOW - 80 * MIN);
    expect(text).toContain('Last: 1h 20m ago');
    expect(text).toContain('Next in 1h 40m');
  });

  it('shows a due badge and highlights the card once the interval has passed', () => {
    const { fixture, text } = setup(feeding, NOW - 3 * HOUR);
    expect(text).toContain('Due now');
    expect(fixture.nativeElement.querySelector('button').classList).toContain('due');
  });

  it('shows the last value with its unit and invites a new value', () => {
    const { text } = setup(glycemie, NOW - 2 * HOUR, 82);
    expect(text).toContain('Last: 82 mg/dL, 2h ago');
    expect(text).toContain('Tap to add a value');
  });

  it('emits the action when tapped', () => {
    const { fixture } = setup(feeding);
    const tapped = jest.fn();
    fixture.componentInstance.tapped.subscribe(tapped);
    fixture.nativeElement.querySelector('button').click();
    expect(tapped).toHaveBeenCalledWith(feeding);
  });
});
