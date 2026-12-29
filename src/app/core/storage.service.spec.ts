jest.mock('@capacitor/preferences', () => ({ Preferences: { get: jest.fn(), set: jest.fn() } }));
import { Preferences } from '@capacitor/preferences';
import { StorageService } from './storage.service';

const prefs = Preferences as jest.Mocked<typeof Preferences>;

describe('StorageService', () => {
  const storage = new StorageService();
  beforeEach(() => jest.clearAllMocks());

  it('returns the fallback when nothing is stored', async () => {
    prefs.get.mockResolvedValue({ value: null });
    expect(await storage.get('logs', [])).toEqual([]);
  });

  it('parses stored JSON', async () => {
    prefs.get.mockResolvedValue({ value: '[1,2]' });
    expect(await storage.get<number[]>('logs', [])).toEqual([1, 2]);
    expect(prefs.get).toHaveBeenCalledWith({ key: 'logs' });
  });

  it('falls back when the stored value is corrupt', async () => {
    prefs.get.mockResolvedValue({ value: '{oops' });
    expect(await storage.get('logs', ['x'])).toEqual(['x']);
  });

  it('stores values as JSON', async () => {
    await storage.set('logs', [{ a: 1 }]);
    expect(prefs.set).toHaveBeenCalledWith({ key: 'logs', value: '[{"a":1}]' });
  });
});
