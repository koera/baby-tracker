import { TestBed } from '@angular/core/testing';
import { ActionStore } from './action-store.service';
import { DEFAULT_ACTIONS } from './models';
import { HOUR, NOW, fakeProviders } from '../../testing/fakes';

describe('ActionStore', () => {
  let store: ActionStore;
  let fakes: ReturnType<typeof fakeProviders>;

  beforeEach(async () => {
    fakes = fakeProviders();
    TestBed.configureTestingModule({ providers: fakes.providers });
    store = TestBed.inject(ActionStore);
    await store.load();
  });

  it('starts with the default actions and no logs', () => {
    expect(store.actions()).toEqual(DEFAULT_ACTIONS);
    expect(store.logs()).toEqual([]);
  });

  it('loads persisted actions and logs', async () => {
    fakes.storage.data.set('actions', JSON.stringify([DEFAULT_ACTIONS[0]]));
    fakes.storage.data.set(
      'logs',
      JSON.stringify([{ id: 'l1', actionId: 'feeding', timestamp: NOW }])
    );
    await store.load();
    expect(store.actions()).toHaveLength(1);
    expect(store.logs()[0].id).toBe('l1');
  });

  it('logs an action with the current time, persists it and schedules the reminder', async () => {
    const entry = await store.log('feeding');
    expect(entry).toMatchObject({ actionId: 'feeding', timestamp: NOW });
    expect(entry.value).toBeUndefined();
    expect(JSON.parse(fakes.storage.data.get('logs') as string)).toHaveLength(
      1
    );
    expect(fakes.reminders.scheduled).toEqual([
      { actionId: 'feeding', from: NOW },
    ]);
  });

  it('stores the value of a value action', async () => {
    const entry = await store.log('glycemie', 82);
    expect(entry.value).toBe(82);
  });

  it('finds the most recent log of an action', async () => {
    await store.log('feeding');
    fakes.clock.time = NOW + HOUR;
    const second = await store.log('feeding');
    await store.log('diaper');
    expect(store.lastLog('feeding')?.id).toBe(second.id);
    expect(store.lastLog('medicine')).toBeUndefined();
  });

  it('keeps the five newest entries in latest(), newest first', async () => {
    for (let i = 0; i < 7; i++) {
      fakes.clock.time = NOW + i * HOUR;
      await store.log('feeding');
    }
    const times = store.latest().map((e) => e.timestamp);
    expect(times).toHaveLength(5);
    expect(times[0]).toBe(NOW + 6 * HOUR);
  });

  it('undo removes the entry and reschedules from the previous log', async () => {
    const first = await store.log('feeding');
    fakes.clock.time = NOW + HOUR;
    const second = await store.log('feeding');
    await store.undo(second.id);
    expect(store.logs().map((e) => e.id)).toEqual([first.id]);
    expect(fakes.reminders.scheduled.at(-1)).toEqual({
      actionId: 'feeding',
      from: NOW,
    });
  });

  it('undo of the only log cancels the reminder', async () => {
    const only = await store.log('feeding');
    await store.undo(only.id);
    expect(store.logs()).toEqual([]);
    expect(fakes.reminders.cancelled).toEqual(['feeding']);
  });

  it('undo of an unknown entry changes nothing', async () => {
    await store.undo('nope');
    expect(fakes.reminders.cancelled).toEqual([]);
  });

  it('adds a custom action with a generated id and persists it', async () => {
    const created = await store.addAction({
      name: 'Bath',
      icon: 'drop',
      hasValue: false,
    });
    expect(created.id).toBeTruthy();
    expect(store.actionById(created.id)?.name).toBe('Bath');
    expect(
      JSON.parse(fakes.storage.data.get('actions') as string)
    ).toHaveLength(DEFAULT_ACTIONS.length + 1);
  });

  it('updates an action in place and keeps its id and logs', async () => {
    await store.log('feeding');
    await store.updateAction('feeding', {
      name: 'Milk',
      icon: 'bottle',
      hasValue: false,
      intervalHours: 4,
    });
    expect(store.actionById('feeding')).toMatchObject({
      id: 'feeding',
      name: 'Milk',
      intervalHours: 4,
    });
    expect(store.logs()).toHaveLength(1);
    expect(
      JSON.parse(fakes.storage.data.get('actions') as string).find(
        (a: { id: string }) => a.id === 'feeding'
      ).name
    ).toBe('Milk');
  });

  it('reschedules from the last log with the new interval', async () => {
    await store.log('feeding');
    await store.updateAction('feeding', {
      name: 'Feeding',
      icon: 'bottle',
      hasValue: false,
      intervalHours: 4,
    });
    expect(fakes.reminders.scheduled.at(-1)).toEqual({
      actionId: 'feeding',
      from: NOW,
    });
  });

  it('cancels the reminder when the interval is removed', async () => {
    await store.log('feeding');
    await store.updateAction('feeding', {
      name: 'Feeding',
      icon: 'bottle',
      hasValue: false,
    });
    expect(fakes.reminders.cancelled).toContain('feeding');
  });

  it('ignores an unknown action id', async () => {
    expect(
      await store.updateAction('nope', {
        name: 'X',
        icon: 'pill',
        hasValue: false,
      })
    ).toBeUndefined();
  });
});
