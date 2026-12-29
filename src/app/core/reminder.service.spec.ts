jest.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: { schedule: jest.fn(), cancel: jest.fn(), requestPermissions: jest.fn() },
}));
import { LocalNotifications } from '@capacitor/local-notifications';
import { DEFAULT_ACTIONS } from './models';
import { ReminderService } from './reminder.service';
import { HOUR, NOW } from '../../testing/fakes';

const ln = LocalNotifications as jest.Mocked<typeof LocalNotifications>;
const feeding = DEFAULT_ACTIONS[0];
const glycemie = DEFAULT_ACTIONS[4];

describe('ReminderService', () => {
  const service = new ReminderService();
  beforeEach(() => {
    jest.clearAllMocks();
    ln.schedule.mockResolvedValue({ notifications: [] });
    ln.cancel.mockResolvedValue();
  });

  it('schedules a notification at last log + interval', async () => {
    await service.schedule(feeding, NOW);
    const arg = ln.schedule.mock.calls[0][0].notifications[0];
    expect(arg.title).toBe('Feeding');
    expect(arg.body).toBe('Time for Feeding');
    expect(arg.id).toBe(service.notificationId('feeding'));
    expect((arg.schedule?.at as Date).getTime()).toBe(NOW + 3 * HOUR);
  });

  it('cancels the previous notification before scheduling a new one', async () => {
    await service.schedule(feeding, NOW);
    expect(ln.cancel).toHaveBeenCalledWith({ notifications: [{ id: service.notificationId('feeding') }] });
    expect(ln.cancel.mock.invocationCallOrder[0]).toBeLessThan(ln.schedule.mock.invocationCallOrder[0]);
  });

  it('does nothing for an action without an interval', async () => {
    await service.schedule(glycemie, NOW);
    expect(ln.schedule).not.toHaveBeenCalled();
  });

  it('never throws when notifications are unavailable', async () => {
    ln.schedule.mockRejectedValue(new Error('not available'));
    await expect(service.schedule(feeding, NOW)).resolves.toBeUndefined();
    ln.cancel.mockRejectedValue(new Error('not available'));
    await expect(service.cancel('feeding')).resolves.toBeUndefined();
  });

  it('gives stable, positive notification ids', () => {
    expect(service.notificationId('feeding')).toBe(service.notificationId('feeding'));
    expect(service.notificationId('feeding')).not.toBe(service.notificationId('diaper'));
    expect(service.notificationId('feeding')).toBeGreaterThan(0);
  });

  it('reports whether permission was granted', async () => {
    ln.requestPermissions.mockResolvedValue({ display: 'granted' });
    expect(await service.requestPermission()).toBe(true);
    ln.requestPermissions.mockResolvedValue({ display: 'denied' });
    expect(await service.requestPermission()).toBe(false);
    ln.requestPermissions.mockRejectedValue(new Error('web'));
    expect(await service.requestPermission()).toBe(false);
  });
});
