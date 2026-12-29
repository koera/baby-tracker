export type IconName = 'bottle' | 'diaper' | 'sun' | 'pill' | 'drop' | 'plus';

export const ICONS: Record<IconName, { path: string; bg: string; fg: string }> = {
  bottle: { path: 'M10 3h4M10 3v3h4V3M8 9a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z', bg: '#E3EEF8', fg: '#2F5F8A' },
  diaper: { path: 'M3 7h18v4a9 7 0 0 1-6 6l-3 3-3-3a9 7 0 0 1-6-6z', bg: '#E1EFE9', fg: '#2F6B55' },
  sun: { path: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', bg: '#FCEBDD', fg: '#A04E1C' },
  pill: { path: 'M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7zM8.5 8.5l7 7', bg: '#ECE6F6', fg: '#5B3F96' },
  drop: { path: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', bg: '#F8E2E6', fg: '#9A2F48' },
  plus: { path: 'M12 5v14M5 12h14', bg: 'transparent', fg: '#2F6B55' },
};

export const ACTION_ICON_CHOICES: Exclude<IconName, 'plus'>[] = ['bottle', 'diaper', 'sun', 'pill', 'drop'];
