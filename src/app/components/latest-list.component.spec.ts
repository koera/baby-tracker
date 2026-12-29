import { TestBed } from '@angular/core/testing';
import { DEFAULT_ACTIONS } from '../core/models';
import { NOW } from '../../testing/fakes';
import { LatestListComponent } from './latest-list.component';

function render(entries: { id: string; actionId: string; timestamp: number; value?: number }[]) {
  const fixture = TestBed.createComponent(LatestListComponent);
  fixture.componentRef.setInput('entries', entries);
  fixture.componentRef.setInput('actions', DEFAULT_ACTIONS);
  fixture.detectChanges();
  return [...fixture.nativeElement.querySelectorAll('.row')].map((r) => (r as HTMLElement).textContent?.replace(/\s+/g, ' ').trim());
}

describe('LatestListComponent', () => {
  it('lists each entry with its name and clock time', () => {
    expect(render([{ id: '1', actionId: 'diaper', timestamp: NOW }])).toEqual(['Diaper14:32']);
  });

  it('appends the value of value entries', () => {
    expect(render([{ id: '1', actionId: 'glycemie', timestamp: NOW, value: 82 }])).toEqual(['Glycemie 8214:32']);
  });

  it('skips entries of deleted actions', () => {
    expect(render([{ id: '1', actionId: 'gone', timestamp: NOW }])).toEqual([]);
  });

  it('shows a hint when empty', () => {
    const fixture = TestBed.createComponent(LatestListComponent);
    fixture.componentRef.setInput('entries', []);
    fixture.componentRef.setInput('actions', DEFAULT_ACTIONS);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nothing logged yet');
  });
});
