import { useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { useAppContext } from "../../src/context/AppContext";
import { decks } from "../../src/data/decks";

export default function ResultsScreen() {
  const router = useRouter();
  const { state, actions } = useAppContext();

  // If there's no session (or data not loaded), go home
  useEffect(() => {
    if (state.dataLoaded && !state.session) {
      router.dismissAll();
    }
  }, [state.dataLoaded, state.session]);

  const session = state.session;

  const activeDeck = decks.find((d) => d.id === session?.activeDeckId) ?? null;

  if (!state.dataLoaded || !session || !activeDeck) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading Results...</Text>
      </View>
    );
  }

  const total = activeDeck.questionIds.length;
  const correct = session.correct;
  const wrong = total - correct;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Results</Text>
      <Text style={styles.subtitle}>{activeDeck.title}</Text>

      <View style={styles.card}>
        <Text style={styles.big}>{percent}%</Text>
        <Text style={styles.line}>Correct: {correct}</Text>
        <Text style={styles.line}>Wrong: {wrong}</Text>
        <Text style={styles.line}>Total: {total}</Text>
      </View>

      <View style={styles.buttons}>
        <AppButton
          title="Study Again"
          onPress={() => {
            actions.restartDeck();
            router.replace("/study");
          }}
        />
        <AppButton
          title="Home"
          onPress={() => {
            actions.clearSession();
            router.dismissAll();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    gap: 12,
    backgroundColor: "#f6f6f6",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 10,
  },
  card: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
    gap: 8,
  },
  big: {
    fontSize: 44,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 6,
  },
  line: {
    fontSize: 16,
    textAlign: "center",
  },
  buttons: {
    gap: 12,
    marginTop: 12,
  },
});
