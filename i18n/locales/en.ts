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
    gotIt: "Got it!",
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
  home: {
    tagline: "Think. Scan. Place.",
    chooseLevel: "Choose your level:",
    stats: "Stats",
    instructions: "Instructions",
    settings: "Settings",
    abandonTitle: "Abandon saved game?",
    abandonContent: "Your {{level}} game in progress will be deleted.",
    abandonStreak: "You will also lose your current streak of {{streak}} on {{level}}.",
    keepPlaying: "Keep playing",
    newGame: "New game!",
    welcomeTitle: "Welcome to SUDOKU",
    welcomeContent: "Fill the 9×9 grid so every row, column, and box contains the numbers 1–9.",
    showMeHow: "Show me how!",
    letsPlay: "Let's play!",
    lockedTitle: "{{level}} level is locked!",
    lockedContent_one:
      "You need to complete {{count}} game in {{previous}} level to unlock {{level}} level.",
    lockedContent_other:
      "You need to complete {{count}} games in {{previous}} level to unlock {{level}} level.",
    lockedProgress: "Progress: {{done}}/{{total}}",
  },
};

export default en;
