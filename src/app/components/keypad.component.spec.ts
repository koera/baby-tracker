import { TestBed } from '@angular/core/testing';
import { KeypadComponent } from './keypad.component';

function setup() {
  const fixture = TestBed.createComponent(KeypadComponent);
  fixture.detectChanges();
  const c = fixture.componentInstance;
  const press = (keys: string) => [...keys].forEach((k) => c.press(k));
  return { fixture, c, press };
}

describe('KeypadComponent', () => {
  it('renders twelve keys, the delete key has an accessible name', () => {
    const { fixture } = setup();
    const buttons = fixture.nativeElement.querySelectorAll('button');
    expect(buttons).toHaveLength(12);
    expect(buttons[11].getAttribute('aria-label')).toBe('Delete');
  });

  it('types digits', () => {
    const { c, press } = setup();
    press('82');
    expect(c.text()).toBe('82');
  });

  it('allows a single decimal point and starts with 0. when the dot comes first', () => {
    const { c, press } = setup();
    press('.5.2');
    expect(c.text()).toBe('0.52');
  });

  it('replaces a lone leading zero', () => {
    const { c, press } = setup();
    press('07');
    expect(c.text()).toBe('7');
  });

  it('limits the length to six characters', () => {
    const { c, press } = setup();
    press('1234567890');
    expect(c.text()).toBe('123456');
  });

  it('deletes the last character and is safe when empty', () => {
    const { c, press } = setup();
    press('82⌫');
    expect(c.text()).toBe('8');
    press('⌫⌫');
    expect(c.text()).toBe('');
  });

  it('reacts to taps on the buttons', () => {
    const { fixture, c } = setup();
    const byText = (t: string) => ([...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[]).find((b) => b.textContent?.trim() === t)!;
    byText('9').click();
    byText('1').click();
    expect(c.text()).toBe('91');
  });
});
