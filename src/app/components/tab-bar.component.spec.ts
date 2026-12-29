import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TabBarComponent } from './tab-bar.component';

@Component({ standalone: true, template: '' })
class Blank {}

describe('TabBarComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: Blank }, { path: 'stats', component: Blank }, { path: 'actions', component: Blank }])],
    }),
  );

  it('links to the three main pages', () => {
    const fixture = TestBed.createComponent(TabBarComponent);
    fixture.detectChanges();
    const links = [...fixture.nativeElement.querySelectorAll('a')] as HTMLAnchorElement[];
    expect(links.map((a) => a.textContent?.trim())).toEqual(['Today', 'Statistics', 'Actions']);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/', '/stats', '/actions']);
  });

  it('highlights only the current page', async () => {
    const fixture = TestBed.createComponent(TabBarComponent);
    await TestBed.inject(Router).navigateByUrl('/stats');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const on = [...fixture.nativeElement.querySelectorAll('a.on')].map((a) => (a as HTMLElement).textContent?.trim());
    expect(on).toEqual(['Statistics']);
  });
});
