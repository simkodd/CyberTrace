// Loads the game's level files (the same JSON the React game uses) and gives
// a public view of each level without the keyword, so answers stay on the server.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIR = resolve(here, "../../src/game/levels");

export function loadLevels(dir = process.env.LEVELS_DIR || DEFAULT_DIR) {
  const levels = new Map();
  for (const file of readdirSync(dir).filter((f) => /^level\d+\.json$/.test(f))) {
    const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
    levels.set(data.id, data);
  }
  return levels;
}

// Same rule as the frontend (levelRunner.ts): drop spaces, upper-case in en-US
export function normalizeKeyword(input) {
  return String(input ?? "").replace(/\s+/g, "").toLocaleUpperCase("en-US");
}

export function publicLevel(level) {
  const { keyword, hints, finalMessage, ...rest } = level;
  return { ...rest, hintCount: hints.length };
}

export function summary(level) {
  return { id: level.id, title: level.title, apps: level.apps, hintCount: level.hints.length };
}
