import { useGame } from "./GameContext";

// GEÇİCİ test ekranı. Seda'nın GamePage'i gelince main.tsx'ten kaldırılacak.
export default function DebugPanel() {
  const { state, dispatch } = useGame();

  return (
    <div style={{ padding: 24, fontFamily: "monospace", color: "#e5e7eb", background: "#0b0f14", minHeight: "100vh" }}>
      <h1>GameContext test</h1>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
        <button onClick={() => dispatch({ type: "START" })}>START</button>
        <button onClick={() => dispatch({ type: "USE_HINT" })}>USE_HINT</button>
        <button onClick={() => dispatch({ type: "WRONG_ANSWER" })}>WRONG_ANSWER</button>
        <button onClick={() => dispatch({ type: "COMPLETE_LEVEL", points: 1000 })}>COMPLETE_LEVEL (+1000)</button>
        <button onClick={() => dispatch({ type: "RESET" })}>RESET</button>
      </div>
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </div>
  );
}