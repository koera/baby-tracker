import { TestBed } from '@angular/core/testing';
import { ApplicationInitStatus } from '@angular/core';
import { ActionStore } from './core/action-store.service';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { fakeProviders } from '../testing/fakes';

describe('app configuration', () => {
  it('loads the store before the app starts', async () => {
    const fakes = fakeProviders();
    TestBed.configureTestingModule({ providers: [...appConfig.providers, ...fakes.providers] });
    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(TestBed.inject(ActionStore).actions().length).toBeGreaterThan(0);
  });
});
