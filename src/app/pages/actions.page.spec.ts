import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { fakeProviders, flush } from '../../testing/fakes';
import { ActionsPage } from './actions.page';

describe('ActionsPage', () => {
  it('creates the action from the form and returns to the dashboard', async () => {
    const fakes = fakeProviders();
    TestBed.configureTestingModule({ providers: [...fakes.providers, provideRouter([])] });
    const store = TestBed.inject(ActionStore);
    await store.load();
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(ActionsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toBe('New action');

    const name = el.querySelector('#name') as HTMLInputElement;
    name.value = 'Bath';
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await flush();

    expect(store.actions().at(-1)).toMatchObject({ name: 'Bath', intervalHours: 3 });
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
