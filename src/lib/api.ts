// Sends each keyword attempt to the CyberTrace API (server/), so real players
// show up in Prometheus metrics and Loki logs. The game still checks the keyword
// locally, so it keeps working when no API is running (plain `npm run dev`).
export function reportSubmit(levelId: number, keyword: string): void {
  fetch(`/api/levels/${levelId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword }),
  }).catch(() => {
    /* API not running: ignore */
  });
}
