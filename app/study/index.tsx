import { Flashcard } from "@/src/components/FlashCard";
import { questions } from "@/src/data/questions";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { useAppContext } from "../../src/context/AppContext";
import { decks } from "../../src/data/decks";

export default function StudyScreen() {
  const router = useRouter();
  const { state, actions } = useAppContext();

  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedCorrect, setSelectedCorrect] = useState<boolean | null>(null);

  // If there's no session, kick them back home
  useEffect(() => {
    if (state.dataLoaded && !state.session) {
      router.dismissAll();
    }
  }, [state.dataLoaded, state.session]);

  const session = state.session;
  const activeDeck = decks.find((d) => d.id === session?.activeDeckId) ?? null;

  const currentQuestion =
    questions.find(
      (q) =>
        q.id === activeDeck?.questionIds[session?.currentQuestionIndex ?? 0],
    ) ?? null;

  if (!state.dataLoaded) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading...</Text>
      </View>
    );
  }

  if (!session || !activeDeck || !currentQuestion) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading Study Session...</Text>
      </View>
    );
  }

  const totalQuestions = activeDeck.questionIds.length;
  const questionNumber = session.currentQuestionIndex + 1;
  const isLastQuestion = questionNumber === totalQuestions;

  const canChooseOutcome = isFlipped; // only choose once flipped
  const canGoNext = selectedCorrect !== null;

  const onNext = () => {
    if (selectedCorrect === null) return;

    actions.submitAndAdvance(
      activeDeck.id,
      currentQuestion.id,
      selectedCorrect,
      isLastQuestion,
    );

    // Reset local UI state for the next card (or results)
    setIsFlipped(false);
    setSelectedCorrect(null);

    if (isLastQuestion) {
      router.replace("/study/results");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{activeDeck.title}</Text>
      <Text style={styles.subtitle}>
        Card {questionNumber} / {totalQuestions}
      </Text>

      <Flashcard question={currentQuestion} isFlipped={isFlipped} />

      <View style={styles.controls}>
        <AppButton
          title={isFlipped ? "Show Question" : "Flip Card"}
          onPress={() => setIsFlipped((v) => !v)}
        />

        {isFlipped && (
          <View style={styles.outcomeRow}>
            <AppButton
              title="Correct"
              onPress={() => setSelectedCorrect(true)}
              disabled={!canChooseOutcome || selectedCorrect === true}
            />
            <AppButton
              title="Wrong"
              onPress={() => setSelectedCorrect(false)}
              disabled={!canChooseOutcome || selectedCorrect === false}
            />
          </View>
        )}

        <AppButton
          title={isLastQuestion ? "Finish" : "Next"}
          onPress={onNext}
          disabled={!canGoNext}
        />

        {isFlipped && selectedCorrect === null && (
          <Text style={styles.hint}>Choose Correct or Wrong to continue.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    gap: 10,
    backgroundColor: "#f6f6f6",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  controls: {
    gap: 12,
    marginTop: 12,
  },
  outcomeRow: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  hint: {
    color: "#666",
    textAlign: "center",
  },
});
