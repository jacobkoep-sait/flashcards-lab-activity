import { useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../src/components/AppButton";
import { useAppContext } from "../src/context/AppContext";

export default function HomeScreen() {
  const router = useRouter();
  const { state } = useAppContext();

  if (!state.dataLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  const hasSession = state.session !== null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Flashcards App</Text>
      <Text style={styles.subtitle}>pick a deck and start studying</Text>

      <View style={styles.buttons}>
        <AppButton
          title="Choose a deck"
          onPress={() => router.push("/decks")}
        />
        <AppButton
          title="Continue last deck"
          onPress={() => router.push("/study")}
          disabled={!hasSession}
        />
        <AppButton title="Stats" onPress={() => router.push("/stats")} />
      </View>

      {!hasSession && (
        <Text style={styles.hint}>
          No deck in progress yet, choose a deck to start
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f6f6f6",
  },
  loadingText: {
    color: "#666",
  },
  container: {
    flex: 1,
    padding: 18,
    backgroundColor: "#f6f6f6",
    justifyContent: "center",
    gap: 10,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 18,
  },
  buttons: {
    gap: 12,
  },
  hint: {
    marginTop: 16,
    color: "#666",
    textAlign: "center",
  },
});
