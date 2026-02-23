export type DeckId = string;
export type QuestionId = string;

export type Deck = {
  id: DeckId;
  title: string;
  questionIds: string[];
};

export type Question = {
  id: QuestionId;
  question: string;
  answer: string;
};

export type StatsEntry = {
  correct: number;
  wrong: number;
};

export type Stats = {
  byDeck: Record<DeckId, StatsEntry>;
  byQuestion: Record<QuestionId, StatsEntry>;
};

type SessionState = {
  activeDeckId: DeckId;
  currentQuestionIndex: number;
  correct: number;
  // later with shuffling:
  // questionOrder: QuestionId[];
};

export type AppState = {
  dataLoaded: boolean;
  session: SessionState | null;
  stats: Stats;
};
