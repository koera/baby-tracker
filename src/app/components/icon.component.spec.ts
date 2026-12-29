import { TestBed } from '@angular/core/testing';
import { ICONS } from '../shared/icons';
import { IconComponent } from './icon.component';

describe('IconComponent', () => {
  it('draws the path and colours of the named icon', () => {
    const fixture = TestBed.createComponent(IconComponent);
    fixture.componentRef.setInput('name', 'drop');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('path')?.getAttribute('d')).toBe(ICONS.drop.path);
    expect(el.querySelector('svg')?.getAttribute('stroke')).toBe(ICONS.drop.fg);
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect((el.querySelector('.ic') as HTMLElement).style.background).not.toBe('');
  });

  it('updates when the name changes', () => {
    const fixture = TestBed.createComponent(IconComponent);
    fixture.componentRef.setInput('name', 'pill');
    fixture.detectChanges();
    fixture.componentRef.setInput('name', 'sun');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('path').getAttribute('d')).toBe(ICONS.sun.path);
  });
});
