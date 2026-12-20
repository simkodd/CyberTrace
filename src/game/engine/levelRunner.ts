import { useGame, type GameState } from "../GameContext";
import { reportSubmit } from "../../lib/api";

/* ------------------------------------------------------------------ */
/* 1. Seviye verisinin tipleri (docs/levels.md ile aynı)                */
/* ------------------------------------------------------------------ */

export type LevelFile = { name: string; type: "text"; content: string };

export type LevelEmail = {
  id: string;
  from: string;
  subject: string;
  date: string;
  body: string;
  link?: { text: string; href: string };
  headers?: string;
  isPhishing: boolean;
  clues?: string[];
};
// Level 4: sahte web portalının sayfaları (WebBrowser uygulaması kullanır)
export type SitePage = {
  title: string;
  body: string[]; // düz metin paragrafları (HTML çalıştırılmaz)
  source?: string; // "View source"da görünen sahte HTML
};

export type LevelSite = {
  home: string; // tarayıcının açılış adresi
  pages: Record<string, SitePage>; // adres → sayfa; listede olmayan adres 404
};
// Level 5: ağ trafiği kaydı (PacketViewer) ve ağ haritası (NetworkMap)
export type Packet = {
  id: number;
  time: string; // "03:00:14"
  src: string;
  dst: string;
  port: number;
  protocol: string; // TCP, UDP, DNS, HTTPS…
  size: number; // bayt
  info: string;
  payload?: string; // sadece önemli paketlerde
};

export type NetworkDevice = {
  id: string;
  label: string;
  ip: string;
  compromised?: boolean;
  external?: boolean;
};

export type LevelNetwork = {
  devices: NetworkDevice[];
  links: [string, string][];
};
export type LevelData = {
  id: number;
  title: string;
  mission: string;
  files: LevelFile[];
  emails?: LevelEmail[];
    site?: LevelSite;
      packets?: Packet[];
  network?: LevelNetwork;
    finalMessage?: string; // son seviyede, oyunu kapatan metin
  apps: string[];
  keyword: string;
  hints: string[];
};

/* ------------------------------------------------------------------ */
/* 2. Seviyeleri yükle: src/game/levels/levelX.json otomatik bulunur    */
/* ------------------------------------------------------------------ */

const modules = import.meta.glob<{ default: LevelData }>("../levels/level*.json", { eager: true });

const LEVELS: Record<number, LevelData> = {};
for (const mod of Object.values(modules)) {
  LEVELS[mod.default.id] = mod.default;
}

export function getLevel(id: number): LevelData | undefined {
  return LEVELS[id];
}

/* ------------------------------------------------------------------ */
/* 3. Keyword kontrolü                                                  */
/* ------------------------------------------------------------------ */

// Boşlukları atar ve büyük harfe çevirir. "en-US": Türkçe klavyede
// "firewall" yazan oyuncu "FİREWALL" değil "FIREWALL" elde etsin diye.
export function normalizeKeyword(input: string): string {
  return input.replace(/\s+/g, "").toLocaleUpperCase("en-US");
}

export function checkKeyword(level: LevelData, input: string): boolean {
  return normalizeKeyword(input) === normalizeKeyword(level.keyword);
}

/* ------------------------------------------------------------------ */
/* 4. Puan                                                              */
/* ------------------------------------------------------------------ */

export const SCORING = {
  base: 1000,
  hintCost: 100,
  wrongCost: 25,
  timeBonusMax: 300,
} as const;

export type ScoreBreakdown = {
  base: number;
  hintPenalty: number;
  wrongPenalty: number;
  timeBonus: number;
  total: number;
};

export function calculateScore(
  s: Pick<GameState, "hintsUsed" | "wrongAnswers" | "timeElapsed">,
): ScoreBreakdown {
  const hintPenalty = s.hintsUsed * SCORING.hintCost;
  const wrongPenalty = s.wrongAnswers * SCORING.wrongCost;
  const timeBonus = Math.max(0, SCORING.timeBonusMax - s.timeElapsed);
  const total = Math.max(0, SCORING.base - hintPenalty - wrongPenalty + timeBonus);
  return { base: SCORING.base, hintPenalty, wrongPenalty, timeBonus, total };
}

/* ------------------------------------------------------------------ */
/* 5. Bileşenlerin kullanacağı hook                                     */
/* ------------------------------------------------------------------ */

export type SubmitResult =
  | { status: "empty" }
  | { status: "wrong" }
  | { status: "correct"; score: ScoreBreakdown };

/**
 * Kullanım: const { level, hints, submit, revealHint } = useLevelRunner();
 * submit("firewall") → doğruysa seviyeyi bitirir ve puan dökümünü döndürür
 * (Somia'nın LevelComplete ekranı bu dökümü gösterecek).
 */
export function useLevelRunner() {
  const { state, dispatch } = useGame();
  const level = getLevel(state.currentLevel);

  const submit = (input: string): SubmitResult => {
    if (!normalizeKeyword(input)) return { status: "empty" };
    if (!level || state.status !== "playing") return { status: "wrong" };
    reportSubmit(level.id, input);

    if (!checkKeyword(level, input)) {
      dispatch({ type: "WRONG_ANSWER" });
      return { status: "wrong" };
    }

    const score = calculateScore(state);
    dispatch({ type: "COMPLETE_LEVEL", points: score.total });
    return { status: "correct", score };
  };

  const revealHint = () => {
    if (level && state.hintsUsed < level.hints.length) dispatch({ type: "USE_HINT" });
  };

  return {
    level,
    hints: level ? level.hints.slice(0, state.hintsUsed) : [],
    submit,
    revealHint,
  };
}