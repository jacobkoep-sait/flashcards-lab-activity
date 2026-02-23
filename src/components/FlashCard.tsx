import { StyleSheet, Text, View } from "react-native";
import { Question } from "../types";

type Props = {
  question: Question;
  isFlipped: boolean;
};

export function Flashcard({ question, isFlipped }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{isFlipped ? "Answer" : "Question"}</Text>
      <Text style={styles.text}>
        {isFlipped ? question.answer : question.question}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    padding: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
    minHeight: 220,
    justifyContent: "center",
  },
  label: {
    position: "absolute",
    top: 12,
    left: 12,
    fontSize: 12,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  text: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 10,
  },
});
