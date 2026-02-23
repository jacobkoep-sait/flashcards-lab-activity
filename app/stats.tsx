import { questions } from "@/src/data/questions";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../src/components/AppButton";
import { DeckCard } from "../src/components/DeckCard";
import { useAppContext } from "../src/context/AppContext";
import { decks } from "../src/data/decks";
import type { DeckId, QuestionId } from "../src/types";

function percent(correct: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export default function StatsScreen() {
  const { state } = useAppContext();

  const [expandedDeckId, setExpandedDeckId] = useState<DeckId | null>(null);

  if (!state.dataLoaded) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Stats</Text>
        <Text style={styles.subtitle}>Loading...</Text>
      </View>
    );
  }

  const hasAnyStats =
    Object.keys(state.stats.byDeck).length > 0 ||
    Object.keys(state.stats.byQuestion).length > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Stats</Text>
      <Text style={styles.subtitle}>Your performance by deck and question</Text>

      {!hasAnyStats && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No stats yet</Text>
          <Text style={styles.emptyText}>
            Study a deck to start building your stats.
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Deck Stats</Text>

        {decks.map((deck) => {
          const deckEntry = state.stats.byDeck[deck.id];
          const correct = deckEntry?.correct ?? 0;
          const wrong = deckEntry?.wrong ?? 0;
          const totalAnswered = correct + wrong;

          const isExpanded = expandedDeckId === deck.id;

          return (
            <View key={deck.id} style={styles.deckBlock}>
              {/* Re-using DeckCard as a clickable header */}
              <DeckCard
                title={deck.title}
                isSelected={isExpanded}
                onPress={() =>
                  setExpandedDeckId((curr) =>
                    curr === deck.id ? null : deck.id,
                  )
                }
              />

              <View style={styles.deckSummary}>
                <Text style={styles.summaryText}>
                  Correct: {correct}
                  {"  "}Wrong: {wrong}
                  {"  "}Answered: {totalAnswered}
                  {"  "}({percent(correct, totalAnswered)}%)
                </Text>
              </View>

              {isExpanded && (
                <View style={styles.questionsPanel}>
                  <Text style={styles.questionsTitle}>Questions</Text>

                  {deck.questionIds.map((qid: QuestionId) => {
                    const q = questions.find((qq) => qq.id === qid);
                    const qEntry = state.stats.byQuestion[qid];
                    const qCorrect = qEntry?.correct ?? 0;
                    const qWrong = qEntry?.wrong ?? 0;
                    const qTotal = qCorrect + qWrong;

                    return (
                      <View key={qid} style={styles.questionRow}>
                        <Text style={styles.questionText} numberOfLines={2}>
                          {q ? q.question : "(Question not found)"}
                        </Text>

                        <Text style={styles.questionStats}>
                          {qCorrect}-{qWrong} ({percent(qCorrect, qTotal)}%)
                        </Text>
                      </View>
                    );
                  })}

                  <View style={styles.collapseButton}>
                    <AppButton
                      title="Collapse"
                      onPress={() => setExpandedDeckId(null)}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 10,
    backgroundColor: "#f6f6f6",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  emptyCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    color: "#666",
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  deckBlock: {
    gap: 8,
  },
  deckSummary: {
    paddingHorizontal: 4,
  },
  summaryText: {
    color: "#333",
  },
  questionsPanel: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
    gap: 10,
  },
  questionsTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#333",
  },
  questionRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    justifyContent: "space-between",
  },
  questionText: {
    flex: 1,
    fontSize: 13,
    color: "#222",
  },
  questionStats: {
    width: 95,
    textAlign: "right",
    fontSize: 13,
    fontWeight: "700",
    color: "#111",
  },
  collapseButton: {
    marginTop: 6,
  },
});
