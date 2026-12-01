/**
 * `narration-audio.mjs` için tip bildirimleri.
 *
 * Çekirdek düz JavaScript'tir, çünkü hem Playwright spec'leri (TypeScript) hem de
 * `scripts/render-narration.mjs` (düz Node) onu içe aktarır. Tek kaynak olsun diye
 * ikisine de aynı dosya verilir; tipler burada durur.
 */

export interface NarrationAudio {
  hash: string;
  file: string;
  path: string;
  durationMs: number;
  cached: boolean;
}

/** Yakalama koşusundan gelen ham işaret. */
export interface StretchCue {
  /** Cümlenin başlaması gereken ham an (ms, kayıt başlangıcına göre). */
  atMs: number;
  /** Eylem bittikten sonra ekranın durduğu ham an — dondurma buraya eklenir. */
  holdMs?: number;
  durationMs: number;
  text: string;
  hash?: string;
  file?: string;
}

/** Son işlem sonrası, **çıktı** videosundaki yeri belli olan anlatım. */
export interface StretchEntry {
  index: number;
  text: string;
  hash?: string;
  file?: string;
  startMs: number;
  durationMs: number;
  rawAtMs: number;
  rawHoldMs: number;
  freezeMs: number;
}

export interface StretchFreeze {
  atMs: number;
  addMs: number;
}

export interface StretchPlan {
  freezes: StretchFreeze[];
  entries: StretchEntry[];
  /** Uzatma sonrası toplam video süresi (ms). */
  totalMs: number;
  /** Eklenen donmuş kare toplamı (ms). */
  insertedMs: number;
}

export const MAX_NARRATION_CHARS: number;
export const ESTIMATE_CHARS_PER_SECOND: number;

export const TTS_VOICES: Record<string, { voice: string; lang: string }>;
export function ttsConfig(locale?: string): { voice: string; lang: string; project: string };
export function estimateDurationMs(text: string): number;
export function getAccessToken(forceRefresh?: boolean): string;
export function mediaDurationMs(filePath: string): number;
export function videoDurationMs(filePath: string): number;
export function textHash(text: string): string;
export function synthesizeTts(text: string, outputPath: string, locale?: string): Promise<void>;
export function ensureNarrationAudio(text: string, ttsDir: string, locale?: string): Promise<NarrationAudio>;

export function planStretch(options: {
  cues: StretchCue[];
  rawEndMs: number;
  gapMs?: number;
  tailMs?: number;
}): StretchPlan;

export interface TrimPlan {
  /** Kaynaktaki kırpma başlangıcı (ms). */
  startMs: number;
  /** Kaynaktaki kırpma bitişi (ms) — `trim=end` mutlak zaman ister. */
  endMs: number;
  /** Damgaları `startMs` kadar geri çekilmiş işaretler. */
  cues: StretchCue[];
  /** Kırpılmış kaydın süresi (ms). */
  rawEndMs: number;
}

export function planTrim(options: {
  cues: StretchCue[];
  rawEndMs: number;
  preRollMs?: number;
  tailMs?: number;
}): TrimPlan;

export function buildVideoFilter(
  freezes: StretchFreeze[],
  fps?: number,
  trim?: { startMs: number; endMs?: number } | null,
): string;
export function buildAudioFilter(entries: StretchEntry[], firstAudioInput?: number): string;
export function wrapCaption(text: string, max?: number): string;
export function buildSrt(entries: StretchEntry[]): string;
export function formatClock(ms: number): string;
