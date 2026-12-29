import { TestBed } from '@angular/core/testing';
import { BarChartComponent } from './bar-chart.component';

function render(data: { label: string; value: number }[]) {
  const fixture = TestBed.createComponent(BarChartComponent);
  fixture.componentRef.setInput('data', data);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { el, bars: [...el.querySelectorAll('.bar')] as HTMLElement[] };
}

describe('BarChartComponent', () => {
  const data = [{ label: 'Sun', value: 2 }, { label: 'Mon', value: 4 }];

  it('scales bars to the largest value', () => {
    const { bars } = render(data);
    expect(bars.map((b) => b.style.height)).toEqual(['60px', '120px']);
  });

  it('highlights the last bar (today)', () => {
    const { bars } = render(data);
    expect(bars.map((b) => b.classList.contains('today'))).toEqual([false, true]);
  });

  it('shows a label under each bar', () => {
    const { el } = render(data);
    expect([...el.querySelectorAll('.sub')].map((s) => s.textContent)).toEqual(['Sun', 'Mon']);
  });

  it('draws empty bars when every value is zero', () => {
    const { bars } = render([{ label: 'Mon', value: 0 }]);
    expect(bars[0].style.height).toBe('0px');
  });

  it('describes the data for screen readers', () => {
    const { el } = render(data);
    expect(el.querySelector('[role=img]')?.getAttribute('aria-label')).toBe('Sun 2, Mon 4');
  });
});
