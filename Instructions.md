# Lab: Flashcards App (State + Context + AsyncStorage)

## Intro

In this lab, you will build a multi-screen Flashcards app using:

- React Native + Expo Router
- useState
- Context (for shared app state)
- AsyncStorage (for persistence)

This lab is designed to reinforce everything covered in lecture about:

- Local vs shared state
- When to use Context
- Side effects with useEffect
- Persisting data across app restarts

You will build the app **from scratch**. The completed version of this app is available on GitHub as a reference if you get stuck, but try to build as much as possible without looking at it.

You may work individually or in groups of up to 3.

---

## Requirements

Your app must include the following:

### 1. Home Screen (`/`)

- Title
- Button: **Choose a Deck**
- Button: **Continue Last Deck** (disabled if no saved in progress session exists)
- Button: **Stats**
- Must wait for `dataLoaded` before rendering main content

---

### 2. Deck Selection Screen (`/decks`)

- List of hardcoded flashcard decks
- Selecting a deck highlights it
- "Start Studying" button is disabled until a deck is selected
- Starting a deck:
  - Creates a new session in context
  - Navigates to `/study`

---

### 3. Study Screen (`/study`)

- Displays:
  - Deck title
  - Current card number (e.g. Card 2 / 5)
  - Flashcard component
- Local state:
  - `isFlipped`
  - `selectedCorrect` (null | boolean)
- Flow:
  - Flip card
  - Choose Correct or Wrong
  - Press Next
- Nothing should be saved until **Next** is pressed
- On last card, button says **Finish** instead of **Next**
- Navigates to `/study/results` when finished

---

### 4. Results Screen (`/study/results`)

- Displays:
  - Percentage score
  - Correct count
  - Wrong count
  - Total questions
- Buttons:
  - Study Again (restart same deck)
  - Home

---

### 5. Stats Screen (`/stats`) (only after completing the rest of the app)

- Shows deck-level stats
- Shows question-level stats inside expandable deck sections
- Uses data from context (persisted with AsyncStorage)

---

### 6. Context Requirements

- Must use a Context provider
- Context must store:
  - `dataLoaded`
  - `session`
  - `stats`
- Context must:
  - Load saved state on mount
  - Persist state using AsyncStorage

---

### 7. Persistence

- Stats must persist across app restarts
- Active session must persist across app restarts
- App must not overwrite saved data on first load

---

## File Tree

Your project structure should look like this:

```
app/
  _layout.tsx
  index.tsx
  decks.tsx
  stats.tsx
  study/
    index.tsx
    results.tsx

src/
  components/
    AppButton.tsx
    DeckCard.tsx
    Flashcard.tsx
  context/
    AppContext.tsx
  data/
    decks.ts
    questions.ts
  services/
    storage.ts
  types.ts
```

You may add additional small helper files if needed, but do not significantly change this structure.

---

## Steps

You may work individually or in groups of up to 3.

If working in a group, split responsibilities clearly to avoid editing the same files at the same time, or work together on figuring out the logic and just have one person type in the code.

---

Note: Detailed per-file notes are provided at the end of this document.

# Step 1 – Create the Project

1. Create a new Expo project:

```
npx create-expo-app@latest
```

2. Reset the project:

```
npm run reset-project
```

3. Install AsyncStorage:

```
npx expo install @react-native-async-storage/async-storage
```

4. Create the required folder structure as shown in the File Tree section.

5. Commit and push to github, add group members as contributors, group members all clone repo (remember to run npm i (and >TypeScript: Restart TS Server if needed) after cloning).

---

# Step 2 – Create Types

File: `src/types.ts`

Define the following:

- `DeckId` (a string)
- `QuestionId` (a string)
- `Deck` (id, title, array of question ids)
- `Question` (id, question, answer)
- `StatsEntry` (#correct and #wrong)
- `Stats` (by deck: Record<DeckId, StatsEntry> and by question: Record<QuestionId, StatsEntry>)
- `SessionState` (activeDeckId, currentQuestionIndex, #correct)
- `AppState` (dataLoaded boolean, session: SesstionState | null, stats: Stats)

---

# Step 3 – Create Hardcoded Data

File: `src/data/decks.ts`

- Export an array of 2–3 decks following the Deck type.

File: `src/data/questions.ts`

- Export an array of questions following the Question type.

You can pass off the types to AI and get it to generate these for you to save time.

---

# Step 4 – Create Reusable Components

File: `src/components/AppButton.tsx`

- Reusable button
- Accepts:
  - `title`
  - `onPress`
  - `disabled?`

File: `src/components/DeckCard.tsx`

- Displays deck title, highlights if selected by changing border color
- Accepts:
  - `title`
  - `isSelected`
  - `onPress`

File: `src/components/Flashcard.tsx`

- Displays either question or answer
- Accepts:
  - `question`
  - `isFlipped`

These components should NOT contain logic other than what's needed for their ui.

---

# Step 5 – Create the Storage Service

File: `src/services/storage.ts`

Create small helper functions so the rest of your app never needs to work directly with JSON strings.

Your file must include:

- `saveToStorage(key: string, value: any): Promise<void>`
  - Converts `value` to string
  - Saves it using `AsyncStorage.setItem`

- `loadFromStorage(key: string): Promise<any>`
  - Reads a value using `AsyncStorage.getItem`
  - Returns `null` if nothing exists
  - Otherwise parses and returns the JSON object

This file is just for reusable storage helpers, it stays quite simple and flexible. Remember the functions will need to be marked as async.

# Step 6 – Create the Context

File: `src/context/AppContext.tsx`

1. Create a context using `createContext`.
2. Create an `AppProvider`.

3. On mount:
   - Load saved state from AsyncStorage.
   - Set `dataLoaded` to true after loading.

4. Add a `useEffect` that:
   - Saves state to AsyncStorage whenever it changes
   - Only runs after `dataLoaded` is true.

5. Implement actions:
   - `startDeck(deckId)`
   - `submitAndAdvance(deckId, questionId, correct, isLastQuestion)`
   - `restartDeck()`
   - `clearSession()`

6. Create useAppContext hook that:
   - gets the context with useContext
   - throws an error if the context is null
   - returns the context

---

# Step 7 – Wrap the App in the Provider

File: `app/_layout.tsx`

Wrap your `<Stack />` inside `<AppProvider>`.

---

# Step 8 – Build the Home Screen

File: `app/index.tsx`

Must include:

- Title
- Button: "Choose a Deck"
- Button: "Continue Last Deck"
- Button: "Stats"

Behavior:

- Continue button is disabled if `session === null`
- Do not render main content until `dataLoaded === true` (if dataLoaded is false render a loading screen)

Use `useAppContext()`.

---

# Step 9 – Build the Deck Selection Screen

File: `app/decks.tsx`

Requirements:

- Render all decks (I recommend using `FlatList`)
- Use local `useState` to track selected deck
- Highlight selected deck
- "Start Studying" button:
  - Disabled until deck selected
  - Calls `startDeck`
  - Navigates to `/study`

This screen should NOT modify stats.

---

# Step 10 – Build the Study Screen

File: `app/study/index.tsx`

Local state:

- `isFlipped`
- `selectedCorrect: boolean | null`

Flow:

1. If no session exists → redirect to home.
2. Get:
   - Active deck
   - Current question
3. Display:
   - Deck title
   - Card X / Y
   - Flashcard component

Controls:

- Flip button toggles `isFlipped`
- When flipped:
  - Show Correct and Wrong buttons
  - Only one may be selected at a time
- Next button:
  - Disabled until a selection is made
  - Calls `submitAndAdvance`
  - Resets local state for the next question
  - Navigates to results if last question

Important:
Nothing should be saved until Next is pressed.

---

# Step 11 – Build the Results Screen

File: `app/study/results.tsx`

1. If no session → redirect home.
2. Display:
   - Percentage score
   - Correct
   - Wrong (calculated based on total questions and correct)
   - Total questions

Buttons:

- Study Again → calls `restartDeck()` and navigates to `/study` (using `router.replace()`)
- Home → calls `clearSession()` and `router.dismissAll()` to pop everything except the first screen from the stack

---

# Step 12 – Build the Stats Screen (if there is time)

File: `app/stats.tsx`

Requirements:

- Display deck-level stats:
  - Correct
  - Wrong
  - Percentage
- Allow expanding a deck to show question-level stats.
- Use local state to track which deck is expanded.

---

# Final Checks

After completing, verify

- You can close and reopen the app and stats remain.
- You can close and reopen the app mid-session and resume.
- Continue button works correctly.
- No screen crashes if session is null.
- AsyncStorage is only used inside the context.

# Per File Detailed Notes and Hints

<details>
  <summary><strong>src/types.ts</strong></summary>

### Purpose of This File

This file defines the **data shapes** used throughout the entire app.  
 Everything else (decks, questions, context state, stats) should match these types.

Keeping these types clean and accurate makes the rest of the app much easier to build.

---

### What to Include (Checklist)

Make sure you have:

- `DeckId` (a `string`)
- `QuestionId` (a `string`)
- `Deck`
  - `id: DeckId`
  - `title: string`
  - `questionIds: string[]`
- `Question`
  - `id: QuestionId`
  - `question: string`
  - `answer: string`
- `StatsEntry`
  - `correct: number`
  - `wrong: number`
- `Stats`
  - `byDeck: Record<DeckId, StatsEntry>`
  - `byQuestion: Record<QuestionId, StatsEntry>`
- `SessionState`
  - `activeDeckId: DeckId`
  - `currentQuestionIndex: number`
  - `correct: number`
- `AppState`
  - `dataLoaded: boolean`
  - `session: SessionState | null`
  - `stats: Stats`

---

### Key Notes / Common Mistakes

**1) `SessionState` should only store what you actually need**
You only need:

- which deck you’re studying
- which question you’re currently on
- how many you’ve gotten correct this run

You do **not** need to store `wrong` because it can be calculated later:
`wrong = totalQuestions - correct`

**2) `session` must allow `null`**
A null session means:

- nothing in progress
- “Continue” should be disabled on the Home screen
- Study screen should redirect to Home if opened

---

</details>

<details>
  <summary><strong>src/data/decks.ts & src/data/questions.ts</strong></summary>

### Purpose of These Files

These files contain the **hardcoded data** for your app. All decks and questions come from these two files.

Every other part of the app (Deck screen, Study screen, Stats screen) depends on this data being structured correctly.

---

## decks.ts

You should:

- Import the `Deck` type
- Export a constant array named `decks`
- Each deck must include:
  - `id`
  - `title`
  - `questionIds`

You can choose any system for the ids (descriptive strings, random numbers, sequential numbers with q at start, etc.)

Example structure:

```
import type { Deck } from "../types";

export const decks: Deck[] = [
{
id: "rn-basics",
title: "react native basics",
questionIds: ["q1", "q2", "q3"],
},
];
```

### Important Notes

**1) `questionIds` must match real question ids**

If a deck includes `"q3"` in `questionIds`, there must be a question with `id: "q3"` in `questions.ts`.

If they do not match, your Study screen will break.

---

## questions.ts

You should:

- Import the `Question` type
- Export a constant array named `questions`
- Each question must include:
  - `id`
  - `question`
  - `answer`

Example structure:

```
import type { Question } from "../types";

export const questions: Question[] = [
{
id: "q1",
question: "what does useState do?",
answer: "adds reactive state to a component.",
},
];
```

---

## Common Mistakes

**1) Forgetting to export the arrays**

Make sure you use:

```
export const decks = ...
export const questions = ...
```

**2) Id mismatch between decks and questions**

If a deck references a question id that doesn’t exist, your app will crash when trying to find it.

**3) Using numbers instead of strings for ids**

Keep ids as strings.  
Your types expect `string`.

---

## Quick Self-Test

Before moving on:

- Does every `questionId` inside a deck exist in `questions.ts`?
- Are both arrays exported?
- Are you importing the correct type from `../types`?

</details>

<details>
  <summary><strong>src/components/AppButton.tsx</strong></summary>

### Purpose of This File

This is a small reusable button component.

Instead of rewriting `<Pressable>` + styles everywhere, we create a clean abstraction:

<AppButton title="Start" onPress={...} />

This keeps screens simpler and more readable.

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Define the Props Type

Create a `type Props` with:

- `title: string`
- `onPress: () => void`
- `disabled?: boolean`

Why `disabled?`:
The `?` makes it optional.  
Some buttons won’t ever need to be disabled.

---

### Step 3) Create and Export the Component

Create and export:

`export function AppButton({ title, onPress, disabled }: Props)`

Inside the function, return a `Pressable`.

---

### Step 4) Configure the Pressable

The important part is the `style` prop.

We want:

- Base button style always applied
- If `disabled` → apply disabled style
- If pressed AND not disabled → apply pressed style

Pressable allows a function:

```
style={({ pressed }) => [ ...styles ]}
```

Inside that array, include:

1. `styles.button`
2. `disabled && styles.disabled`
3. `pressed && !disabled && styles.pressed`

Why this works:

- If `disabled` is false, `disabled && styles.disabled` evaluates to false
- React Native ignores false values in style arrays
- This is a very common React Native pattern

---

### Step 5) Render the Text

Inside `Pressable`, render:

- `<Text style={styles.text}>{title}</Text>`

The title comes from props.

---

### Step 6) Create the Styles

Use `StyleSheet.create`.

You need:

- `button`
  - padding
  - borderRadius
  - backgroundColor
  - alignItems center

- `pressed`
  - reduce opacity slightly

- `disabled`
  - lower opacity more

- `text`
  - white color
  - fontSize
  - fontWeight

The exact styling doesn’t matter — consistency does.

---

## Why We Use Pressable Instead of Button

The built-in `<Button>` component:

- is very limited
- hard to style
- looks different on iOS vs Android

`Pressable` gives:

- full control
- press state styling
- consistent look

---

## Common Mistakes

**1) Forgetting to pass `disabled` to Pressable**
If you don’t pass `disabled={disabled}`, it will still respond to presses.

**2) Not preventing pressed style when disabled**
Make sure pressed only applies when not disabled:
`pressed && !disabled`

**3) Overcomplicating it**
This component should stay simple.
It is NOT responsible for navigation or state.

It just renders a styled button.

</details>

<details>
  <summary><strong>src/components/DeckCard.tsx</strong></summary>

### Purpose of This File

This component renders a single deck option on the **Choose Deck** screen.

It is responsible for:

- Displaying the deck title
- Showing visual feedback when selected
- Calling `onPress` when tapped

It does **not** manage state itself.  
It simply receives:

- `title`
- `isSelected`
- `onPress`

This keeps it reusable and predictable.

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Define the Props Type

Create a `type Props` with:

- `title: string`
- `isSelected: boolean`
- `onPress: () => void`

Important:

This component does NOT track whether it is selected.

That logic belongs in the **Decks screen** using `useState`.

This component just receives `isSelected`.

---

### Step 3) Create and Export the Component

Create:

`export function DeckCard({ title, isSelected, onPress }: Props)`

Return a `Pressable`.

Why wrap with `Pressable`?

We want the entire card area to be tappable.

---

### Step 4) Structure the Layout

Inside `Pressable`, render:

- A `View`
- Inside the View, render a `Text` for the title

Why not apply styles directly to `Pressable`?

We separate it like this so:

- `Pressable` handles interaction
- The inner `View` handles visual styling

This is a clean separation of concerns (although is not necessary, it is more of an organizational preference).

---

### Step 5) Apply Conditional Styling

This is the key part to include:

```
<View style={[styles.card, isSelected && styles.selected]}>
```

What’s happening here?

- `styles.card` is always applied
- If `isSelected` is true, `styles.selected` is also applied
- If false, React Native ignores it

---

### Step 6) Styles to Include

You need:

- `pressable`
  - width: "100%"

- `card`
  - padding
  - borderRadius
  - borderWidth
  - borderColor (light by default)
  - backgroundColor

- `selected`
  - darker borderColor

- `title`
  - fontSize
  - fontWeight

The selected style should clearly indicate which deck is chosen.

---

## How This Connects to the Decks Screen

In the Decks screen, you will have something like:

- `const [selectedDeckId, setSelectedDeckId] = useState<DeckId | null>(null);`

When rendering decks:

```
<DeckCard
  title={deck.title}
  isSelected={selectedDeckId === deck.id}
  onPress={() => setSelectedDeckId(deck.id)}
/>
```

Notice:

The component does not decide if it is selected.  
It only receives the result of a comparison.

That is proper separation of responsibilities.

---

## Common Mistakes

**1) Managing selection inside the card**
Do NOT use `useState` inside `DeckCard`.
Selection is screen-level state.

**2) Forgetting full width**
If you remove `width: "100%"`, cards may shrink unexpectedly.

**3) Overcomplicating it**
This component should remain very simple.
It is just a styled selectable container.

</details>

<details>
  <summary><strong>src/components/Flashcard.tsx</strong></summary>

### Purpose of This File

This component displays a single flashcard.

It is responsible for:

- Showing either the question or the answer
- Displaying a small label ("Question" or "Answer")
- Styling the card visually

It does **not**:

- Track flip state
- Update stats
- Advance questions

Those responsibilities belong to the **Study screen**.

This component is purely presentational.

---

## Step-by-Step Build Instructions

---

### Step 1) Define the Props Type

Create a `type Props` with:

- `question: Question`
- `isFlipped: boolean`

Important:

This component does NOT track its own flip state.  
The Study screen will manage:

`const [isFlipped, setIsFlipped] = useState(false);`

The screen then passes `isFlipped` down as a prop.

---

### Step 2) Create and Export the Component

Create:

`export function Flashcard({ question, isFlipped }: Props)`

Return a top-level `View`.

---

### Step 3) Decide What to Show Based on `isFlipped`

Inside the card:

You need two dynamic pieces:

1. The label:
   - If `isFlipped` is true → show `"Answer"`
   - Otherwise → show `"Question"`

2. The main text:
   - If flipped → show `question.answer`
   - Otherwise → show `question.question`

Use simple conditional (ternary) expressions.

Example pattern:

```
isFlipped ? question.answer : question.question
```

---

### Step 4) Layout Structure

The structure should look like:

- Outer `View` (styled card)
  - Label `Text`
  - Main content `Text`

The label is positioned absolutely in the top-left corner.

The main text is centered in the card.

---

### Step 5) Styles to Include

You should define:

- `card`
  - width: "100%"
  - padding
  - borderRadius
  - borderWidth
  - borderColor
  - backgroundColor
  - minHeight (so card doesn’t shrink)
  - justifyContent: "center"

- `label`
  - position: "absolute"
  - top + left offsets
  - small font size
  - muted color

- `text`
  - larger font size
  - fontWeight
  - textAlign: "center"
  - paddingHorizontal (so long text doesn’t touch edges)

---

## How This Connects to the Study Screen

In `study/index.tsx`, you will have something like:

```
const [isFlipped, setIsFlipped] = useState(false);
```

When the user presses the Flip button:

```
setIsFlipped(true);
```

Then you pass:

```
<Flashcard question={currentQuestion} isFlipped={isFlipped} />
```

This keeps:

- State in the screen
- Rendering logic in the component

That is proper separation of concerns.

---

## Common Mistakes

**1) Putting flip state inside Flashcard**
Do NOT use `useState` inside this component.

The Study screen controls flipping.

**2) Forgetting `minHeight`**
Without a minimum height, cards may resize when flipping between short and long text.

**3) Overcomplicating conditional rendering**
This component only needs simple ternaries.
No extra variables required.

**4) Mixing logic and UI**
This component should not know about stats, decks, or navigation.

It only displays content.

</details>

<details>
  <summary><strong>src/services/storage.ts</strong></summary>

### Purpose of This File

This file is responsible for **all communication with AsyncStorage**.

No screen and no context file should manually call:

- `AsyncStorage.setItem`
- `AsyncStorage.getItem`

Instead, they should call these helper functions.

This keeps storage logic in one place and makes your app easier to maintain.

---

## Required Functions

Your file should contain:

```
export async function saveJson(key: string, value: any): Promise<void> {
  ...
}

export async function loadJson(key: string): Promise<any> {
  ...
}
```

---

## Why This Matters

Without this file, you would need to:

- Convert objects to JSON everywhere
- Parse JSON everywhere
- Handle null values everywhere

This file keeps that logic centralized.

---

## Common Mistakes

**1) Forgetting JSON.stringify**

AsyncStorage only stores strings.

If you try to store an object directly, it will fail.

Correct:

```
await AsyncStorage.setItem(key, JSON.stringify(value));
```

---

**2) Forgetting JSON.parse when loading**

If you don’t parse the string back into an object, your state will break.

Correct:

```
return JSON.parse(raw);
```

---

**3) Not handling null**

If nothing is saved under that key yet, `getItem` returns null.

Your function must handle that case and return null.

---

## Quick Self-Test

Before moving on:

- Does this file contain ONLY storage logic?
- Are you exporting both functions?
- Are you importing AsyncStorage correctly?

</details>

<details>
  <summary><strong>src/context/AppContext.tsx</strong></summary>

### Purpose of This File

This file creates the **global app state** (session + stats) and makes it available to every screen using **React Context**.

This is the hardest file in the lab. Make sure everyone in the group understands it.

---

## Goal State (What You’re Building)

By the end, screens should be able to do this:

- Read global state:
  - `state.dataLoaded`
  - `state.session`
  - `state.stats`
- Call global actions:
  - `actions.startDeck(deckId)`
  - `actions.submitAndAdvance(deckId, questionId, correct, isLastQuestion)`
  - `actions.restartDeck()`
  - `actions.clearSession()`

And **only this file** should talk to AsyncStorage (using our helper functions).

---

## Step-by-Step Build Instructions

Follow these steps in order. Do not skip ahead.

---

### Step 1) Imports + Storage Key

At the top of the file:

- import whatever you need as you go
- create a constant `STORAGE_KEY` string so our key is consistent and we don't need to worry about typos

---

### Step 2) Define the Actions Type

Create a type called `AppActions` with these functions:

- `startDeck(deckId: DeckId) => void`
- `submitAndAdvance(deckId: DeckId, questionId: QuestionId, correct: boolean, isLastQuestion: boolean) => void`
- `restartDeck() => void`
- `clearSession() => void`

---

### Step 3) Define the Context Value Type

Create a type called `AppContextValue` that holds:

- `state: AppState`
- `actions: AppActions`

---

### Step 4) Create the Context

Create the context using:

- `createContext<AppContextValue | null>(null)`

This means:

- the default context value is `null`
- we will throw an error if someone uses it outside the provider (later)

---

### Step 5) Make a Helper Function for Stats Updates

Create a helper function called something like:

- `updateStatsEntry(entry: StatsEntry | undefined, correct: boolean): StatsEntry`

Pseudocode:

```
function updateStatsEntry(entry, correct):
  return object:
    correct: (entry.correct or 0) + (correct ? 1 : 0)
    wrong:   (entry.wrong or 0) + (!correct ? 1 : 0)
```

Why this exists:

- The first time you see a deck/question, there is no entry yet.
- This helper saves you from repeating “if entry exists…” everywhere.

---

### Step 6) Create the Initial State

Create a constant `initialState: AppState` where:

- `dataLoaded: false`
- `session: null`
- `stats:`
  - `byDeck: {}`
  - `byQuestion: {}`

This is the state before AsyncStorage loads our persisted data (if there is any).

---

### Step 7) Create the Provider Component

Create and export:

- `export function AppProvider({ children }: { children: React.ReactNode })`

Inside it:

1. create state with useState:
   - `const [state, setState] = useState<AppState>(initialState);`

2. you will add **two useEffects** (load + save)

3. you will create an `actions` object

4. return the provider wrapping children

---

### Step 8) useEffect #1 — Load Saved Data Once

Inside the provider, add a `useEffect(() => { ... }, [])`.

Inside it, make an async function `load()` and call it (since we can't use async code directly in our useEffect function).

Pseudocode:

```
useEffect runs once:
  async function load():
    use storage service function to load saved data
    if saved data exists:
    setState({
        dataLoaded: true,
        session: saved.session OR null,
        stats: saved.stats OR { byDeck: {}, byQuestion: {} }
    })
    else:
    setState(previous => ({ ...previous, dataLoaded: true }))
```

Important:

- Always set `dataLoaded: true` at the end (even if it fails)
- We do NOT want the app stuck loading forever

---

### Step 9) useEffect #2 — Save Whenever State Changes

Add a second `useEffect` with `[state]` as the dependency array.

At the top of the effect:

- if `state.dataLoaded` is false → return immediately

Then save:

```
useEffect runs whenever state changes:
  if dataLoaded is false:
    return

  async function save():
    use storage service function to save state

  call save()
```

Why we check `dataLoaded`:

- without this check, we could overwrite real saved data with defaults on startup

---

### Step 10) Create the `actions` Object

Still inside the provider, create:

- `const actions: AppActions = { 
   startDeck(deckId) {...},
   ...
}`

You are now writing the action function bodies.

---

#### Action 1: `startDeck(deckId)`

This should create a new session.

Pseudocode:

```
startDeck(deckId):
  setState(prev => ({
    ...prev,
    session: {
      activeDeckId: deckId,
      currentQuestionIndex: 0,
      correct: 0
    }
  }))
```

---

#### Action 2: `submitAndAdvance(deckId, questionId, correct, isLastQuestion)`

This runs when the user presses **Next** on the Study screen.

It must do 3 things:

1. update session correct count (if correct)
2. advance question index (unless last question)
3. update deck + question stats

Pseudocode:

```
submitAndAdvance(deckId, questionId, correct, isLastQuestion):
  setState(prev => {

    // update session
    updatedCorrect = prev.session.correct + (correct ? 1 : 0)

    updatedSession = {
      ...prev.session,
      correct: updatedCorrect,
      currentQuestionIndex:
        isLastQuestion ? prev.session.currentQuestionIndex
                       : prev.session.currentQuestionIndex + 1
    }

    // update stats (deck + question)
    updatedByDeck = {
      ...prev.stats.byDeck,
      [deckId]: updateStatsEntry(prev.stats.byDeck[deckId], correct)
    }

    updatedByQuestion = {
      ...prev.stats.byQuestion,
      [questionId]: updateStatsEntry(prev.stats.byQuestion[questionId], correct)
    }

    return {
      ...prev,
      session: updatedSession,
      stats: {
        byDeck: updatedByDeck,
        byQuestion: updatedByQuestion
      }
    }
  })
```

Important notes:

- This should be one `setState` call so session + stats stay in sync
- Use spread (`...`) so we keep our original values and only overwrite what we want to change

---

#### Action 3: `restartDeck()`

This resets the session progress but keeps the same deck id.

Pseudocode:

```
restartDeck():
  setState(prev => {
    if prev.session is null:
      return prev

    return {
      ...prev,
      session: {
        ...prev.session,
        currentQuestionIndex: 0,
        correct: 0
      }
    }
  })
```

---

#### Action 4: `clearSession()`

This clears the session when going home, but keeps stats.

Pseudocode:

```
clearSession():
  setState(prev => ({
    ...prev,
    session: null
  }))
```

---

### Step 11) Return the Provider

At the bottom of the provider:

Return:

- `<AppContext.Provider value={{ state, actions }}>{children}</AppContext.Provider>`

---

### Step 12) Create the Custom Hook

Export:

- `export function useAppContext() { ... }`

Pseudocode:

```
useAppContext():
  ctx = useContext(AppContext)
  if ctx is null:
    throw error "useAppContext must be used inside AppProvider"
  return ctx
```

This prevents silent bugs if someone forgets to wrap `_layout.tsx` in the provider.

---

## Common Mistakes

**1) Not using the callback form of setState**
Inside actions, always use:

`setState((prev) => { ... })`

**2) Forgetting to check `dataLoaded` before saving**
If you save too early, you can overwrite real data.

**3) Mutating objects directly**
Never do `prev.stats.byDeck[deckId].correct++`.

Always create new objects using spread.

**4) Forgetting to handle the “no saved data” case**
If AsyncStorage returns null, you still must set `dataLoaded: true`.

</details>

<details>
  <summary><strong>app/index.tsx</strong> (Home Screen)</summary>

### Purpose of This File

This is the Home screen of the app.

It is responsible for:

- Showing the app title
- Letting the user navigate to the main parts of the app
- Disabling "Continue" when there is no session
- Waiting until global state is loaded (`dataLoaded`) before rendering the normal UI

This screen should NOT create sessions or update stats.  
It only reads state and navigates.

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Create the Component

Create:

`export default function HomeScreen() { ... }`

Inside it:

- create `router = useRouter()`
- pull `state` from context: `const { state } = useAppContext();`

---

### Step 3) Block UI Until Data Loads

The first render happens before AsyncStorage finishes loading.

So you must handle this case:

If `!state.dataLoaded`, return a loading UI.

What to show:

- a centered container
- `ActivityIndicator` (renders a loading spinner)
- a small "Loading…" text

This prevents flicker and prevents screens from behaving incorrectly before state is ready.

---

### Step 4) Check if a Session Exists

After loading:

Create:

`const hasSession = state.session !== null;`

This single boolean controls:

- whether the Continue button is disabled
- whether the “No deck in progress…” hint shows

---

### Step 5) Render the Main UI

Render:

- title text: `"Flashcards App"`
- subtitle text
- a button section with 3 AppButtons

Buttons:

1. Choose a deck

- navigates to `"/decks"`

2. Continue last deck

- navigates to `"/study"`
- disabled if `!hasSession`

3. Stats

- navigates to `"/stats"`

Use:

```
router.push("/routeName")
```

---

### Step 6) Optional Hint Text

If there is no session, show a hint message:

```
if (!hasSession) show a Text hint
```

This is optional, but it improves UX and makes it clear why Continue is disabled.

---

## Why This Screen Uses `dataLoaded`

If we didn't wait for `dataLoaded`:

- the app would render using the default state (`session: null`)
- Continue would appear disabled
- then AsyncStorage loads and session might suddenly appear
- Continue would suddenly become enabled

That flicker is confusing.

So we show a loading UI until the real state is ready.

---

## Common Mistakes

**1) Not handling `dataLoaded`**
This causes UI flicker and confusing behavior.

**2) Hardcoding Continue as enabled**
Continue must depend on whether `session` exists.

**3) Using navigation strings incorrectly**
Make sure you include the leading slash:

- `"/decks"`
- `"/study"`
- `"/stats"`

---

## Quick Self-Test

Before moving on, verify:

- You see a loading spinner briefly on first launch (or at least the code is there)
- Continue is disabled on a fresh run with no persisted state saved
- Tapping each button navigates correctly

</details>

<details>
  <summary><strong>app/decks.tsx</strong></summary>

### Purpose of This File

This screen lets the user:

- View all available decks
- Select exactly one deck (highlight it)
- Start studying the selected deck

This screen gives good practice for:

- `useState` for selection state
- rendering a list using `FlatList`
- passing props down into a reusable component (`DeckCard`)
- calling a context action (`startDeck`)
- navigating to another screen

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Create the Component + Hooks

Create:

`export default function DecksScreen() { ... }`

Inside it, create:

- `router = useRouter()`
- `{ actions } = useAppContext()`

Then create local state:

- `selectedDeckId` starts as `null`
- Type should allow null because nothing is selected initially:

```
const [selectedDeckId, setSelectedDeckId] = useState<DeckId | null>(null);
```

---

### Step 3) Create the Start Function

Create a function `start()` that runs when the Start button is pressed.

Pseudocode:

```
start():
  if selectedDeckId is null:
    return

  actions.startDeck(selectedDeckId)
  router.push("/study")
```

Why the `if (!selectedDeckId) return;` check matters:

- the Start button should be disabled already
- but this prevents crashes if the function ever gets called anyway
- reundant checks like this are common in industry and make sure bad teammates still can't mess things up too bad

---

### Step 4) Main Layout

Inside the return:

- outer `View` container
- a title `Text`
- the `FlatList`
- a Start button at the bottom

---

## FlatList (Very Important)

`FlatList` is the recommended way to render long lists in React Native.

Even though our list might be small, it is still good practice to use it because:

- it is more efficient than mapping a big array
- it has built-in features like separators, headers, scrolling, etc.

---

### The FlatList Props We Need Explained

#### 1) `data={decks}`

This tells FlatList what array to render.

- `data` must be an array
- each element becomes one row in the list

In our case:

- each element is a `Deck`

So we pass:

- `data={decks}`

---

#### 2) `keyExtractor={(d) => d.id}`

React needs a stable unique key for each item.

`keyExtractor` is a function that:

- receives one item from `data`
- returns a string key

In our app:

- deck ids are already unique strings
- so we use the deck id as the key

If you forget this, you will often see warnings about missing keys.

---

#### 3) `renderItem={({ item }) => (...)}`

This controls what gets rendered for each row.

`renderItem` receives an object with multiple fields, but the main one is:

- `item` = the current element of `data`

So for each `Deck` in `decks`, `item` is a `Deck`.

Pseudocode:

```
renderItem({ item }):
  return some JSX that renders that item
```

We return a `DeckCard` component.

---

#### 4) Passing Props into DeckCard

Inside `renderItem`, we create:

```
<DeckCard
  title={item.title}
  isSelected={item.id === selectedDeckId}
  onPress={() => setSelectedDeckId(item.id)}
/>
```

What each prop does:

- `title={item.title}`
  - DeckCard shows the deck title

- `isSelected={item.id === selectedDeckId}`
  - this compares the deck id to the currently selected id
  - only one deck should match
  - the selected card gets highlighted

- `onPress={() => setSelectedDeckId(item.id)}`
  - when the user taps the card:
    - update local state
    - this triggers a re-render
    - the selected border updates automatically

Key idea:
The DeckCard is dumb/presentational.  
The Decks screen holds the state.

---

#### 5) `contentContainerStyle={styles.list}`

This styles the INSIDE container of the list (not each row).

We use it for things like:

- padding inside the list
- extra spacing at the bottom

In this app I suggest just using:

- `paddingBottom: 10`

Why:

- without it, the Start button can feel cramped against the last item

---

#### 6) `ItemSeparatorComponent={() => <View style={{ height: 12 }} />}`

This adds spacing between each row.

Instead of adding margin inside DeckCard, we keep DeckCard clean and reusable.

This prop takes a component (or function returning a component) that gets rendered between items.

Here we return an empty `View` with a fixed height.

Pseudocode:

```
ItemSeparatorComponent:
  return a View that just creates vertical spacing
```

---

## Start Button

The Start button should:

- call `start` when pressed
- be disabled if no deck is selected

Disable logic:

```
disabled={!selectedDeckId}
```

Because:

- when selectedDeckId is null → disable
- when a deck id exists → enable

---

## Common Mistakes

**1) Using map instead of FlatList**
Map is fine for tiny lists, but FlatList is the standard for real apps.

**2) Not using keyExtractor**
Causes warnings and can cause weird re-render behavior.

**3) Putting selection state inside DeckCard**
Selection state belongs here in the screen using `useState`.

**4) Forgetting to disable Start**
Start must be disabled until a deck is selected.

**5) Navigating before creating a session**
You must call `actions.startDeck(selectedDeckId)` BEFORE pushing to `/study`.

---

## Quick Self-Test

Before moving on:

- You can tap a deck and see it highlight
- Only one deck is highlighted at a time
- Start Studying is disabled until you pick a deck
- Pressing Start navigates to `/study`

</details>

<details>
  <summary><strong>app/study/index.tsx</strong></summary>

### Purpose of This File

This is the main “gameplay” screen of the app.

It is responsible for:

- Reading the active session from Context
- Determining the active deck + current question from hardcoded data
- Displaying the flashcard UI
- Managing local UI state (flip + selected answer)
- Calling `submitAndAdvance(...)` when the user presses Next
- Navigating to Results when the last question is finished
- Protecting the screen so it can’t be opened without a session

This is the screen where the separation between **global state** and **local UI state** matters the most.

---

## Global vs Local State (Very Important)

### Global state (Context)

Stored in `AppContext` because multiple screens need it and it must persist:

- `session` (deck id, question index, correct count)
- `stats` (correct/wrong per deck + question)

### Local state (Study Screen)

Stored in this screen because it is UI-only and should reset between cards:

- `isFlipped`
- `selectedCorrect`

Key idea:

If the user flips a card or misclicks Correct/Wrong, we do NOT want that instantly saved permanently. If we saved it right away, we would need to worry about duplicate entries for the same question.

We only commit results when they press **Next**.

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go.

---

### Step 2) Create the Component + Hooks

Create:

`export default function StudyScreen() { ... }`

Inside:

- `router = useRouter()`
- `{ state, actions } = useAppContext()`

---

### Step 3) Local UI State

Create two `useState` variables:

1. Flip state:

```
const [isFlipped, setIsFlipped] = useState(false);
```

2. The selected outcome:

- `null` means they haven't chosen yet
- `true` means they chose Correct
- `false` means they chose Wrong

```
const [selectedCorrect, setSelectedCorrect] = useState<boolean | null>(null);
```

Why this matters:

We want to let users change their mind before committing (misclick protection).  
Nothing is saved until Next is pressed.

---

### Step 4) Protect the Screen (Redirect if No Session)

This screen should not be usable unless a session exists.

Add a `useEffect` that runs whenever session changes.

Pseudocode:

```
useEffect:
  if dataLoaded is true AND session is null:
    go back to home / dismiss screens using router.dismissAll()
```

This prevents weird crashes like:

- user opens /study directly
- session is null
- deck/question lookups break

---

### Step 5) Read Session, Find Active Deck, Find Current Question

You now need to translate the session into real data.

#### 5a) Get the session

```
const session = state.session;
```

#### 5b) Find the active deck

Pseudocode:

```
activeDeck = decks.find(deck => deck.id === session.activeDeckId)
if not found, activeDeck = null
```

Why this is needed:
The session only stores the deck id.
The deck data file stores the title + question order.

#### 5c) Find the current question

This part is possibly the most confusing, so write it step by step:

Pseudocode:

```
currentIndex = session.currentQuestionIndex
questionId = activeDeck.questionIds[currentIndex]
currentQuestion = questions.find(q => q.id === questionId)
```

In your code you handle possible null values by using `?.` and `?? 0`.

---

### Step 6) Handle Loading / Missing Data Cases

You need TWO early returns:

#### Case 1: data still loading

If `!state.dataLoaded`, return a simple loading screen.

This prevents flicker and ensures session data is ready before you do lookups.

#### Case 2: session/deck/question missing

If any of these are missing:

- `!session`
- `!activeDeck`
- `!currentQuestion`

Return a fallback UI.

In a real app you might show an error, but for this lab a loading-style message is fine.

---

### Step 7) Compute Derived Values

Once you know session/deck/question exist, calculate:

- `totalQuestions`
- `questionNumber`
- `isLastQuestion`

---

### Step 8) Control Flags (UI Logic)

These are helper booleans:

- `canChooseOutcome = isFlipped`
  - don’t show answer options until flipped

- `canGoNext = selectedCorrect !== null`
  - don’t allow Next until they chose Correct/Wrong

These make your JSX cleaner.

---

### Step 9) The `onNext` Function (Most Important Logic)

This is where we commit the answer.

Pseudocode:

```
onNext():
  if selectedCorrect is null:
    return

  actions.submitAndAdvance(
    deckId,
    questionId,
    selectedCorrect,
    isLastQuestion
  )

  reset local UI state for next question:
    setIsFlipped(false)
    setSelectedCorrect(null)

  if isLastQuestion:
    navigate to results screen
```

Why this order matters:

- We commit to context first
- Then reset local state
- Then navigate if finished

Also note:
We do NOT navigate on non-last questions.
The session index changes, causing a re-render that shows the next question automatically.

---

## JSX Layout (What to Render)

Your render should include:

1. Deck title
2. "Card X / Y"
3. `<Flashcard question={currentQuestion} isFlipped={isFlipped} />`
4. Control section with:
   - Flip button
   - Correct/Wrong buttons (conditionally render these only when flipped)
   - Next/Finish button
   - Optional hint text if they haven't chosen yet telling them to choose to continue

---

## The Correct/Wrong Button Behavior (Misclick Protection)

We want:

- User can toggle between Correct and Wrong
- The one they chose becomes disabled (so you can’t double-click it)
- The other remains enabled so they can change their mind

Logic:

- Correct disabled if `selectedCorrect === true`
- Wrong disabled if `selectedCorrect === false`

---

## Common Mistakes

**1) Saving stats when Correct/Wrong is pressed**
Do NOT do this.

Only save when Next is pressed.

**2) Forgetting to reset local state**
If you don’t reset:

- the next card might start flipped
- or keep the previous correct/wrong selection

**3) Not guarding against missing session**
If the screen is opened with no session, your deck/question lookups will break.

**4) Navigating to results too early**
Only navigate when the last question is finished.

**5) Off-by-one errors**
Be careful with `questionNumber` vs `currentQuestionIndex`.

---

## Quick Self-Test

Before moving on, verify:

- Flip toggles between Question and Answer
- Correct/Wrong only appears after flipping
- Next is disabled until you pick Correct/Wrong
- After Next, it shows the next question
- After Finish, it goes to /study/results
- Stats increase only when Next is pressed

</details>

<details>
  <summary><strong>app/study/results.tsx</strong></summary>

### Purpose of This File

This screen shows the results after finishing a deck.

It is responsible for:

- Reading the current session from Context
- Calculating derived values (wrong + percent)
- Displaying the results nicely
- Providing two actions:
  - Study Again (restart the same deck)
  - Home (clear the session)

This screen should NOT update stats directly.  
Stats were already updated during the study flow (on Next/Finish).

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Create the Component + use Hooks

Create:

`export default function ResultsScreen() { ... }`

Inside it:

- `router = useRouter()`
- `{ state, actions } = useAppContext()`

---

### Step 3) Protect the Screen (Redirect if No Session)

This screen should not be reachable without a session.

Add a `useEffect` that checks:

- if `state.dataLoaded` is true
- and `state.session` is null
- then go back home (using `router.dismissAll()`)

Pseudocode:

```
useEffect:
  if dataLoaded AND session is null:
    dismiss all / go home
```

Why this is needed:

If a user opens `/study/results` directly, there is no session, so we don’t know what to show.

---

### Step 4) Find the Active Deck From the Session

The session stores a deck id, so we convert that into a real deck object:

Pseudocode:

```
session = state.session
activeDeck = decks.find(d => d.id === session.activeDeckId)
```

Use `?? null` so you have a clean null case.

---

### Step 5) Handle Loading / Missing Data

Return a loading fallback if any of these are missing:

- data not loaded
- session is null
- activeDeck not found

This prevents crashes and keeps the file simple.

---

### Step 6) Compute Derived Values

This screen should not store these values in state.

They are derived (calculated) from session + deck data.

Compute:

- `total = activeDeck.questionIds.length`
- `correct = session.correct`
- `wrong = total - correct`
- `percent = Math.round((correct / total) * 100)`

Important details:

**Wrong is derived, not stored**
We do not track `wrong` in session because we can always compute it.

**Percent needs a divide-by-zero guard**
Even though total should never be 0 in this lab, it’s good habit to handle it:

```
percent = total === 0 ? 0 : Math.round((correct / total) * 100)
```

---

### Step 7) Render the UI

Render:

- Title: “Results”
- Subtitle: deck title
- A card with:
  - big percent number
  - correct
  - wrong
  - total

Then render two buttons:

- Study Again
- Home

---

### Step 8) Button Logic (Very Important)

#### Study Again button

This should:

1. reset session progress
2. send them back to the study screen

Pseudocode:

```
onPress:
  actions.restartDeck()
  router.replace("/study")
```

Why `replace`:
We don’t want users to press back and end up in old results screens.

---

#### Home button

This should:

1. clear the session (but keep stats)
2. go home / dismiss navigation stack

Pseudocode:

```
onPress:
  actions.clearSession()
  dismiss all / go home
```

Why clear session:
If we don’t clear it, the Home screen will still allow Continue, even though the user “finished”.

We want Home to behave like nothing is currently in progress.

---

## Quick Self-Test

Before moving on, verify:

- Finishing a deck takes you here
- Percent, correct, wrong, total look correct
- Study Again restarts at card 1
- Home clears the session (Continue becomes disabled on Home)
- Stats still remain after going home

</details>

<details>
  <summary><strong>app/stats.tsx</strong></summary>

### Purpose of This File

This screen displays performance stats that were saved in Context + AsyncStorage.

It is responsible for:

- Reading stats from global state (`state.stats`)
- Showing stats by deck (correct/wrong/percent)
- Optionally expanding a deck to show stats per question
- Handling the “no stats yet” case
- Managing expand/collapse UI state locally

This screen should be **read-only**:

- It should never call actions like `submitAndAdvance`
- It should not modify state or AsyncStorage

---

## Step-by-Step Build Instructions

---

### Step 1) Imports

Import what you need as you go

---

### Step 2) Helper Function: percent()

Create a small helper function ABOVE the component:

```
function percent(correct: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}
```

Why this exists:

- percent is used multiple times (deck + question)
- it keeps JSX cleaner
- it prevents divide-by-zero crashes if total is 0

---

### Step 3) Create the Component + Read Global State

Create:

`export default function StatsScreen() { ... }`

Inside it:

- read global state: `const { state } = useAppContext();`

This screen only needs state (no actions).

---

### Step 4) Local UI State: Which Deck is Expanded?

Create local state:

```
const [expandedDeckId, setExpandedDeckId] = useState<DeckId | null>(null);
```

What this means:

- `null` → no deck expanded
- `"rn-basics"` → that deck is expanded

This is UI-only state, so it should NOT go in context.

---

### Step 5) Handle the dataLoaded Case

If `!state.dataLoaded`, return a simple loading UI.

This matches the other screens and prevents weird behavior during startup.

---

### Step 6) Determine if Stats Exist Yet

Create a boolean:

```
const hasAnyStats =
  Object.keys(state.stats.byDeck).length > 0 ||
  Object.keys(state.stats.byQuestion).length > 0;
```

Why this works:

- `byDeck` and `byQuestion` are objects (Records)
- if they have keys, it means at least one answer has been recorded

Then if no stats exist, show a “No stats yet” card.

---

### Step 7) Use ScrollView with contentContainerStyle

Use:

```
<ScrollView contentContainerStyle={styles.container}>
```

Why ScrollView:

- The stats screen can grow (especially with expanded decks)
- ScrollView makes it usable even if the list gets long

Why `contentContainerStyle`:

- With ScrollView you usually style the inner content container, not the scroll view itself

---

### Step 8) Render Deck Stats (Main Loop)

Use:

```
{decks.map((deck) => {
  ...
})}
```

We map over `decks` (hardcoded data) because:

- it guarantees we show every deck, even ones you haven’t studied yet
- those decks will just show 0 correct/wrong

For each deck:

1. Get the stats entry:

```
const deckEntry = state.stats.byDeck[deck.id];
```

2. Use fallback values if it doesn’t exist yet:

```
const correct = deckEntry?.correct ?? 0;
const wrong = deckEntry?.wrong ?? 0;
```

3. Compute derived totals:

```
const totalAnswered = correct + wrong;
```

4. Determine if this deck is expanded:

```
const isExpanded = expandedDeckId === deck.id;
```

---

### Step 9) Expand/Collapse Behavior Using DeckCard

Reuse `DeckCard` as the clickable header for each deck:

- `title={deck.title}`
- `isSelected={isExpanded}` (selected style becomes “expanded style”)
- `onPress` toggles expanded state

Toggle logic:

```
onPress:
  setExpandedDeckId(curr => curr === deck.id ? null : deck.id)
```

This means:

- If you click the expanded deck → collapse it
- If you click a different deck → expand that one instead

---

### Step 10) Deck Summary Line

Below the DeckCard, show a summary line:

- Correct
- Wrong
- Answered
- Percent

This should always display, even if the deck is not expanded.

Percent:

```
percent(correct, totalAnswered)
```

---

### Step 11) Expanded Panel: Render Question Stats

Only render the question panel when expanded:

```
{isExpanded && (
  <View> ... </View>
)}
```

Inside it, loop through the deck’s question ids:

```
deck.questionIds.map((qid) => { ... })
```

For each question id:

1. Find the question object (to display text):

```
const q = questions.find((qq) => qq.id === qid);
```

2. Find the stats entry for that question:

```
const qEntry = state.stats.byQuestion[qid];
```

3. Extract correct/wrong with fallback:

```
const qCorrect = qEntry?.correct ?? 0;
const qWrong = qEntry?.wrong ?? 0;
const qTotal = qCorrect + qWrong;
```

4. Render one row:

- left side: question text (use numberOfLines=2)
- right side: summary like `2-1 (67%)`

If the question can’t be found, display:

- `"(Question not found)"`

---

### Step 12) Collapse Button

At the bottom of the expanded panel, add a Collapse button:

```
<AppButton title="Collapse" onPress={() => setExpandedDeckId(null)} />
```

This gives the user an obvious way to close the panel.

---

## Common Mistakes

**1) Crashing when stats entry doesn’t exist**
Always use `?.` and `?? 0`.

**2) Forgetting ScrollView**
If you use a View, expanded content may not fit on screen.

**3) Not handling “no stats yet”**
Fresh installs will have empty stats objects.

---

## Quick Self-Test

Before finishing the lab, verify:

- On a fresh app install, you see “No stats yet”
- After studying one deck, deck stats show correct/wrong values
- Expanding a deck shows question-level stats
- Collapsing works
- Stats remain after restarting the app

</details>
