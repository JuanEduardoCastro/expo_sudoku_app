const en = {
  settings: {
    title: "Settings",
    darkMode: "Dark mode",
    lightMode: "Light mode",
    vibrationOn: "Vibration tick enabled",
    vibrationOff: "Vibration tick disabled",
    soundOn: "Sound enabled",
    soundOff: "Sound disabled",
    language: "Language: English",
  },
  common: {
    loading: "Loading...",
    goBack: "Go back",
  },
  errorBoundary: {
    title: "Something went wrong.",
    message: "The app encountered an unexpected error.",
    retry: "Try again!",
  },
  levels: {
    easy: { name: "Easy", sub: "A gentle start" },
    medium: { name: "Medium", sub: "Getting interesting" },
    hard: { name: "Hard", sub: "True focus required" },
    expert: { name: "Expert", sub: "For the dedicated ones" },
    test: { name: "Test", sub: "Dev only" },
  },
  levelBox: {
    a11yLabel: "{{level}} difficulty",
    a11yLabelLocked: "{{level}} difficulty, locked",
    hintLocked_one: "Complete {{count}} game in the previous level to unlock",
    hintLocked_other: "Complete {{count}} games in the previous level to unlock",
    hintSaved: "A game is already saved",
    hintNew: "Start a new game",
    lockedSub_one: "🔒 Complete {{count}} game to unlock",
    lockedSub_other: "🔒 Complete {{count}} games to unlock",
    resumeA11y: "Resume {{level}} game",
    continueTitle: "Continue playing!",
    continueSub: "{{level}} level",
  },
  instructions: {
    title: "How to Play Sudoku",
    goal: "• The goal is to fill a 9x9 grid with digits so that each column, each row, and each of the nine 3x3 subgrids that compose the grid contain all of the digits from 1 to 9.",
    highlight:
      "• On Easy and Medium levels, selecting an empty cell highlights its row, column and 3x3 grid.",
    pad: "• Tap a number from the number pad at the bottom to place it in the selected cell.",
    clue: '• If you get stuck, use the "Clue" button for a hint!',
  },
};

export default en;
