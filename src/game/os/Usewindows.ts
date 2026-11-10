import { useCallback, useReducer } from "react";

/* ------------------------------------------------------------------ */
/* 1. Bir pencerenin bilgileri                                         */
/* ------------------------------------------------------------------ */

export type WindowState = {
  id: string; // uygulama adı, ör. "FileExplorer"
  title: string; // başlık çubuğunda görünen yazı
  x: number; // masaüstüne göre sol konum (px)
  y: number; // masaüstüne göre üst konum (px)
  z: number; // büyük olan öndedir
  minimized: boolean;
};

/* ------------------------------------------------------------------ */
/* 2. Aksiyonlar ve reducer                                            */
/* ------------------------------------------------------------------ */

type WindowsAction =
  | { type: "OPEN"; id: string; title: string }
  | { type: "CLOSE"; id: string }
  | { type: "FOCUS"; id: string }
  | { type: "MINIMIZE"; id: string }
  | { type: "MOVE"; id: string; x: number; y: number };

type WindowsState = { windows: WindowState[]; topZ: number };

const initialWindows: WindowsState = { windows: [], topZ: 1 };

export function windowsReducer(state: WindowsState, action: WindowsAction): WindowsState {
  switch (action.type) {
    case "OPEN": {
      const z = state.topZ + 1;
      const existing = state.windows.find((w) => w.id === action.id);
      // Zaten açıksa yeni pencere açma: küçültülmüşse geri getir ve öne al.
      if (existing) {
        return {
          topZ: z,
          windows: state.windows.map((w) =>
            w.id === action.id ? { ...w, minimized: false, z } : w
          ),
        };
      }
      // Yeni pencereler üst üste binmesin diye her biri biraz kaydırılarak açılır.
      const offset = (state.windows.length % 6) * 32;
      return {
        topZ: z,
        windows: [
          ...state.windows,
          { id: action.id, title: action.title, x: 120 + offset, y: 80 + offset, z, minimized: false },
        ],
      };
    }

    case "CLOSE":
      return { ...state, windows: state.windows.filter((w) => w.id !== action.id) };

    case "FOCUS": {
      const target = state.windows.find((w) => w.id === action.id);
      // Zaten en öndeyse ve görünürse hiçbir şey değişmez.
      if (!target || (target.z === state.topZ && !target.minimized)) return state;
      const z = state.topZ + 1;
      return {
        topZ: z,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, z, minimized: false } : w
        ),
      };
    }

    case "MINIMIZE":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, minimized: true } : w
        ),
      };

    case "MOVE":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, x: action.x, y: action.y } : w
        ),
      };

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* 3. Hook: bileşenlerin kullanacağı fonksiyonlar                       */
/* ------------------------------------------------------------------ */

export function useWindows() {
  const [state, dispatch] = useReducer(windowsReducer, initialWindows);

  const open = useCallback((id: string, title: string) => dispatch({ type: "OPEN", id, title }), []);
  const close = useCallback((id: string) => dispatch({ type: "CLOSE", id }), []);
  const focus = useCallback((id: string) => dispatch({ type: "FOCUS", id }), []);
  const minimize = useCallback((id: string) => dispatch({ type: "MINIMIZE", id }), []);
  const move = useCallback((id: string, x: number, y: number) => dispatch({ type: "MOVE", id, x, y }), []);

  // En öndeki görünür pencere (Taskbar'da vurgulamak için).
  const visible = state.windows.filter((w) => !w.minimized);
  const activeId = visible.length
    ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id
    : null;

  return { windows: state.windows, activeId, open, close, focus, minimize, move };
}

export type WindowsApi = ReturnType<typeof useWindows>;