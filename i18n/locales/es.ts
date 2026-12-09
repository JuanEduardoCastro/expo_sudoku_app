import en from "./en";

const es: typeof en = {
  settings: {
    title: "Ajustes",
    darkMode: "Modo oscuro",
    lightMode: "Modo claro",
    vibrationOn: "Vibración activada",
    vibrationOff: "Vibración desactivada",
    soundOn: "Sonido activado",
    soundOff: "Sonido desactivado",
    language: "Idioma: Español",
  },
  common: {
    loading: "Cargando...",
    goBack: "Volver",
    gotIt: "¡Entendido!",
  },
  errorBoundary: {
    title: "Algo salió mal.",
    message: "La aplicación encontró un error inesperado.",
    retry: "¡Intentar de nuevo!",
  },
  levels: {
    easy: { name: "Fácil", sub: "Un comienzo tranquilo" },
    medium: { name: "Medio", sub: "Se pone interesante" },
    hard: { name: "Difícil", sub: "Requiere concentración total" },
    expert: { name: "Experto", sub: "Para los más dedicados" },
    test: { name: "Prueba", sub: "Solo desarrollo" },
  },
  levelBox: {
    a11yLabel: "Dificultad {{level}}",
    a11yLabelLocked: "Dificultad {{level}}, bloqueada",
    hintLocked_one: "Completa {{count}} partida en el nivel anterior para desbloquearlo",
    hintLocked_other: "Completa {{count}} partidas en el nivel anterior para desbloquearlo",
    hintSaved: "Ya hay una partida guardada",
    hintNew: "Empezar una partida nueva",
    lockedSub_one: "🔒 Completa {{count}} partida para desbloquear",
    lockedSub_other: "🔒 Completa {{count}} partidas para desbloquear",
    resumeA11y: "Reanudar partida en {{level}}",
    continueTitle: "¡Sigue jugando!",
    continueSub: "Nivel {{level}}",
  },
  instructions: {
    title: "Cómo jugar",
    goal: "• El objetivo es completar una cuadrícula de 9x9 con dígitos, de modo que cada columna, cada fila y cada uno de los nueve cuadros de 3x3 contengan todos los dígitos del 1 al 9.",
    highlight:
      "• En los niveles Fácil y Medio, al seleccionar una celda vacía se resaltan su fila, su columna y su cuadro de 3x3.",
    pad: "• Toca un número del teclado inferior para colocarlo en la celda seleccionada.",
    clue: '• Si te atascas, ¡usa el botón "Pistas" para recibir ayuda!',
  },
  home: {
    tagline: "Piensa. Observa. Coloca.",
    chooseLevel: "Elige tu nivel:",
    stats: "Estadísticas",
    instructions: "Instrucciones",
    settings: "Ajustes",
    abandonTitle: "¿Abandonar la partida guardada?",
    abandonContent: "Tu partida en curso del nivel {{level}} se borrará.",
    abandonStreak: "También perderás tu racha actual de {{streak}} en el nivel {{level}}.",
    keepPlaying: "Seguir jugando",
    newGame: "¡Nueva partida!",
    welcomeTitle: "¡Te damos la bienvenida a SUDOKU!",
    welcomeContent:
      "Completa la cuadrícula de 9×9 para que cada fila, columna y cuadro contenga los números del 1 al 9.",
    showMeHow: "¡Muéstrame cómo!",
    letsPlay: "¡A jugar!",
    lockedTitle: "¡El nivel {{level}} está bloqueado!",
    lockedContent_one:
      "Necesitas completar {{count}} partida en el nivel {{previous}} para desbloquear el nivel {{level}}.",
    lockedContent_other:
      "Necesitas completar {{count}} partidas en el nivel {{previous}} para desbloquear el nivel {{level}}.",
    lockedProgress: "Progreso: {{done}}/{{total}}",
  },
};

export default es;
