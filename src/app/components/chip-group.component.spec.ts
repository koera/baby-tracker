import { TestBed } from '@angular/core/testing';
import { ChipGroupComponent } from './chip-group.component';

const options = [{ label: 'Feeding', value: 'f' }, { label: 'Diaper', value: 'd' }];

function setup(selected = 'f') {
  const fixture = TestBed.createComponent(ChipGroupComponent);
  fixture.componentRef.setInput('options', options);
  fixture.componentRef.setInput('selected', selected);
  fixture.detectChanges();
  const chips = () => [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
  return { fixture, chips };
}

describe('ChipGroupComponent', () => {
  it('renders one chip per option and marks the selected one', () => {
    const { chips } = setup('d');
    expect(chips().map((c) => c.textContent?.trim())).toEqual(['Feeding', 'Diaper']);
    expect(chips().map((c) => c.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(chips()[1].classList).toContain('on');
  });

  it('updates the selection when a chip is clicked', () => {
    const { fixture, chips } = setup('f');
    const changed = jest.fn();
    fixture.componentInstance.selected.subscribe(changed);
    chips()[1].click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith('d');
    expect(chips()[1].getAttribute('aria-pressed')).toBe('true');
  });
});
