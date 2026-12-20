import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import App from "./App";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import { GameProvider } from "./game/GameContext";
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
      </Routes>
    </BrowserRouter>
  </StrictMode>
);