// src/context/AppContext.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { AppState, DeckId, QuestionId, StatsEntry } from "../types";

const STORAGE_KEY = "flashcards.appState.v1";

type AppActions = {
  startDeck: (deckId: DeckId) => void;
  submitAndAdvance: (
    deckId: DeckId,
    questionId: QuestionId,
    correct: boolean,
    isLastQuestion: boolean,
  ) => void;
  restartDeck: () => void;
  clearSession: () => void;
};

type AppContextValue = {
  state: AppState;
  actions: AppActions;
};

const AppContext = createContext<AppContextValue | null>(null);

function updateStatsEntry(
  entry: StatsEntry | undefined,
  correct: boolean,
): StatsEntry {
  return {
    correct: (entry?.correct ?? 0) + (correct ? 1 : 0),
    wrong: (entry?.wrong ?? 0) + (!correct ? 1 : 0),
  };
}

const initialState: AppState = {
  dataLoaded: false,
  session: null,
  stats: {
    byDeck: {},
    byQuestion: {},
  },
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);

  // 1) load persisted state once
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as any;
          setState({
            dataLoaded: true,
            session: saved.session ?? null,
            stats: saved.stats ?? { byDeck: {}, byQuestion: {} },
          });
        } else {
          setState((s) => ({ ...s, dataLoaded: true }));
        }
      } catch (e) {
        // if something goes wrong, still let the app run with defaults
        setState((s) => ({ ...s, dataLoaded: true }));
      }
    };

    load();
  }, []);

  // 2) save whenever state changes (after initial load)
  useEffect(() => {
    if (!state.dataLoaded) return;

    const save = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.log("Error saving state: ", e);
      }
    };

    save();
  }, [state]);

  const actions: AppActions = {
    startDeck(deckId) {
      setState((s) => ({
        ...s,
        session: {
          activeDeckId: deckId,
          currentQuestionIndex: 0,
          correct: 0,
        },
      }));
    },

    submitAndAdvance(deckId, questionId, correct, isLastQuestion) {
      setState((s) => {
        const updatedCorrect = s.session
          ? s.session.correct + (correct ? 1 : 0)
          : correct
            ? 1
            : 0;

        const updatedSession = s.session
          ? {
              ...s.session,
              correct: updatedCorrect,
              currentQuestionIndex: isLastQuestion
                ? s.session.currentQuestionIndex
                : s.session.currentQuestionIndex + 1,
            }
          : null;

        return {
          ...s,
          session: updatedSession,
          stats: {
            byDeck: {
              ...s.stats.byDeck,
              [deckId]: updateStatsEntry(s.stats.byDeck[deckId], correct),
            },
            byQuestion: {
              ...s.stats.byQuestion,
              [questionId]: updateStatsEntry(
                s.stats.byQuestion[questionId],
                correct,
              ),
            },
          },
        };
      });
    },

    restartDeck() {
      setState((s) => {
        if (!s.session) return s;
        return {
          ...s,
          session: {
            ...s.session,
            currentQuestionIndex: 0,
            correct: 0,
          },
        };
      });
    },

    clearSession() {
      setState((s) => ({
        ...s,
        session: null,
      }));
    },
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}
