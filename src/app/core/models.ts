export type ActionIcon = 'bottle' | 'diaper' | 'sun' | 'pill' | 'drop';

export interface ActionDef {
  id: string;
  name: string;
  icon: ActionIcon;
  hasValue: boolean;
  unit?: string;
  /** Remind the parent when the last log is older than this many hours. */
  intervalHours?: number;
}
export type NewAction = Omit<ActionDef, 'id'>;

export interface LogEntry {
  id: string;
  actionId: string;
  timestamp: number;
  value?: number;
}

export const DEFAULT_ACTIONS: ActionDef[] = [
  { id: 'feeding', name: 'Feeding', icon: 'bottle', hasValue: false, intervalHours: 3 },
  { id: 'diaper', name: 'Diaper', icon: 'diaper', hasValue: false, intervalHours: 3 },
  { id: 'vitamin-d', name: 'Vitamin D', icon: 'sun', hasValue: false, intervalHours: 24 },
  { id: 'medicine', name: 'Medicine', icon: 'pill', hasValue: false, intervalHours: 8 },
  { id: 'glycemie', name: 'Glycemie', icon: 'drop', hasValue: true, unit: 'mg/dL' },
];
