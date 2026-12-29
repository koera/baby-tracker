import { TestBed } from '@angular/core/testing';
import { NewAction } from '../core/models';
import { ActionFormComponent } from './action-form.component';

function setup() {
  const fixture = TestBed.createComponent(ActionFormComponent);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const saved: NewAction[] = [];
  fixture.componentInstance.saved.subscribe((a) => saved.push(a));
  const type = (selector: string, value: string) => {
    const input = el.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = (el2: Element | null | undefined) => {
    (el2 as HTMLElement).click();
    fixture.detectChanges();
  };
  const chip = (label: string) => [...el.querySelectorAll('.chip')].find((c) => c.textContent?.trim() === label);
  const saveButton = () => el.querySelector('.save') as HTMLButtonElement;
  return { fixture, el, saved, type, click, chip, saveButton };
}

describe('ActionFormComponent', () => {
  it('cannot be saved without a name', () => {
    const { saveButton, fixture, saved } = setup();
    expect(saveButton().disabled).toBe(true);
    fixture.componentInstance.submit();
    expect(saved).toEqual([]);
  });

  it('saves with the default icon and a 3h reminder', () => {
    const { type, saveButton, el, saved } = setup();
    type('#name', '  Vitamin D ');
    expect(saveButton().disabled).toBe(false);
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    expect(saved).toEqual([{ name: 'Vitamin D', icon: 'bottle', hasValue: false, intervalHours: 3 }]);
  });

  it('saves the chosen icon', () => {
    const { type, click, el, saved, fixture } = setup();
    type('#name', 'Medicine');
    click(el.querySelector('[aria-label=pill]'));
    fixture.componentInstance.submit();
    expect(saved[0].icon).toBe('pill');
    expect(el.querySelector('[aria-label=pill]')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('asks for a unit only when a value is recorded', () => {
    const { el, type, fixture, saved } = setup();
    expect(el.querySelector('#unit')).toBeNull();
    const toggle = el.querySelector('#hasValue') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(el.querySelector('#unit')).not.toBeNull();
    type('#name', 'Glycemie');
    type('#unit', ' mg/dL ');
    fixture.componentInstance.submit();
    expect(saved[0]).toMatchObject({ hasValue: true, unit: 'mg/dL' });
  });

  it('omits an empty unit', () => {
    const { el, type, fixture, saved } = setup();
    const toggle = el.querySelector('#hasValue') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    type('#name', 'Weight');
    fixture.componentInstance.submit();
    expect(saved[0].unit).toBeUndefined();
  });

  it('saves a different reminder interval, or none when turned off', () => {
    const { type, click, chip, fixture, saved } = setup();
    type('#name', 'Bath');
    click(chip('6h'));
    fixture.componentInstance.submit();
    expect(saved[0].intervalHours).toBe(6);
    click(chip('Off'));
    fixture.componentInstance.submit();
    expect(saved[1].intervalHours).toBeUndefined();
  });
});
