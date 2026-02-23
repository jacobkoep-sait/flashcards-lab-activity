import type { Question } from "../types";

export const questions: Question[] = [
  {
    id: "q1",
    question: "what does useState do?",
    answer: "adds reactive state to a component.",
  },
  {
    id: "q2",
    question: "what triggers a re-render?",
    answer: "state/props changes.",
  },
  {
    id: "q3",
    question: "what is prop drilling?",
    answer: "passing props through many layers unnecessarily.",
  },
  {
    id: "q4",
    question: "what is a route in expo-router?",
    answer: "a screen file mapped from the app folder.",
  },
  {
    id: "q5",
    question: "what is useEffect for?",
    answer: "side effects like data loading/saving.",
  },
];
