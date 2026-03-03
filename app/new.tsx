// app/decks/new.tsx
import { AppButton } from "@/src/components/AppButton";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Yup from "yup";

type QuestionForm = {
  question: string;
  answer: string;
};

type FormValues = {
  title: string;
  questions: QuestionForm[];
};

const MAX_QUESTIONS = 30;

const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(2, "Title is too short")
    .max(60, "Title is too long")
    .required("Title is required"),
  questions: Yup.array()
    .of(
      Yup.object({
        question: Yup.string()
          .trim()
          .min(1, "Question is required")
          .max(200, "Question is too long")
          .required("Question is required"),
        answer: Yup.string()
          .trim()
          .min(1, "Answer is required")
          .max(200, "Answer is too long")
          .required("Answer is required"),
      }),
    )
    .min(1, "Add at least 1 question")
    .max(MAX_QUESTIONS, `You can only add up to ${MAX_QUESTIONS} questions`),
});

const initialValues: FormValues = {
  title: "",
  questions: [{ question: "", answer: "" }],
};

export default function NewDeckScreen() {
  const router = useRouter();

  const [submitError, setSubmitError] = useState<string | null>(null);

  const addQuestion = (
    values: FormValues,
    setValues: (v: FormValues) => void,
  ) => {
    if (values.questions.length >= MAX_QUESTIONS) return;
    setValues({
      ...values,
      questions: [...values.questions, { question: "", answer: "" }],
    });
  };

  const removeQuestion = (
    values: FormValues,
    setValues: (v: FormValues) => void,
    index: number,
  ) => {
    if (values.questions.length <= 1) return;
    setValues({
      ...values,
      questions: values.questions.filter((_, i) => i !== index),
    });
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      validateOnChange={false}
      validateOnBlur={true}
      onSubmit={async (values, helpers) => {
        setSubmitError(null);
        helpers.setSubmitting(true);

        try {
          // Trim everything (keeps the backend clean + reduces weird whitespace bugs)
          const payload = {
            title: values.title.trim(),
            questions: values.questions.map((q) => ({
              question: q.question.trim(),
              answer: q.answer.trim(),
            })),
          };
          console.log("Creating deck with payload: ", payload);

          router.back();
        } catch (e: any) {
          const message =
            typeof e?.message === "string"
              ? e.message
              : "Something went wrong creating the deck.";
          setSubmitError(message);
          Alert.alert("Create Deck Failed", message);
        } finally {
          helpers.setSubmitting(false);
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        isSubmitting,
        setValues,
      }) => {
        const titleError =
          touched.title && typeof errors.title === "string"
            ? errors.title
            : null;

        const questionsArrayError =
          touched.questions && typeof errors.questions === "string"
            ? (errors.questions as string)
            : null;

        return (
          <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>New Deck</Text>
            <Text style={styles.subtitle}>
              Create a deck and add as many questions as you want.
            </Text>

            <View style={styles.card}>
              <Text style={styles.label}>Deck Title</Text>
              <TextInput
                value={values.title}
                onChangeText={handleChange("title")}
                onBlur={handleBlur("title")}
                placeholder="e.g. Expo Router"
                style={styles.input}
                autoCapitalize="none"
              />
              {!!titleError && (
                <Text style={styles.errorText}>{titleError}</Text>
              )}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Questions</Text>
              <Text style={styles.sectionMeta}>
                {values.questions.length} / {MAX_QUESTIONS}
              </Text>
            </View>

            {!!questionsArrayError && (
              <Text style={styles.errorText}>{questionsArrayError}</Text>
            )}

            {values.questions.map((q: any, index: number) => {
              const qTouched = (touched.questions as any)?.[index];
              const qErrors = (errors.questions as any)?.[index];

              const questionError =
                qTouched?.question && typeof qErrors?.question === "string"
                  ? qErrors.question
                  : null;
              const answerError =
                qTouched?.answer && typeof qErrors?.answer === "string"
                  ? qErrors.answer
                  : null;

              return (
                <View key={index} style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.cardTitle}>Question {index + 1}</Text>

                    <AppButton
                      title="Remove"
                      onPress={() => removeQuestion(values, setValues, index)}
                      disabled={values.questions.length <= 1 || isSubmitting}
                    />
                  </View>

                  <Text style={styles.label}>Question</Text>
                  <TextInput
                    value={q.question}
                    onChangeText={(text) => {
                      const next = [...values.questions];
                      next[index] = { ...next[index], question: text };
                      setValues({ ...values, questions: next });
                    }}
                    placeholder="e.g. What is useEffect used for?"
                    style={styles.input}
                    multiline
                  />
                  {!!questionError && (
                    <Text style={styles.errorText}>{questionError}</Text>
                  )}

                  <Text style={styles.label}>Answer</Text>
                  <TextInput
                    value={q.answer}
                    onChangeText={(text) => {
                      const next = [...values.questions];
                      next[index] = { ...next[index], answer: text };
                      setValues({ ...values, questions: next });
                    }}
                    placeholder="e.g. Running side effects like API calls."
                    style={styles.input}
                    multiline
                  />
                  {!!answerError && (
                    <Text style={styles.errorText}>{answerError}</Text>
                  )}
                </View>
              );
            })}

            <View style={styles.actions}>
              <AppButton
                title="Add Question"
                onPress={() => addQuestion(values, setValues)}
                disabled={
                  values.questions.length >= MAX_QUESTIONS || isSubmitting
                }
              />

              {!!submitError && (
                <Text style={styles.errorText}>{submitError}</Text>
              )}

              <AppButton
                title={isSubmitting ? "Creating..." : "Create Deck"}
                onPress={() => handleSubmit()}
                disabled={isSubmitting}
              />

              <AppButton
                title="Cancel"
                onPress={() => router.back()}
                disabled={isSubmitting}
              />
            </View>

            {typeof errors === "string" && (
              <Text style={styles.errorText}>{errors}</Text>
            )}
          </ScrollView>
        );
      }}
    </Formik>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 12,
    backgroundColor: "#f6f6f6",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionMeta: {
    fontSize: 12,
    color: "#666",
  },
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "white",
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  label: {
    fontSize: 12,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 6,
  },
  input: {
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "white",
    fontSize: 16,
  },
  errorText: {
    color: "#b00020",
    marginTop: 4,
    fontSize: 13,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  actions: {
    gap: 12,
    marginTop: 6,
  },
});
