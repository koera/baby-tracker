import { TestBed } from '@angular/core/testing';
import { LineChartComponent } from './line-chart.component';

function render(values: number[], unit = 'mg/dL') {
  const fixture = TestBed.createComponent(LineChartComponent);
  fixture.componentRef.setInput('values', values);
  fixture.componentRef.setInput('unit', unit);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('LineChartComponent', () => {
  it('asks for more values when there are fewer than two', () => {
    expect(render([82]).textContent).toContain('Add at least two values');
    expect(render([]).querySelector('svg')).toBeNull();
  });

  it('draws one point per value and a connecting line', () => {
    const el = render([80, 90, 85]);
    expect(el.querySelectorAll('circle')).toHaveLength(3);
    expect(el.querySelector('polyline')?.getAttribute('points')?.split(' ')).toHaveLength(3);
  });

  it('places higher values higher up the chart (smaller y)', () => {
    const el = render([70, 90]);
    const [low, high] = [...el.querySelectorAll('circle')].map((c) => Number(c.getAttribute('cy')));
    expect(high).toBeLessThan(low);
  });

  it('copes with identical values', () => {
    const el = render([82, 82, 82]);
    expect(el.querySelectorAll('circle')).toHaveLength(3);
  });

  it('describes the data for screen readers', () => {
    expect(render([80, 90]).querySelector('svg')?.getAttribute('aria-label')).toBe('Values: 80, 90 mg/dL');
  });
});
