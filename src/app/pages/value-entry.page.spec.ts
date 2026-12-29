import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { fakeProviders, flush } from '../../testing/fakes';
import { ValueEntryPage } from './value-entry.page';

async function setup(id = 'glycemie') {
  const fakes = fakeProviders();
  TestBed.configureTestingModule({ providers: [...fakes.providers, provideRouter([])] });
  const store = TestBed.inject(ActionStore);
  await store.load();
  const router = TestBed.inject(Router);
  const navigate = jest.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  const fixture = TestBed.createComponent(ValueEntryPage);
  fixture.componentRef.setInput('id', id);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const key = (k: string) => ([...el.querySelectorAll('.key')] as HTMLButtonElement[]).find((b) => b.textContent?.trim() === k)!;
  const type = (keys: string) => {
    [...keys].forEach((k) => key(k).click());
    fixture.detectChanges();
  };
  const save = () => el.querySelector('.save') as HTMLButtonElement;
  return { store, fixture, el, key, type, save, navigate };
}

describe('ValueEntryPage', () => {
  it('shows the action name and unit', async () => {
    const { el } = await setup();
    expect(el.querySelector('h1')?.textContent).toBe('Glycemie');
    expect(el.querySelector('.unit')?.textContent).toBe('mg/dL');
    expect(el.querySelector('.num')?.textContent).toBe('0');
  });

  it('shows the previous value as a reference', async () => {
    const { store, fixture, el } = await setup();
    await store.log('glycemie', 85);
    fixture.detectChanges();
    expect(el.textContent).toContain('Last value 85');
  });

  it('displays what is typed and enables saving', async () => {
    const { el, type, save } = await setup();
    expect(save().disabled).toBe(true);
    type('82');
    expect(el.querySelector('.num')?.textContent).toBe('82');
    expect(save().disabled).toBe(false);
  });

  it('does not allow saving an unfinished decimal', async () => {
    const { type, save } = await setup();
    type('.');
    expect(save().disabled).toBe(true); // "0."
    type('5');
    expect(save().disabled).toBe(false); // "0.5"
  });

  it('logs the value and returns to the dashboard', async () => {
    const { store, type, save, navigate } = await setup();
    type('82.5');
    save().click();
    await flush();
    expect(store.lastLog('glycemie')?.value).toBe(82.5);
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('explains when the action does not exist', async () => {
    const { el } = await setup('nope');
    expect(el.textContent).toContain('no longer exists');
  });
});
