import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

import { storageKeys } from '@/constants/storage';
import { tasbeehPhrases } from '@/data';
import { PersistedAppState } from '@/types/athkar';

interface AppContextValue {
  state: PersistedAppState;
  isHydrating: boolean;
  toggleCompleted: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setFontScale: (value: number) => void;
  incrementTasbeeh: () => void;
  resetTasbeeh: () => void;
  selectTasbeehPhrase: (id: string) => void;
  setCustomTasbeehText: (value: string) => void;
  resetAllProgress: () => void;
}

const defaultState: PersistedAppState = {
  completedById: {},
  favoriteById: {},
  fontScale: 1,
  tasbeehCount: 0,
  selectedTasbeehId: tasbeehPhrases[0]?.id ?? 'tasbeeh-1',
  customTasbeehText: '',
};

const AppContext = createContext<AppContextValue | null>(null);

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

export function AppProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<PersistedAppState>(defaultState);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      try {
        const storedState = await AsyncStorage.getItem(storageKeys.appState);
        if (storedState) {
          const parsed = JSON.parse(storedState) as PersistedAppState;
          setState({
            ...defaultState,
            ...parsed,
          });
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
      setState((current) => ({
        ...current,
        completedById: toggleRecordBoolean(current.completedById, id),
      }));
    },
    toggleFavorite: (id) => {
      setState((current) => ({
        ...current,
        favoriteById: toggleRecordBoolean(current.favoriteById, id),
      }));
    },
    setFontScale: (value) => {
      setState((current) => ({
        ...current,
        fontScale: value,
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
    setCustomTasbeehText: (value) => {
      setState((current) => ({
        ...current,
        customTasbeehText: value,
      }));
    },
    resetAllProgress: () => {
      AsyncStorage.removeItem(storageKeys.appState);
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
