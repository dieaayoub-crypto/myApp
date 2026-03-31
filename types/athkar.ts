export interface AthkarCategory {
  slug: string;
  title: string;
  description: string;
  icon: string;
  accent: string;
  sourceUrl: string;
  declaredCount: number;
}

export interface AthkarItem {
  id: string;
  categorySlug: string;
  title: string;
  text: string;
  note?: string;
  repeat?: number;
  order: number;
  sourceUrl: string;
}

export interface TasbeehPhrase {
  id: string;
  text: string;
}

export interface AppDataShape {
  categories: AthkarCategory[];
  items: AthkarItem[];
  tasbeehPhrases: TasbeehPhrase[];
}

export interface PersistedAppState {
  completedById: Record<string, boolean>;
  repetitionProgressById: Record<string, number>;
  fontScale: number;
  selectedAdhanId: string;
  tasbeehCount: number;
  selectedTasbeehId: string;
  customTasbeehText: string;
  morningReminderEnabled: boolean;
  morningReminderHour: number;
  morningReminderMinute: number;
  morningReminderNotificationId: string | null;
  lastMorningPromptDate: string | null;
  eveningReminderEnabled: boolean;
  eveningReminderHour: number;
  eveningReminderMinute: number;
  eveningReminderNotificationId: string | null;
  lastEveningPromptDate: string | null;
}
