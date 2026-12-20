// Structured JSON logger (pino). Every line is one JSON object, so Loki/Alloy
// can read fields such as "level", "msg" and "levelId" without regex.
import pino from "pino";

export const TEAM = process.env.TEAM_NAME || "Seda & Somia";
export const STUDENT_IDS = process.env.STUDENT_IDS || "STUDENT_ID_1,STUDENT_ID_2";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  // "level": "info" instead of pino's numeric 30 – easier to filter in Grafana
  formatters: { level: (label) => ({ level: label }) },
  base: { service: "cybertrace-api", team: TEAM, studentIds: STUDENT_IDS },
  timestamp: pino.stdTimeFunctions.isoTime,
});
