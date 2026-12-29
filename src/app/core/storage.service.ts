import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/** JSON key-value storage on top of Capacitor Preferences (localStorage on the web). */
@Injectable({ providedIn: 'root' })
export class StorageService {
  async get<T>(key: string, fallback: T): Promise<T> {
    const { value } = await Preferences.get({ key });
    if (value == null) return fallback;
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }

  async set(key: string, data: unknown): Promise<void> {
    await Preferences.set({ key, value: JSON.stringify(data) });
  }
}
