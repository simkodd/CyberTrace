import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import App from "./App";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import { GameProvider } from "./game/GameContext";
import DebugPanel from "./game/DebugPanel";
import GamePage from "./game/GamePage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />

        {/* Oyun ekranı */}
        <Route
          path="/play"
          element={
            <GameProvider>
              <GamePage />
            </GameProvider>
          }
        />

        {/* Somia'nın test paneli: geliştirme sırasında durumu kontrol etmek için */}
        <Route
          path="/debug"
          element={
            <GameProvider>
              <DebugPanel />
            </GameProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);