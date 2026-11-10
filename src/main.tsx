import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import App from "./App";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import { GameProvider } from "./game/GameContext";
import DebugPanel from "./game/DebugPanel";
// ⚠ Sizin main.tsx'inizdeki CSS import satırlarını (ör. import "./index.css";) silmeyin, burada bırakın.

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/play"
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
