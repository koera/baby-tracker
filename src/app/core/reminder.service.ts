import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { ActionDef } from './models';

const HOUR = 3_600_000;

/** Schedules one local notification per action: last log + interval. */
@Injectable({ providedIn: 'root' })
export class ReminderService {
  notificationId(actionId: string): number {
    let h = 0;
    for (const c of actionId) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
    return Math.abs(h) % 2_147_483_647 || 1;
  }

  async requestPermission(): Promise<boolean> {
    try {
      return (await LocalNotifications.requestPermissions()).display === 'granted';
    } catch {
      return false;
    }
  }

  async schedule(action: ActionDef, lastLogAt: number): Promise<void> {
    if (!action.intervalHours) return;
    try {
      await this.cancel(action.id);
      await LocalNotifications.schedule({
        notifications: [
          {
            id: this.notificationId(action.id),
            title: action.name,
            body: `Time for ${action.name}`,
            schedule: { at: new Date(lastLogAt + action.intervalHours * HOUR) },
          },
        ],
      });
    } catch {
      /* notifications are best effort (e.g. not available in a browser) */
    }
  }

  async cancel(actionId: string): Promise<void> {
    try {
      await LocalNotifications.cancel({ notifications: [{ id: this.notificationId(actionId) }] });
    } catch {
      /* best effort */
    }
  }
}
