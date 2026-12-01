/// <reference types="node" />
/**
 * Eğitim modülleri için ortak anlatım/kayıt yardımcıları.
 *
 * ── Üç mod ───────────────────────────────────────────────────────────────────
 *
 * `realtime` (varsayılan)
 *     Sesler çekim sırasında üretilir ve **her cümle bitene kadar beklenir**.
 *     Kayıt, videonun kendisi kadar sürer: Modül 3 için ~15 dakika.
 *     Çıktı: `<modul>-narrated.mp4` + `<modul>.srt` + `tts-meta.json`.
 *
 * `capture` (NARRATION_MODE=capture)  →  `npm run video:render` ile tamamlanır
 *     Hiç TTS çağrılmaz ve **hiçbir cümle beklenmez**. Sahne, arayüzün kendi hızında
 *     oynanır; her anlatımın *nereye* düştüğü `capture.json`'a yazılır. Ses ve süre
 *     sonradan, `scripts/render-narration.mjs` içinde eklenir: cümlenin sığmadığı
 *     yerde ham kayıt **donmuş kareyle uzatılır**.
 *     Neden çalışır: bir cümle okunurken ekran zaten duruyor. Beklemenin videoya
 *     kattığı tek şey aynı karenin tekrarıdır, onu da ffmpeg üretebilir.
 *     Kazanç: çekim ~5 kat kısalır ve **senaryo ile anlatım ayrı ayrı yinelenebilir** —
 *     yalnızca cümle değiştiyse tarayıcıyı hiç açmadan `video:render` yeter.
 *     Çıktı: ham `.webm` + `capture.json` (video sonraki adımda üretilir).
 *
 * `fast` (FAST_MODE=0.3)
 *     Sessiz önizleme. Ses üretilmez, süreler metin uzunluğundan tahmin edilir.
 *     Çıktı: `<modul>-preview.mp4` + `tts-meta.fast.json`. Seslendirilmiş
 *     çıktılara **hiç dokunmaz**; hızlı bir önizleme bitmiş bir videoyu bozamaz.
 *
 * Kaynak: EGITIM-AKISI.md §7–§8 (çekim ve yazım kuralları), playwright/README.md.
 */

import { BrowserContext, Locator, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import {
  ensureNarrationAudio, estimateDurationMs, textHash, ttsConfig,
  mediaDurationMs, videoDurationMs, planStretch, buildVideoFilter, buildAudioFilter,
  buildSrt, MAX_NARRATION_CHARS,
} from '../scripts/narration-audio.mjs';
import { execSync } from 'child_process';
import { VIDEO_LOCALE, VideoLocale, localizedModuleName } from './video-locale';

// ─── Tipler ──────────────────────────────────────────────────────────────────

export interface TimelineEntry {
  index: number;
  hash: string;
  text: string;
  file: string;
  duration_ms: number;
  timestamp_ms: number;
  /** Ekranın durduğu, dondurmanın ekleneceği an (`capture` modunda anlamlı). */
  hold_ms: number;
  /** Süre gerçek sesten değil, metin uzunluğundan tahmin edildiğinde true. */
  estimated?: boolean;
}

export interface NarrationContext {
  timeline: TimelineEntry[];
  narrateIndex: number;
  scriptStart: number;
  ttsDir: string;
  videoDir: string;
  shotDir: string;
  moduleName: string;
  /** Anlatımın ve arayüzün dili (`VIDEO_LOCALE`). Ses ve çıktı klasörü buna göre seçilir. */
  locale: VideoLocale;
  page?: Page;
  /** Gecikmeli altyazı temizliğini, araya giren yeni anlatıma karşı korur. */
  subtitleSeq: number;
  /** Ekranda duran altyazı: sayfa yenilendiğinde geri yazılır. */
  currentSubtitle: string;
}

// ─── Yapılandırma ────────────────────────────────────────────────────────────

/**
 * Mock istemci her kullanıcı adı/parolayı kabul eder (`createMockArmikomClient`).
 * Bu değerler yalnızca kamerada makul görünmek için var.
 */
export const DEMO_USERNAME = 'operator1';
export const DEMO_PASSWORD = process.env['DEMO_PASSWORD'] || 'demo-parola';

/** Vite dev sunucusu. `npm run dev -- --mode mock` bunu 5173'te açar. */
export const BASE_URL = process.env['BASE_URL'] || 'http://localhost:5173';

/** Konsolun localStorage anahtarları — fixture bunları ilk boyamadan önce tohumlar. */
export const LOCALE_KEY = 'armikom:locale';
export const THEME_KEY = 'armikom-theme';
export const TOKEN_KEY = 'armikom:tokens';
export const REMEMBERED_USERNAME_KEY = 'armikom:rememberedUsername';
export const SEARCH_RECENT_KEY = 'armikom.search.recent';
export const SIDE_DRAFT_KEY = 'armikom.side-draft.v1';

function envMs(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/**
 * İki cümle arasındaki sessizlik.
 *
 * Eskiden 700 ms + 250 ms altyazı gecikmesiydi ve materyal bu yüzden ağır akıyordu:
 * bir modülde altmış cümle var, yani her videoda bir dakikaya yakın ölü hava.
 * Nefes payı olarak 250 ms yeter; anlatımın kendi sonundaki sessizlik zaten sayılıyor.
 * `capture` modunda bu değer çekime hiç girmez — son işlemde uygulanır, yani
 * yeniden çekmeden `NARRATION_GAP_MS` ile ayarlanabilir.
 */
export const NARRATION_GAP_MS = envMs('NARRATION_GAP_MS', 250);

/**
 * Cümle başladıktan **ne kadar sonra** tıklama iner.
 *
 * Sıfır olsaydı ses ile hareket aynı kareye düşer, izleyici ikisini birden yakalayamazdı;
 * cümlenin sonuna konsaydı (eski davranış) izleyici önce dinler, sonra görürdü — ve
 * konuşma bitene kadar ekranda hiçbir şey olmazdı. Doğrusu arada: ilk birkaç kelime
 * kulağa girer, hareket onun üstüne biner.
 */
export const ACTION_LEAD_MS = envMs('ACTION_LEAD_MS', 450);

/** Tıklamadan sonra arayüzün tepkisini kamerada bırakma payı. */
export const ACTION_SETTLE_MS = envMs('ACTION_SETTLE_MS', 350);

/**
 * DOM'a yazılan altyazı/çerçevenin karede görünmesi için beklenen süre.
 *
 * `capture` modunda bu şart: dondurma noktasındaki kare, cümle boyunca ekranda kalacak
 * olan karedir. Boyanmamış bir kare dondurulursa cümlenin tamamı altyazısız akar.
 */
const PAINT_SETTLE_MS = envMs('PAINT_SETTLE_MS', 150);

/**
 * `capture` modunda tek bir `pause()` çağrısının üst sınırı.
 *
 * Sıfırlanamaz: spec'lerdeki duraklamaların çoğu ölü hava değil, ekranın oturmasını
 * bekleyen görsel paydır (liste yükleniyor, pencere açılıyor). Yarım boyanmış bir kare
 * dondurulursa bütün cümle boyunca ekranda kalır.
 */
const CAPTURE_MAX_PAUSE_MS = envMs('CAPTURE_PAUSE_MS', 800);

// ─── Mod ─────────────────────────────────────────────────────────────────────

export type NarrationMode = 'realtime' | 'capture' | 'fast';

/**
 * FAST_MODE / MAX_PAUSE_MS ayarlıysa duraklama üst sınırını ms olarak verir.
 *
 *   FAST_MODE=2    -> 2000 ms      FAST_MODE=0.5 -> 500 ms
 *   FAST_MODE=true -> 1000 ms      MAX_PAUSE_MS=1500 -> 1500 ms
 */
export function getFastModeMs(): number | null {
  const raw = process.env['FAST_MODE'] || process.env['MAX_PAUSE_MS'];
  if (!raw) return null;
  if (raw === 'true' || raw === '1') return 1000;
  const parsed = parseFloat(raw);
  if (isNaN(parsed) || parsed <= 0) return null;
  return parsed > 100 ? Math.round(parsed) : Math.round(parsed * 1000);
}

export function isFastMode(): boolean {
  return getFastModeMs() !== null;
}

export function isCaptureMode(): boolean {
  return (process.env['NARRATION_MODE'] || '').toLowerCase() === 'capture';
}

export function narrationMode(): NarrationMode {
  if (isCaptureMode()) return 'capture';
  if (isFastMode()) return 'fast';
  return 'realtime';
}

// ─── Bekleme ─────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

/**
 * Sahnenin görsel temposu: tıklamadan önceki nefes, pencere açılırken geçen an.
 * `capture` modunda **kısaltılmaz** — çekimde ne görülüyorsa videoda o görünecek.
 */
export async function beat(ms: number): Promise<void> {
  const fast = getFastModeMs();
  return sleep(fast !== null ? Math.min(ms, fast) : ms);
}

/**
 * Spec'lerin kullandığı genel duraklama. `capture` modunda tavanlanır: ekranın
 * oturması için yeter, ama çekimi uzatmaz.
 */
export async function pause(ms: number): Promise<void> {
  const fast = getFastModeMs();
  if (fast !== null) return sleep(Math.min(ms, fast));
  if (isCaptureMode()) return sleep(Math.min(ms, CAPTURE_MAX_PAUSE_MS));
  return sleep(ms);
}

/**
 * Anlatımın kalan süresi kadar bekler. `capture` modunda hiç beklemez — bu boşluk
 * son işlemde donmuş kareyle üretilir.
 */
async function waitNarration(ms: number): Promise<void> {
  if (isCaptureMode()) return;
  const fast = getFastModeMs();
  return sleep(fast !== null ? Math.min(ms, fast) : ms);
}

/**
 * Cümlenin kalanını bekler: **eylemde geçen süre düşülür.**
 *
 * Bu düşme olmadan, cümlenin altında yapılan iş (tıklama, sayfa yüklemesi, alanın
 * karakter karakter dolması) cümlenin süresine eklenirdi — yani eylemi öne almak
 * videoyu kısaltmaz, tam tersine her sahneye eylem kadar sessizlik eklerdi.
 */
async function finishNarration(
  startedAt: number,
  durationMs: number,
  extraMs: number = NARRATION_GAP_MS,
): Promise<void> {
  await waitNarration(Math.max(0, durationMs - (Date.now() - startedAt)) + extraMs);
}

// ─── Bağlam ──────────────────────────────────────────────────────────────────

/**
 * `root` çıktı kökünü seçer: eğitim materyali `playwright/` altına, pazarlama
 * materyali `pazarlama/` altına yazar. İki seri aynı hattı paylaşır ama birbirinin
 * kaydını, TTS önbelleğini ve videolarını asla ezmez.
 */
export function createNarrationContext(
  moduleName: string,
  page?: Page,
  options: { root?: string } = {},
): NarrationContext {
  const root = options.root ?? 'playwright';
  // `modul-01` (tr) / `modul-01-en`: iki dil birbirinin sesini ve videosunu ezmez.
  const name = localizedModuleName(moduleName);
  return {
    timeline: [],
    narrateIndex: 0,
    scriptStart: Date.now(),
    ttsDir: `${root}/tts/${name}`,
    videoDir: `${root}/videos/${name}`,
    shotDir: `${root}/screenshots/${name}`,
    moduleName: name,
    locale: VIDEO_LOCALE,
    page,
    subtitleSeq: 0,
    currentSubtitle: '',
  };
}

/**
 * Bu modülün önceki kayıtlarını siler ve çıktı klasörlerini (yeniden) oluşturur.
 * TTS önbelleği bilerek korunur — pahalı olan kısım o.
 *
 * Kayıt bağlamı oluşturulmadan önce çalışmalı; `scriptStart`'ı sıfırlar, böylece
 * ses zaman damgaları videonun başlangıcıyla hizalanır.
 */
export function prepareModuleDirs(ctx: NarrationContext): void {
  for (const dir of [ctx.videoDir, ctx.ttsDir, ctx.shotDir]) {
    fs.mkdirSync(dir, { recursive: true });
  }
  for (const file of fs.readdirSync(ctx.videoDir)) {
    if (file.endsWith('.webm')) fs.unlinkSync(path.join(ctx.videoDir, file));
  }
  ctx.timeline = [];
  ctx.narrateIndex = 0;
  ctx.scriptStart = Date.now();
  ctx.currentSubtitle = '';
}

// ─── Altyazı (ekran üstü) ────────────────────────────────────────────────────

export async function showSubtitle(page: Page, text: string): Promise<void> {
  await page.evaluate((txt) => {
    let sub = document.getElementById('playwright-subtitle-box');
    if (!sub) {
      sub = document.createElement('div');
      sub.id = 'playwright-subtitle-box';
      sub.setAttribute('style', `
        position: fixed;
        bottom: 32px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10000000;
        background: rgba(15, 23, 42, 0.92);
        color: #ffffff;
        padding: 12px 26px;
        border-radius: 10px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 19px;
        font-weight: 500;
        line-height: 1.45;
        text-align: center;
        max-width: 68%;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.2);
        pointer-events: none;
        transition: opacity 0.2s ease;
      `);
      document.body.appendChild(sub);
    }
    if (!txt) {
      sub.style.display = 'none';
    } else {
      sub.textContent = txt;
      sub.style.display = 'block';
    }
  }, text).catch(() => {});
}

/**
 * Altyazı kutusu `document.body`'ye asılıdır; tam sayfa yüklemesi (giriş, `page.goto`,
 * dil değiştirince gelen `location.reload()`) onu götürür.
 *
 * Eskiden sorun değildi: tıklama cümlenin **sonunda** olduğu için altyazının gitmesi
 * gereken an ile yüklemenin geldiği an denk düşüyordu. Artık eylem cümlenin başında —
 * yeniden yazılmazsa cümlenin geri kalanı altyazısız akar. `capture` modunda bu daha da
 * ağır olurdu: dondurulan kare o cümlenin tamamı boyunca ekranda kalır.
 */
export function keepSubtitleAcrossNavigations(ctx: NarrationContext, page: Page): void {
  page.on('domcontentloaded', () => {
    if (ctx.currentSubtitle) void showSubtitle(page, ctx.currentSubtitle);
  });
}

/**
 * Ait olduğu anlatım bittiğinde altyazıyı gizler — araya daha yeni bir anlatım
 * girmediyse. Bu olmadan son cümle bütün sessiz duraklamalar boyunca ekranda kalır.
 *
 * `capture` modunda **çağrılmaz**: orada altyazı bir sonraki anlatıma kadar durmalı,
 * çünkü çıktıdaki görünme süresi ham kayıttan değil, son işlemdeki uzatmadan doğar.
 */
function scheduleSubtitleClear(ctx: NarrationContext, page: Page, afterMs: number): void {
  const seq = ctx.subtitleSeq;
  const timer = setTimeout(() => {
    if (ctx.subtitleSeq === seq) {
      ctx.currentSubtitle = '';
      void showSubtitle(page, '');
    }
  }, afterMs);
  timer.unref?.();
}

// ─── Vurgu (anlatımın konusu) ────────────────────────────────────────────────

/**
 * `locator` çevresine kırmızı çerçeve çizer ve geri kalanı karartır — EGITIM-AKISI §8'deki
 * vurgu kuralı. Tamamen görseldir: hiçbir zaman tıklamayı engellemez.
 */
export async function spotlight(locator: Locator, label?: string): Promise<void> {
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  const box = await locator.boundingBox();
  if (!box) return;
  await locator.page().evaluate(({ b, text }) => {
    let ring = document.getElementById('playwright-spotlight');
    if (!ring) {
      ring = document.createElement('div');
      ring.id = 'playwright-spotlight';
      document.body.appendChild(ring);
    }
    const pad = 6;
    ring.setAttribute('style', `
      position: fixed;
      left: ${b.x - pad}px;
      top: ${b.y - pad}px;
      width: ${b.width + pad * 2}px;
      height: ${b.height + pad * 2}px;
      border: 3px solid #ef4444;
      border-radius: 8px;
      box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.28);
      z-index: 9999998;
      pointer-events: none;
      transition: all 0.18s ease;
    `);

    let tag = document.getElementById('playwright-spotlight-label');
    if (text) {
      if (!tag) {
        tag = document.createElement('div');
        tag.id = 'playwright-spotlight-label';
        document.body.appendChild(tag);
      }
      tag.textContent = text;
      tag.setAttribute('style', `
        position: fixed;
        left: ${b.x - pad}px;
        top: ${Math.max(4, b.y - pad - 28)}px;
        background: #ef4444;
        color: #fff;
        font: 600 14px/1.6 system-ui, -apple-system, sans-serif;
        padding: 2px 10px;
        border-radius: 5px;
        z-index: 9999999;
        pointer-events: none;
      `);
    } else if (tag) {
      tag.remove();
    }
  }, { b: box, text: label ?? '' }).catch(() => {});
}

export async function clearSpotlight(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.getElementById('playwright-spotlight')?.remove();
    document.getElementById('playwright-spotlight-label')?.remove();
  }).catch(() => {});
}

/**
 * Chromium'un sayfa dışında çizdiği ve bu yüzden kayda hiç düşmeyen native
 * `confirm()` / `alert()` kutusunun temsilî karşılığı. Bilerek "temsilî" diye
 * etiketlenir — izleyici bunu ürünün kendi penceresi sanmamalı (EGITIM-AKISI §8).
 */
export async function nativeDialogNotice(page: Page, message: string): Promise<void> {
  await page.evaluate((msg) => {
    let box = document.getElementById('playwright-native-dialog');
    if (!box) {
      box = document.createElement('div');
      box.id = 'playwright-native-dialog';
      document.body.appendChild(box);
    }
    box.setAttribute('style', `
      position: fixed;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10000001;
      min-width: 460px;
      max-width: 640px;
      background: #f6f6f6;
      color: #111;
      border: 1px solid #b9b9b9;
      border-top: none;
      border-radius: 0 0 12px 12px;
      box-shadow: 0 12px 28px rgba(0,0,0,0.28);
      font-family: system-ui, -apple-system, sans-serif;
      overflow: hidden;
    `);
    box.innerHTML = `
      <div style="background:#e9e9e9;border-bottom:1px solid #cfcfcf;padding:7px 16px;
                  font:600 12px/1.6 system-ui;color:#555;letter-spacing:.02em">
        TARAYICI ONAY KUTUSU — temsilîdir, ekran kaydına düşmez
      </div>
      <div style="padding:18px 20px;font-size:15px;line-height:1.5"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;padding:0 20px 18px">
        <button style="padding:6px 18px;border:1px solid #b9b9b9;border-radius:6px;background:#fff">İptal</button>
        <button style="padding:6px 18px;border:1px solid #1677ff;border-radius:6px;background:#1677ff;color:#fff">Tamam</button>
      </div>`;
    (box.querySelector('div:nth-child(2)') as HTMLElement).textContent = msg;
  }, message).catch(() => {});
}

export async function clearNativeDialogNotice(page: Page): Promise<void> {
  await page.evaluate(() => document.getElementById('playwright-native-dialog')?.remove())
    .catch(() => {});
}

/** Native confirm()/alert() kutularını otomatik onaylar ki akış takılmasın. */
export function acceptNativeDialogs(page: Page): void {
  page.on('dialog', (dialog) => { void dialog.accept(); });
}

// ─── Anlatım ─────────────────────────────────────────────────────────────────

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ms}`;
}

/**
 * Tek bir satırı anlatır: konsola basar, altyazı olarak gösterir, sesini hazırlar
 * (ya da önbellekten alır) ve zaman çizelgesine yazar. Çağıranın ne kadar
 * bekleyeceğini ms olarak döndürür — `capture` modunda daima 0.
 *
 * **Ses işi altyazıdan önce biter.** Sentez ve `ffprobe` değişken süre yer; damgayı
 * onlardan önce alsaydık ses, ekrandaki altyazıdan erken başlardı.
 */
export async function narrate(ctx: NarrationContext, text: string, page?: Page): Promise<number> {
  console.log(`[${formatTimestamp((Date.now() - ctx.scriptStart) / 1000)}] 🎙️  ${text}`);

  if (text.length > MAX_NARRATION_CHARS) {
    console.log(`  ⚠️  ${text.length} karakter (> ${MAX_NARRATION_CHARS}) — bu anlatımı bölmeyi düşün.`);
  }

  const activePage = page || ctx.page;
  const mode = narrationMode();
  const hash = textHash(text);

  let durationMs: number;
  let file = '';
  let estimated = false;

  if (mode === 'realtime') {
    const audio = await ensureNarrationAudio(text, ctx.ttsDir, ctx.locale);
    console.log(audio.cached ? `  ↳ Önbellekten: ${audio.file}` : `  ↳ TTS üretildi: ${audio.file}`);
    durationMs = audio.durationMs;
    file = audio.file;
  } else {
    // `capture`: süre son işlemde ölçülecek. `fast`: hiç ölçülmeyecek.
    durationMs = estimateDurationMs(text);
    estimated = true;
  }

  ctx.subtitleSeq++;
  ctx.currentSubtitle = text;

  // Damga ve altyazı **aynı** `page.evaluate` içinde atomik olarak alınır.
  //
  // Video kare damgaları tarayıcının saatindedir. Node.js `Date.now()` ile aynı
  // saat değildir: ayrı süreçlerdir ve aralarındaki fark birikir. Ek olarak,
  // `page.evaluate` bir IPC gidiş-dönüşüdür; damgayı ayrı bir `evaluate` çağrısıyla
  // alsaydık, aradaki gecikme süresince altyazı değişebilir ve dondurulacak kare,
  // yanlış cümleyi gösterir — tam olarak raporlanan hata buydu.
  //
  // `__pw_clock_origin` = `performance.timeOrigin` (ilk sayfa yüklemesinde,
  // `bootstrapModule` → `addInitScript` tarafından sabitlenir).
  // `Date.now() - __pw_clock_origin` ≈ video PTS.
  let timestampMs: number;
  if (activePage) {
    timestampMs = await activePage.evaluate((txt) => {
      let sub = document.getElementById('playwright-subtitle-box');
      if (!sub) {
        sub = document.createElement('div');
        sub.id = 'playwright-subtitle-box';
        sub.setAttribute('style', `
          position: fixed; bottom: 32px; left: 50%;
          transform: translateX(-50%); z-index: 10000000;
          background: rgba(15, 23, 42, 0.92); color: #ffffff;
          padding: 12px 26px; border-radius: 10px;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 19px; font-weight: 500; line-height: 1.45; text-align: center;
          max-width: 68%;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.2);
          pointer-events: none; transition: opacity 0.2s ease;
        `);
        document.body.appendChild(sub);
      }
      if (!txt) { sub.style.display = 'none'; }
      else { sub.textContent = txt; sub.style.display = 'block'; }
      const now = (window as any).__pw_real_now ? (window as any).__pw_real_now() : Date.now();
      return Math.round(now - ((window as any).__pw_clock_origin ?? performance.timeOrigin));
    }, text).catch(() => Date.now() - ctx.scriptStart);
  } else {
    timestampMs = Date.now() - ctx.scriptStart;
  }

  // Altyazının karede görünmesini bekle: `capture` modunda dondurulacak kare budur.
  await beat(PAINT_SETTLE_MS);

  ctx.timeline.push({
    index: ctx.narrateIndex++,
    hash,
    text,
    file,
    duration_ms: durationMs,
    timestamp_ms: timestampMs,
    hold_ms: timestampMs,
    ...(estimated ? { estimated: true } : {}),
  });

  if (mode !== 'capture' && activePage) {
    const fast = getFastModeMs();
    scheduleSubtitleClear(ctx, activePage, fast !== null ? Math.min(durationMs, fast) : durationMs);
  }

  if (mode === 'capture') return 0;
  const fast = getFastModeMs();
  return fast !== null ? Math.min(durationMs, fast) : durationMs;
}

/**
 * "Ekran buradan itibaren duruyor" işareti.
 *
 * `capture` modunda son işlem, cümlenin kalan süresini **tam bu noktaya** donmuş kare
 * ekleyerek üretir. İşareti eylemden *sonra* koymak, izleyicinin tıklamayı cümlenin
 * başında görmesini sağlayan şeydir; başına koysaydık video eski hâline dönerdi:
 * önce cümle biter, sonra bir şey olur.
 */
export async function hold(ctx: NarrationContext): Promise<void> {
  if (!isCaptureMode()) return;
  const last = ctx.timeline[ctx.timeline.length - 1];
  if (!last) return;
  // Az önceki DOM değişikliği (çerçevenin kalkması, menünün kapanması) boyansın.
  await sleep(PAINT_SETTLE_MS);
  const page = ctx.page;
  if (page) {
    last.hold_ms = await page.evaluate(() => {
      const now = (window as any).__pw_real_now ? (window as any).__pw_real_now() : Date.now();
      return Math.round(now - ((window as any).__pw_clock_origin ?? performance.timeOrigin));
    });
  } else {
    last.hold_ms = Date.now() - ctx.scriptStart;
  }
}

/**
 * Düz anlatım: söyler, ekranın durduğunu işaretler ve cümle bitene kadar bekler.
 * Spec'lerdeki `say()` bunu çağırır.
 */
export async function narrateAndWait(
  ctx: NarrationContext,
  text: string,
  page?: Page,
  extraMs?: number,
): Promise<void> {
  const dur = await narrate(ctx, text, page);
  const started = Date.now();
  await hold(ctx);
  await finishNarration(started, dur, extraMs);
}

/**
 * Öğeyi çerçeveler, anlatır, cümle bitene kadar bekler, sonra çerçeveyi kaldırır.
 *
 * `shotName` verilirse ekran görüntüsü **çerçeve dururken** alınır — çerçeve
 * kaldırıldıktan sonra alınan görüntü, materyalin taşıması gereken vurguyu kaybeder.
 */
export async function spotlightNarrate(
  locator: Locator,
  ctx: NarrationContext,
  text: string,
  label?: string,
  shotName?: string,
): Promise<void> {
  const page = locator.page();
  await spotlight(locator, label);
  const dur = await narrate(ctx, text, page);
  const started = Date.now();
  if (shotName) await shot(ctx, shotName);
  // Dondurma çerçeve **dururken** yapılır: cümle boyunca ekranda kalması gereken kare bu.
  await hold(ctx);
  await finishNarration(started, dur);
  await clearSpotlight(page);
}

/**
 * Anlatırken bir eylem yapar: cümle başlar, birkaç kelime sonra eylem iner, kalan
 * cümle sonucun üstünde okunur.
 *
 * Eskiden bunun karşılığı `say('…')` + ardından sessiz bir `dblclick()` idi. İzleyici
 * önce dinliyor, sonra sessizlikte ekranın değiştiğini görüyordu — anlatım ile hareket
 * hiç örtüşmüyordu.
 */
export async function narrateAndDo(
  ctx: NarrationContext,
  text: string,
  page: Page,
  action: () => Promise<unknown>,
  options: { leadMs?: number; settleMs?: number; extraMs?: number } = {},
): Promise<void> {
  const lead = options.leadMs ?? ACTION_LEAD_MS;
  const settle = options.settleMs ?? ACTION_SETTLE_MS;
  const dur = await narrate(ctx, text, page);
  const started = Date.now();
  await beat(lead);
  await action();
  await beat(settle);
  await hold(ctx);
  await finishNarration(started, dur, options.extraMs);
}

/**
 * Öğeyi çerçeveler, imleci üstüne götürür, anlatmaya başlar ve **cümlenin başında**
 * tıklar — izleyici tıklamanın nereye indiğini görür, sonucu da anlatımın üstünde izler.
 *
 * Eski sıra (anlat → bekle → tıkla) izleyiciye önce dinletip sonra gösteriyordu; sekme
 * adının söylendiği ama sekmenin hâlâ açılmadığı o sessiz saniyeler buradan geliyordu.
 */
export async function hoverNarrateAndClick(
  locator: Locator,
  ctx: NarrationContext,
  text: string,
  options: { leadMs?: number; settleMs?: number; extraMs?: number } = {},
): Promise<void> {
  const page = locator.page();
  const lead = options.leadMs ?? ACTION_LEAD_MS;
  const settle = options.settleMs ?? ACTION_SETTLE_MS;

  await spotlight(locator);
  await locator.hover().catch(() => {});
  const dur = await narrate(ctx, text, page);
  const started = Date.now();
  await beat(lead);
  await locator.click();
  await beat(settle);
  // Çerçeve tıklamadan sonra kalkar: hedef kaybolmuş ya da yer değiştirmiş olabilir,
  // donmuş karede boşluğu çerçevelemiş görünmesin.
  await clearSpotlight(page);
  await hold(ctx);
  await finishNarration(started, dur, options.extraMs);
}

/** Alana karakter karakter yazar, böylece izleyici alanın dolduğunu görür. */
export async function typeSlowly(locator: Locator, value: string, delay = 45): Promise<void> {
  await locator.click();
  await locator.fill('');
  await locator.pressSequentially(value, { delay: isFastMode() ? 0 : delay });
}

/**
 * Anlatırken yazar. Yazma zaten saniyeler sürüyor; sessiz geçmesi hem videoyu uzatır
 * hem de izleyiciyi boş bir ekranla bırakır.
 */
export async function narrateAndType(
  locator: Locator,
  ctx: NarrationContext,
  text: string,
  value: string,
  delay = 45,
): Promise<void> {
  const page = locator.page();
  const dur = await narrate(ctx, text, page);
  const started = Date.now();
  await beat(ACTION_LEAD_MS);
  await typeSlowly(locator, value, delay);
  await hold(ctx);
  await finishNarration(started, dur);
}

// ─── Ekran görüntüleri ───────────────────────────────────────────────────────

/** `shot(ctx, 'sahne-01-giris')` → playwright/screenshots/<modul>/sahne-01-giris.png */
export async function shot(ctx: NarrationContext, name: string): Promise<void> {
  const page = ctx.page;
  if (!page) return;
  fs.mkdirSync(ctx.shotDir, { recursive: true });
  await page.screenshot({ path: path.join(ctx.shotDir, `${name}.png`) });
}

// ─── Meta, altyazı, birleştirme ──────────────────────────────────────────────

export function writeMetaFile(ctx: NarrationContext): void {
  const mode = narrationMode();
  const cfg = ttsConfig(ctx.locale);
  const meta = {
    module: ctx.moduleName,
    locale: ctx.locale,
    voice: mode === 'realtime' ? cfg.voice : null,
    language: cfg.lang,
    mode: mode === 'realtime' ? 'narrated' : mode === 'capture' ? 'capture' : 'fast-preview',
    generated_at: new Date().toISOString(),
    files: ctx.timeline,
  };
  // Önizleme ya da yakalama koşusu, gerçek anlatımın kaydını asla ezmemeli.
  const name = mode === 'realtime' ? 'tts-meta.json'
    : mode === 'capture' ? 'tts-meta.capture.json'
      : 'tts-meta.fast.json';
  const metaPath = path.join(ctx.ttsDir, name);
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf-8');
  console.log(`📋 Meta dosyası yazıldı: ${metaPath}`);
}

/**
 * Zaman çizelgesini videonun yanına SubRip olarak yazar. Ekrana gömülü altyazı
 * kapatılamaz ve çevrilemez; bu dosya çevrilebilir — çok dilli sürüm bundan üretilir.
 */
export function writeSubtitleFile(ctx: NarrationContext): string | undefined {
  if (ctx.timeline.length === 0) return undefined;
  const srtPath = path.join(ctx.videoDir, `${ctx.moduleName}.srt`);
  const entries = ctx.timeline.map((e) => ({
    index: e.index,
    text: e.text,
    hash: e.hash,
    file: e.file,
    startMs: e.timestamp_ms,
    durationMs: e.duration_ms,
    rawAtMs: e.timestamp_ms,
    rawHoldMs: e.hold_ms,
    freezeMs: 0,
  }));
  fs.writeFileSync(srtPath, buildSrt(entries), 'utf-8');
  console.log(`💬 Altyazı yazıldı: ${srtPath}`);
  return srtPath;
}

/**
 * `capture` koşusunun çıktısı: ham kaydın yeri ve her cümlenin ham zaman damgası.
 * `scripts/render-narration.mjs` yalnızca bu dosyaya ve TTS önbelleğine bakar.
 */
export function writeCaptureFile(ctx: NarrationContext, videoPath: string): string {
  const capturePath = path.join(ctx.ttsDir, 'capture.json');
  const payload = {
    module: ctx.moduleName,
    // `render-narration.mjs` sesi buradan seçer.
    locale: ctx.locale,
    generated_at: new Date().toISOString(),
    video: videoPath,
    video_dir: ctx.videoDir,
    tts_dir: ctx.ttsDir,
    raw_duration_ms: fs.existsSync(videoPath) ? videoDurationMs(videoPath) : 0,
    cues: ctx.timeline.map((e) => ({
      index: e.index,
      text: e.text,
      hash: e.hash,
      at_ms: e.timestamp_ms,
      hold_ms: e.hold_ms,
    })),
  };
  fs.writeFileSync(capturePath, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(`🎯 Yakalama dosyası yazıldı: ${capturePath}`);
  return capturePath;
}

export function mergeAudioToVideo(ctx: NarrationContext, videoPath: string): string {
  if (ctx.timeline.length === 0) {
    console.log('⚠️  Zaman çizelgesi boş, birleştirme atlanıyor.');
    return videoPath;
  }

  const fast = getFastModeMs();

  // FAST_MODE kendi dosya adına yazar: seslendirilmiş video pahalı bir çıktıdır ve
  // bir önizleme koşusu onu sessiz bir dosyayla değiştirebilmemeli.
  if (fast !== null) {
    const previewPath = path.join(ctx.videoDir, `${ctx.moduleName}-preview.mp4`);
    console.log(`⚡ FAST_MODE (${fast / 1000}s) — ses üretilmedi, sessiz önizleme hazırlanıyor…`);
    execSync(
      `ffmpeg -y -i "${videoPath}" -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p "${previewPath}"`,
      { stdio: 'pipe', maxBuffer: 50 * 1024 * 1024 },
    );
    console.log(`✅ Sessiz önizleme hazır: ${previewPath}`);
    return previewPath;
  }

  const outputPath = path.join(ctx.videoDir, `${ctx.moduleName}-narrated.mp4`);

  // Gerçek zamanlı çekimde uzatma yok: sesler zaten kendi sürelerince beklendi.
  // Yine de aynı planlayıcıdan geçirilir, böylece iki hat tek matematiği paylaşır.
  const plan = planStretch({
    cues: ctx.timeline.map((e) => ({
      atMs: e.timestamp_ms,
      holdMs: e.hold_ms,
      durationMs: e.duration_ms,
      text: e.text,
      hash: e.hash,
      file: e.file,
    })),
    rawEndMs: videoDurationMs(videoPath),
    gapMs: 0,
    tailMs: 0,
  });

  const filterText = `${buildVideoFilter(plan.freezes)};\n${buildAudioFilter(plan.entries)}`;
  const inputs = ctx.timeline.map((e) => path.join(ctx.ttsDir, e.file));

  console.log('🎬 Video ile ses birleştiriliyor (VP8→H.264)…');
  const ffArgs = ['-y', '-i', videoPath];
  for (const inp of inputs) ffArgs.push('-i', inp);
  ffArgs.push(
    '-filter_complex', filterText,
    '-map', '[v]', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-ar', '44100',
    '-movflags', '+faststart', outputPath,
  );
  execSync(
    ffArgs.map((a) => `"${a}"`).join(' '),
    { stdio: 'pipe', maxBuffer: 50 * 1024 * 1024 },
  );
  console.log(`✅ Sesli video hazır: ${outputPath}`);
  return outputPath;
}

/** page.close() / context.close() sonrasında kaydı bulur. */
export async function findVideoFile(
  ctx: NarrationContext,
  videoObj: { path(): Promise<string> } | null,
): Promise<string | undefined> {
  if (videoObj) {
    try {
      const p = await videoObj.path();
      if (fs.existsSync(p)) return p;
    } catch { /* klasör taramasına düşer */ }
  }
  if (!fs.existsSync(ctx.videoDir)) return undefined;
  const webm = fs
    .readdirSync(ctx.videoDir)
    .filter((f) => f.endsWith('.webm'))
    .map((f) => path.join(ctx.videoDir, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return webm[0];
}

export { mediaDurationMs, videoDurationMs };

// ─── Fare imleci ─────────────────────────────────────────────────────────────

export async function installMouseHelper(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    window.addEventListener('DOMContentLoaded', () => {
      const box = document.createElement('playwright-mouse-pointer');
      const styleElement = document.createElement('style');
      styleElement.innerHTML = `
        playwright-mouse-pointer {
          pointer-events: none;
          position: absolute;
          top: 0;
          z-index: 10000000;
          left: 0;
          width: 22px;
          height: 22px;
          background: rgba(239, 68, 68, 0.85);
          border: 2.5px solid white;
          border-radius: 50%;
          margin-top: -11px;
          margin-left: -11px;
          transition: background 0.15s, transform 0.15s;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
        }
        playwright-mouse-pointer.playwright-mouse-down {
          background: rgba(220, 38, 38, 1);
          transform: scale(1.6);
          box-shadow: 0 0 14px rgba(239, 68, 68, 0.9);
        }
      `;
      document.head.appendChild(styleElement);
      document.body.appendChild(box);

      window.addEventListener('mousemove', (event) => {
        box.style.left = event.pageX + 'px';
        box.style.top = event.pageY + 'px';
      }, true);
      window.addEventListener('mousedown', () => {
        box.classList.add('playwright-mouse-down');
      }, true);
      window.addEventListener('mouseup', () => {
        box.classList.remove('playwright-mouse-down');
      }, true);
    });
  });
}
