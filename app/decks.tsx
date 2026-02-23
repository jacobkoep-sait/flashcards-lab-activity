import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../src/components/AppButton";
import { DeckCard } from "../src/components/DeckCard";
import { useAppContext } from "../src/context/AppContext";
import { decks } from "../src/data/decks";
import type { DeckId } from "../src/types";

export default function DecksScreen() {
  const router = useRouter();
  const { actions } = useAppContext();

  const [selectedDeckId, setSelectedDeckId] = useState<DeckId | null>(null);

  const start = () => {
    if (!selectedDeckId) return;
    actions.startDeck(selectedDeckId);
    router.push("/study");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a deck</Text>

      <FlatList
        data={decks}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <DeckCard
            title={item.title}
            isSelected={item.id === selectedDeckId}
            onPress={() => setSelectedDeckId(item.id)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />

      <AppButton
        title="Start Studying"
        onPress={start}
        disabled={!selectedDeckId}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    gap: 14,
    backgroundColor: "#f6f6f6",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  list: {
    paddingBottom: 10,
  },
});
