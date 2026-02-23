import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  isSelected: boolean;
  onPress: () => void;
};

export function DeckCard({ title, isSelected, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.pressable}>
      <View style={[styles.card, isSelected && styles.selected]}>
        <Text style={styles.title}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: "100%",
  },
  card: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
  },
  selected: {
    borderColor: "#111",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
});
