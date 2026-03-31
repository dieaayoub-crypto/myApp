import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

import { storageKeys } from '@/constants/storage';
import { athkarItems, tasbeehPhrases } from '@/data';
import { adhanOptions } from '@/data/adhans';
import {
  cancelScheduledReminder,
  requestReminderPermissions,
  scheduleDailyReminder,
} from '@/services/morning-reminder';
import { PersistedAppState } from '@/types/athkar';

interface AppContextValue {
  state: PersistedAppState;
  isHydrating: boolean;
  toggleCompleted: (id: string) => void;
  incrementRepetition: (id: string, target: number) => void;
  resetRepetition: (id: string) => void;
  setFontScale: (value: number) => void;
  incrementTasbeeh: () => void;
  resetTasbeeh: () => void;
  selectTasbeehPhrase: (id: string) => void;
  setSelectedAdhanId: (id: string) => void;
  setCustomTasbeehText: (value: string) => void;
  setMorningReminderEnabled: (enabled: boolean) => Promise<boolean>;
  setMorningReminderTime: (hour: number, minute: number) => Promise<void>;
  setEveningReminderEnabled: (enabled: boolean) => Promise<boolean>;
  setEveningReminderTime: (hour: number, minute: number) => Promise<void>;
  markMorningPromptShown: (dateKey: string) => void;
  markEveningPromptShown: (dateKey: string) => void;
  resetAllProgress: () => Promise<void>;
}

const defaultState: PersistedAppState = {
  completedById: {},
  repetitionProgressById: {},
  fontScale: 1,
  selectedAdhanId: adhanOptions[0]?.id ?? 'makkah-1',
  tasbeehCount: 0,
  selectedTasbeehId: tasbeehPhrases[0]?.id ?? 'tasbeeh-1',
  customTasbeehText: '',
  morningReminderEnabled: false,
  morningReminderHour: 6,
  morningReminderMinute: 0,
  morningReminderNotificationId: null,
  lastMorningPromptDate: null,
  eveningReminderEnabled: false,
  eveningReminderHour: 17,
  eveningReminderMinute: 30,
  eveningReminderNotificationId: null,
  lastEveningPromptDate: null,
};

const AppContext = createContext<AppContextValue | null>(null);
const validAthkarIds = new Set(athkarItems.map((item) => item.id));
const validTasbeehIds = new Set([...tasbeehPhrases.map((phrase) => phrase.id), 'custom']);
const validAdhanIds = new Set(adhanOptions.map((option) => option.id));

function toggleRecordBoolean(record: Record<string, boolean>, id: string) {
  const nextValue = !record[id];

  if (!nextValue) {
    const { [id]: _removed, ...rest } = record;
    return rest;
  }

  return {
    ...record,
    [id]: true,
  };
}

function filterRecordByAllowedIds(record: Record<string, boolean>, allowedIds: Set<string>) {
  return Object.fromEntries(
    Object.entries(record).filter(([id, isEnabled]) => allowedIds.has(id) && isEnabled),
  );
}

function clampFontScale(value: number) {
  return Math.min(1.12, Math.max(0.92, value));
}

function clampHour(value: number) {
  return Math.min(23, Math.max(0, value));
}

function clampMinute(value: number) {
  return Math.min(59, Math.max(0, value));
}

function filterRepetitionProgress(record: Record<string, number>, allowedIds: Set<string>) {
  return Object.fromEntries(
    Object.entries(record).filter(([id, value]) => allowedIds.has(id) && value > 0),
  );
}

function sanitizePersistedState(state: Partial<PersistedAppState>): PersistedAppState {
  const selectedTasbeehId = validTasbeehIds.has(state.selectedTasbeehId ?? '')
    ? state.selectedTasbeehId!
    : defaultState.selectedTasbeehId;
  const selectedAdhanId = validAdhanIds.has(state.selectedAdhanId ?? '')
    ? state.selectedAdhanId!
    : defaultState.selectedAdhanId;

  return {
    completedById: filterRecordByAllowedIds(state.completedById ?? {}, validAthkarIds),
    repetitionProgressById: filterRepetitionProgress(state.repetitionProgressById ?? {}, validAthkarIds),
    fontScale: clampFontScale(state.fontScale ?? defaultState.fontScale),
    selectedAdhanId,
    selectedTasbeehId,
    tasbeehCount: Math.max(0, state.tasbeehCount ?? defaultState.tasbeehCount),
    customTasbeehText: state.customTasbeehText ?? defaultState.customTasbeehText,
    morningReminderEnabled: Boolean(state.morningReminderEnabled),
    morningReminderHour: clampHour(state.morningReminderHour ?? defaultState.morningReminderHour),
    morningReminderMinute: clampMinute(state.morningReminderMinute ?? defaultState.morningReminderMinute),
    morningReminderNotificationId: state.morningReminderNotificationId ?? null,
    lastMorningPromptDate: state.lastMorningPromptDate ?? null,
    eveningReminderEnabled: Boolean(state.eveningReminderEnabled),
    eveningReminderHour: clampHour(state.eveningReminderHour ?? defaultState.eveningReminderHour),
    eveningReminderMinute: clampMinute(state.eveningReminderMinute ?? defaultState.eveningReminderMinute),
    eveningReminderNotificationId: state.eveningReminderNotificationId ?? null,
    lastEveningPromptDate: state.lastEveningPromptDate ?? null,
  };
}

export function AppProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<PersistedAppState>(defaultState);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      try {
        const storedState = await AsyncStorage.getItem(storageKeys.appState);
        if (storedState) {
          const parsed = JSON.parse(storedState) as Partial<PersistedAppState>;
          setState(sanitizePersistedState({
            ...defaultState,
            ...parsed,
          }));
        }
      } catch {
        await AsyncStorage.removeItem(storageKeys.appState);
        setState(defaultState);
      } finally {
        setIsHydrating(false);
      }
    }

    hydrate();
  }, []);

  useEffect(() => {
    if (isHydrating) {
      return;
    }

    AsyncStorage.setItem(storageKeys.appState, JSON.stringify(state));
  }, [isHydrating, state]);

  const value: AppContextValue = {
    state,
    isHydrating,
    toggleCompleted: (id) => {
      setState((current) => {
        const nextCompleted = toggleRecordBoolean(current.completedById, id);

        if (nextCompleted[id]) {
          return {
            ...current,
            completedById: nextCompleted,
          };
        }

        const { [id]: _removedProgress, ...remainingProgress } = current.repetitionProgressById;

        return {
          ...current,
          completedById: nextCompleted,
          repetitionProgressById: remainingProgress,
        };
      });
    },
    incrementRepetition: (id, target) => {
      setState((current) => {
        const currentValue = current.repetitionProgressById[id] ?? 0;
        const nextValue = Math.min(target, currentValue + 1);

        return {
          ...current,
          repetitionProgressById: {
            ...current.repetitionProgressById,
            [id]: nextValue,
          },
          completedById: nextValue >= target
            ? {
                ...current.completedById,
                [id]: true,
              }
            : current.completedById,
        };
      });
    },
    resetRepetition: (id) => {
      setState((current) => {
        const { [id]: _removedProgress, ...remainingProgress } = current.repetitionProgressById;
        const { [id]: _removedCompleted, ...remainingCompleted } = current.completedById;

        return {
          ...current,
          repetitionProgressById: remainingProgress,
          completedById: remainingCompleted,
        };
      });
    },
    setFontScale: (value) => {
      setState((current) => ({
        ...current,
        fontScale: clampFontScale(value),
      }));
    },
    incrementTasbeeh: () => {
      setState((current) => ({
        ...current,
        tasbeehCount: current.tasbeehCount + 1,
      }));
    },
    resetTasbeeh: () => {
      setState((current) => ({
        ...current,
        tasbeehCount: 0,
      }));
    },
    selectTasbeehPhrase: (id) => {
      setState((current) => ({
        ...current,
        selectedTasbeehId: id,
        tasbeehCount: 0,
      }));
    },
    setSelectedAdhanId: (id) => {
      setState((current) => ({
        ...current,
        selectedAdhanId: validAdhanIds.has(id) ? id : current.selectedAdhanId,
      }));
    },
    setCustomTasbeehText: (value) => {
      setState((current) => ({
        ...current,
        customTasbeehText: value,
      }));
    },
    setMorningReminderEnabled: async (enabled) => {
      if (!enabled) {
        await cancelScheduledReminder(state.morningReminderNotificationId);
        setState((current) => ({
          ...current,
          morningReminderEnabled: false,
          morningReminderNotificationId: null,
        }));
        return true;
      }

      const granted = await requestReminderPermissions();

      if (!granted) {
        return false;
      }

      const notificationId = await scheduleDailyReminder(
        'morning',
        state.morningReminderHour,
        state.morningReminderMinute,
        state.morningReminderNotificationId,
      );

      setState((current) => ({
        ...current,
        morningReminderEnabled: true,
        morningReminderNotificationId: notificationId,
      }));
      return true;
    },
    setMorningReminderTime: async (hour, minute) => {
      const nextHour = clampHour(hour);
      const nextMinute = clampMinute(minute);

      let nextNotificationId = state.morningReminderNotificationId;

      if (state.morningReminderEnabled) {
        nextNotificationId = await scheduleDailyReminder(
          'morning',
          nextHour,
          nextMinute,
          state.morningReminderNotificationId,
        );
      }

      setState((current) => ({
        ...current,
        morningReminderHour: nextHour,
        morningReminderMinute: nextMinute,
        morningReminderNotificationId: nextNotificationId,
      }));
    },
    setEveningReminderEnabled: async (enabled) => {
      if (!enabled) {
        await cancelScheduledReminder(state.eveningReminderNotificationId);
        setState((current) => ({
          ...current,
          eveningReminderEnabled: false,
          eveningReminderNotificationId: null,
        }));
        return true;
      }

      const granted = await requestReminderPermissions();

      if (!granted) {
        return false;
      }

      const notificationId = await scheduleDailyReminder(
        'evening',
        state.eveningReminderHour,
        state.eveningReminderMinute,
        state.eveningReminderNotificationId,
      );

      setState((current) => ({
        ...current,
        eveningReminderEnabled: true,
        eveningReminderNotificationId: notificationId,
      }));
      return true;
    },
    setEveningReminderTime: async (hour, minute) => {
      const nextHour = clampHour(hour);
      const nextMinute = clampMinute(minute);

      let nextNotificationId = state.eveningReminderNotificationId;

      if (state.eveningReminderEnabled) {
        nextNotificationId = await scheduleDailyReminder(
          'evening',
          nextHour,
          nextMinute,
          state.eveningReminderNotificationId,
        );
      }

      setState((current) => ({
        ...current,
        eveningReminderHour: nextHour,
        eveningReminderMinute: nextMinute,
        eveningReminderNotificationId: nextNotificationId,
      }));
    },
    markMorningPromptShown: (dateKey) => {
      setState((current) => ({
        ...current,
        lastMorningPromptDate: dateKey,
      }));
    },
    markEveningPromptShown: (dateKey) => {
      setState((current) => ({
        ...current,
        lastEveningPromptDate: dateKey,
      }));
    },
    resetAllProgress: async () => {
      await Promise.all([
        cancelScheduledReminder(state.morningReminderNotificationId),
        cancelScheduledReminder(state.eveningReminderNotificationId),
        AsyncStorage.removeItem(storageKeys.appState),
      ]);
      setState(defaultState);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppStore must be used within AppProvider');
  }

  return context;
}
