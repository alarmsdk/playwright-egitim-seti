/**
 * Anlatım sesi ve son işlem (post-production) çekirdeği.
 *
 * Bu dosya **iki tüketiciye** hizmet eder ve bu yüzden düz JavaScript'tir:
 *
 *   1. `playwright/tts-helpers.ts`  — gerçek zamanlı çekim (`narrationMode() === 'realtime'`)
 *   2. `scripts/render-narration.mjs` — yakalama sonrası son işlem (`capture` → `render`)
 *
 * İkisi de aynı TTS önbelleğini, aynı süre ölçümünü ve aynı zaman çizelgesi matematiğini
 * kullanmalı; yoksa iki hat aynı metinden farklı videolar üretir.
 *
 * Tip bildirimleri yanındaki `narration-audio.d.mts` dosyasındadır.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { execFileSync } from 'child_process';

// ─── TTS yapılandırması ──────────────────────────────────────────────────────

const TTS_API_URL = 'https://texttospeech.googleapis.com/v1/text:synthesize';

/**
 * Render kültürü başına ses. Aynı Chirp 3 HD sesi (Kore) her dilde var; seri dil
 * değişse de aynı anlatıcıyla konuşur. `TTS_VOICE` / `TTS_LANG` her zaman önceliklidir.
 */
export const TTS_VOICES = {
  tr: { voice: 'tr-TR-Chirp3-HD-Kore', lang: 'tr-TR' },
  en: { voice: 'en-US-Chirp3-HD-Kore', lang: 'en-US' },
};

/**
 * `locale` verilmezse `VIDEO_LOCALE`, o da yoksa `tr`. Yakalama sonrası üretimde
 * kültür `capture.json` içinden gelir; ortam değişkenine güvenilmez, çünkü
 * `--all` tek koşuda farklı dillerdeki modülleri birlikte üretebilir.
 */
export function ttsConfig(locale) {
  const culture = locale || process.env['VIDEO_LOCALE'] || 'tr';
  const preset = TTS_VOICES[culture];
  if (!preset && !process.env['TTS_VOICE']) {
    throw new Error(`"${culture}" için ses tanımlı değil. TTS_VOICE ve TTS_LANG verin ya da TTS_VOICES'a ekleyin.`);
  }
  return {
    voice: process.env['TTS_VOICE'] || preset.voice,
    lang: process.env['TTS_LANG'] || preset.lang,
    project: process.env['GCP_TTS_PROJECT'] || 'your-gcp-project',
  };
}

/**
 * Bundan uzun tek bir anlatım, sabit bir ekranın üstünde konuşma duvarı demektir.
 * Ölümcül değil — uyarı basar ki yazan bölsün (EGITIM-AKISI §8).
 */
export const MAX_NARRATION_CHARS = 220;

/** Türkçe HD anlatım saniyede ~14 karakter; yalnızca ses üretilmeyen modlarda tahmin için. */
export const ESTIMATE_CHARS_PER_SECOND = 14;

export function estimateDurationMs(text) {
  return Math.max(800, Math.round((text.length / ESTIMATE_CHARS_PER_SECOND) * 1000));
}

// ─── Erişim jetonu ───────────────────────────────────────────────────────────

/**
 * gcloud jetonları ~60 dakika yaşar. Uzun bir koşu bundan uzun sürer; jeton 45
 * dakikalık bir saatle ve kimlik hatasından sonra talep üzerine yenilenir.
 */
const TOKEN_TTL_MS = 45 * 60 * 1000;
let cachedAccessToken = '';
let cachedAccessTokenAt = 0;

export function getAccessToken(forceRefresh = false) {
  const stale = Date.now() - cachedAccessTokenAt > TOKEN_TTL_MS;
  if (!cachedAccessToken || stale || forceRefresh) {
    cachedAccessToken = execFileSync('gcloud', ['auth', 'print-access-token'], {
      encoding: 'utf-8',
    }).trim();
    cachedAccessTokenAt = Date.now();
  }
  return cachedAccessToken;
}

// ─── Süre ölçümü ─────────────────────────────────────────────────────────────

/** ffprobe ile konteyner süresi (ms). Ölçülemezse 0 döner. */
export function mediaDurationMs(filePath) {
  const raw = execFileSync(
    'ffprobe',
    ['-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', filePath],
    { encoding: 'utf-8' },
  ).trim();
  const seconds = parseFloat(raw);
  return Number.isFinite(seconds) ? Math.round(seconds * 1000) : 0;
}

/**
 * Kayıt konteynerinin süresi. Playwright'ın `.webm` kaydı **değişken kare hızlıdır**:
 * ekran durduğunda kare üretilmez, bu yüzden `format=duration` bazı sürümlerde son
 * karenin damgasını verir. Paket sayımı daha güvenilirdir, o yüzden ikisinin büyüğü alınır.
 */
export function videoDurationMs(filePath) {
  const container = mediaDurationMs(filePath);
  let packet = 0;
  try {
    const raw = execFileSync(
      'ffprobe',
      [
        '-v', 'quiet', '-select_streams', 'v:0',
        '-show_entries', 'packet=pts_time',
        '-of', 'csv=p=0', filePath,
      ],
      { encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 },
    ).trim().split('\n');
    const last = parseFloat(raw[raw.length - 1]);
    if (Number.isFinite(last)) packet = Math.round(last * 1000);
  } catch { /* paket taraması başarısızsa konteyner süresi yeterli */ }
  return Math.max(container, packet);
}

// ─── TTS ─────────────────────────────────────────────────────────────────────

export function textHash(text) {
  return crypto.createHash('sha256').update(text, 'utf-8').digest('hex');
}

async function postSynthesize(text, token, cfg) {
  return fetch(TTS_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'x-goog-user-project': cfg.project,
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: cfg.lang, name: cfg.voice },
      // Hız asla 1.0'ın üstüne çıkarılmaz — EGITIM-AKISI §3, kural 2.
      audioConfig: { audioEncoding: 'MP3', speakingRate: 1.0 },
    }),
  });
}

/** Tek bir anlatımı sentezler. 401/403'te taze jetonla bir kez yeniden dener. */
export async function synthesizeTts(text, outputPath, locale) {
  const cfg = ttsConfig(locale);
  let response = await postSynthesize(text, getAccessToken(), cfg);

  if (response.status === 401 || response.status === 403) {
    console.log('  ↳ TTS kimliği yenileniyor (gcloud auth print-access-token)…');
    response = await postSynthesize(text, getAccessToken(true), cfg);
  }

  const json = await response.json();
  if (!response.ok || !json.audioContent) {
    throw new Error(`TTS API hatası (${response.status}): ${JSON.stringify(json.error ?? json)}`);
  }
  fs.writeFileSync(outputPath, Buffer.from(json.audioContent, 'base64'));
}

/**
 * Metnin MP3'ünü hazırlar ve süresini döndürür.
 *
 * Önbellek anahtarı **yalnızca metindir** (SHA-256). Ses değiştirdiyseniz klasörü
 * silmeniz gerekir; `playwright/README.md` → "Önbellek". Diller birbirine karışmaz:
 * her kültürün kendi klasörü var (`modul-01` / `modul-01-en`).
 */
export async function ensureNarrationAudio(text, ttsDir, locale) {
  fs.mkdirSync(ttsDir, { recursive: true });
  const hash = textHash(text);
  const file = `${hash}.mp3`;
  const filePath = path.join(ttsDir, file);
  const cached = fs.existsSync(filePath);
  if (!cached) await synthesizeTts(text, filePath, locale);
  return { hash, file, path: filePath, durationMs: mediaDurationMs(filePath), cached };
}

// ─── Zaman çizelgesi matematiği ──────────────────────────────────────────────

/**
 * Hızlı çekilmiş kaydı, anlatımın gerçek süresine **donmuş kare ekleyerek** uzatır.
 *
 * Dayanak gözlem: bir cümle okunurken ekran zaten duruyor. O hâlde çekimde beklemeye
 * gerek yok — sahne oynanır, sonra sesin ihtiyacı kadar kare çoğaltılır. Video aynı
 * görünür, çekim beş kat kısa sürer.
 *
 * Girdi (`cues`), yakalama koşusundan gelen ham zaman damgalarıdır:
 *   `atMs`   — cümlenin başlaması gereken an (altyazı bu karede ekrandadır)
 *   `holdMs` — eylemin bittiği, ekranın durduğu an. Dondurma **buraya** eklenir;
 *              böylece izleyici tıklamayı cümlenin başında görür, sonuna değil.
 *   `durationMs` — sentezlenmiş MP3'ün süresi
 *
 * Dondurma miktarı yalnızca **ham aralığa** bağlıdır, birikmiş kaymaya değil:
 *
 *     f(i) = max(0, süre(i) + boşluk − (ham(i+1) − ham(i)))
 *
 * çünkü hem `atMs(i)` hem `atMs(i+1)` kendinden önceki dondurmaların hepsiyle aynı
 * miktarda kayar. Bu yüzden tek geçişte, sırayla hesaplanabilir.
 */
export function planStretch({ cues, rawEndMs, gapMs = 250, tailMs = 1200 }) {
  const n = cues.length;
  const freezes = [];
  const entries = [];
  let shiftMs = 0;

  for (let i = 0; i < n; i++) {
    const cue = cues[i];
    const isLast = i === n - 1;
    const nextAt = isLast ? rawEndMs : cues[i + 1].atMs;
    const trailing = isLast ? tailMs : gapMs;

    // Dondurma noktası: altyazının ekrana çizildiği kare donmalıdır, sonraki cümlenin
    // altyazısını gösteren kare değil. `atMs` altyazının DOM'a yazıldığı andır;
    // `holdMs` ise eylemden (tıklama, hover) sonraki beklemenin bittiği andır.
    // `capture` modunda cümleler arası süre çok kısa olduğundan `holdMs` noktasında
    // ekranda artık *sonraki* cümlenin altyazısı olabilir — ve o kare dondurulursa
    // ses ile görüntü bir cümle kayar, tam olarak raporlanan hata buydu.
    const holdAt = cue.atMs;
    const rawGap = nextAt - cue.atMs;
    const addMs = Math.max(0, Math.round(cue.durationMs + trailing - rawGap));

    entries.push({
      index: i,
      text: cue.text,
      hash: cue.hash,
      file: cue.file,
      startMs: cue.atMs + shiftMs,
      durationMs: cue.durationMs,
      rawAtMs: cue.atMs,
      rawHoldMs: holdAt,
      freezeMs: addMs,
    });

    if (addMs > 0) freezes.push({ atMs: holdAt, addMs });
    shiftMs += addMs;
  }

  return { freezes, entries, totalMs: rawEndMs + shiftMs, insertedMs: shiftMs };
}

// ─── ffmpeg filtre grafiği ───────────────────────────────────────────────────

const sec = (ms) => (ms / 1000).toFixed(3);

/**
 * `setpts` ile kareleri ileri iter, `fps` ile açılan boşluğu **son kareyi çoğaltarak**
 * doldurur. Tek geçiş, akış hâlinde, kare sayısından bağımsız bellek: `split`+`concat`
 * ile kurulan aynı grafik 60 dallı olur ve 1080p'de belleği yer.
 *
 * `trim` verilirse zincirin başına konur ve zaman sıfırlanır: dondurma eşikleri
 * **kırpılmış** kayda göre hesaplandığı için sıra bu olmalı.
 */
export function buildVideoFilter(freezes, fps = 30, trim = null) {
  const chain = [];

  if (trim && (trim.startMs > 0 || trim.endMs != null)) {
    const args = [];
    if (trim.startMs > 0) args.push(`start=${sec(trim.startMs)}`);
    if (trim.endMs != null) args.push(`end=${sec(trim.endMs)}`);
    chain.push(`trim=${args.join(':')}`, 'setpts=PTS-STARTPTS');
  }

  if (freezes.length > 0) {
    const terms = freezes
      .map((f) => `+if(gte(T\\,${sec(f.atMs)})\\,${sec(f.addMs)}\\,0)`)
      .join('');
    chain.push(`setpts='(T${terms})/TB'`);
  }

  chain.push(`fps=${fps}`);
  return `[0:v]${chain.join(',')}[v]`;
}

/**
 * Kaydın anlatımsız baş ve sonunu atar.
 *
 * Neden gerekli: kayıt sayfayla birlikte başlıyor, ama ilk cümleye kadar Vite'ın ilk
 * derlemesi, sessiz oturum açma ve ilk veri yüklemesi geçiyor — ölçülen bir koşuda
 * **kırk beş saniye**. Bu, videonun konusu değil; kesilmezse izleyici üç dakikalık bir
 * materyalin ilk dörtte birini boş ekrana bakarak geçirir.
 *
 * Cümlelerin damgaları kırpma kadar geri çekilir; `planStretch` bundan sonra çağrılır.
 */
export function planTrim({ cues, rawEndMs, preRollMs = 800, tailMs = 1200 }) {
  if (cues.length === 0) return { startMs: 0, endMs: rawEndMs, cues, rawEndMs };

  const startMs = Math.max(0, cues[0].atMs - preRollMs);
  const shifted = cues.map((c) => ({
    ...c,
    atMs: c.atMs - startMs,
    holdMs: (c.holdMs ?? c.atMs) - startMs,
  }));

  const last = shifted[shifted.length - 1];
  const shiftedEnd = Math.min(
    rawEndMs - startMs,
    last.atMs + last.durationMs + tailMs,
  );

  return {
    startMs,
    // Kaynaktaki mutlak konum: `trim=end` kırpma öncesi zamanı bekler.
    endMs: startMs + shiftedEnd,
    cues: shifted,
    rawEndMs: shiftedEnd,
  };
}

/** Her MP3'ü kendi ofsetine geciktirir ve tek kanala karıştırır. */
export function buildAudioFilter(entries, firstAudioInput = 1) {
  const parts = [];
  const labels = [];
  entries.forEach((e, i) => {
    const input = firstAudioInput + i;
    parts.push(`[${input}:a]adelay=${Math.round(e.startMs)}:all=1[a${i}]`);
    labels.push(`[a${i}]`);
  });
  parts.push(
    `${labels.join('')}amix=inputs=${entries.length}:duration=longest:normalize=0[aout]`,
  );
  return parts.join(';\n');
}

// ─── Altyazı ─────────────────────────────────────────────────────────────────

function srtTime(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = Math.round(ms % 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(milli).padStart(3, '0')}`;
}

/** Bir cümleyi en çok `max` karakterlik satırlara böler ki altyazı okunabilir kalsın. */
export function wrapCaption(text, max = 42) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (line && (line + ' ' + w).length > max) {
      lines.push(line);
      line = w;
    } else {
      line = line ? `${line} ${w}` : w;
    }
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

/** SubRip gövdesi. Zaman damgaları **çıktı** videosunun zamanıdır, ham kaydın değil. */
export function buildSrt(entries) {
  return entries
    .map((e, i) =>
      `${i + 1}\n${srtTime(e.startMs)} --> ${srtTime(e.startMs + e.durationMs)}\n${wrapCaption(e.text)}\n`,
    )
    .join('\n');
}

export function formatClock(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
