import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/* 1. Durum (state)                                                    */
/* ------------------------------------------------------------------ */

export type GameStatus = "idle" | "playing" | "complete";
// Bir seviyenin sonucu (oyun sonu ekranındaki döküm için)
export type LevelResult = {
  level: number;
  points: number;
  time: number; // saniye
  hintsUsed: number;
  wrongAnswers: number;
};
export type GameState = {
  currentLevel: number; // 1..LAST_LEVEL
  score: number; // toplam puan
  timeElapsed: number; // bu seviyede geçen saniye
  completedLevels: number[];
  hintsUsed: number; // bu seviyede kullanılan ipucu
  wrongAnswers: number; // bu seviyedeki yanlış keyword sayısı
    levelResults: LevelResult[];
  status: GameStatus;
};

// Final Level.
export const LAST_LEVEL = 5;

export const initialState: GameState = {
  currentLevel: 1,
  score: 0,
  timeElapsed: 0,
  completedLevels: [],
  hintsUsed: 0,
  wrongAnswers: 0,
    levelResults: [],
  status: "idle",
};

/* ------------------------------------------------------------------ */
/* 2. Aksiyonlar                                                       */
/* ------------------------------------------------------------------ */

export type GameAction =
  | { type: "START" }
  | { type: "TICK" }
  | { type: "USE_HINT" }
  | { type: "WRONG_ANSWER" }
  // points: bu seviyenin puanı. 6 Kasım'da levelRunner hesaplayacak.
   | { type: "COMPLETE_LEVEL"; points: number; time?: number }
  | { type: "RESET" };

/* ------------------------------------------------------------------ */
/* 3. Reducer: her aksiyonda durumun nasıl değiştiği                    */
/* ------------------------------------------------------------------ */

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START":
      // Oyun zaten sürüyorsa hiçbir şey değişmez.
      if (state.status === "playing") return state;
      return { ...initialState, status: "playing" };

    case "TICK":
      if (state.status !== "playing") return state;
      return { ...state, timeElapsed: state.timeElapsed + 1 };

    case "USE_HINT":
      if (state.status !== "playing" || state.hintsUsed >= 3) return state;
      return { ...state, hintsUsed: state.hintsUsed + 1 };

    case "WRONG_ANSWER":
      if (state.status !== "playing") return state;
      return { ...state, wrongAnswers: state.wrongAnswers + 1 };

       case "COMPLETE_LEVEL": {
      if (state.status !== "playing") return state;
      const isLast = state.currentLevel >= LAST_LEVEL;
      const points = Math.max(0, action.points);
      return {
        ...state,
        score: state.score + points,
        completedLevels: [...state.completedLevels, state.currentLevel],
        levelResults: [
          ...state.levelResults,
          {
            level: state.currentLevel,
            points,
            time: action.time ?? state.timeElapsed,
            hintsUsed: state.hintsUsed,
            wrongAnswers: state.wrongAnswers,
          },
        ],
        currentLevel: isLast ? state.currentLevel : state.currentLevel + 1,
        timeElapsed: 0,
        hintsUsed: 0,
        wrongAnswers: 0,
        status: isLast ? "complete" : "playing",
      };
    }

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* 4. localStorage: kaydet ve geri yükle                                */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "cybertrace-game";

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<GameState>;
    // Eksik ya da bozuk alan varsa varsayılan değerle doldur.
       return {
      ...initialState,
      ...saved,
      completedLevels: Array.isArray(saved.completedLevels) ? saved.completedLevels : [],
      levelResults: Array.isArray(saved.levelResults) ? saved.levelResults : [],
    };
  } catch {
    return initialState;
  }
}

function saveState(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gizli sekme vb. durumlarda kaydedemezsek oyun yine çalışır.
  }
}

/* ------------------------------------------------------------------ */
/* 5. Context ve Provider                                              */
/* ------------------------------------------------------------------ */

type GameContextValue = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  // Üçüncü parametre (loadState): ilk açılışta durumu localStorage'dan al.
  const [state, dispatch] = useReducer(gameReducer, initialState, loadState);

  // Durum her değiştiğinde kaydet.
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Oyun sürerken her saniye TICK gönder.
  useEffect(() => {
    if (state.status !== "playing") return;
    const id = window.setInterval(() => dispatch({ type: "TICK" }), 1000);
    return () => window.clearInterval(id);
  }, [state.status]);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

// Bileşenlerde kullanım: const { state, dispatch } = useGame();
export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame, GameProvider içinde kullanılmalı.");
  return ctx;
}