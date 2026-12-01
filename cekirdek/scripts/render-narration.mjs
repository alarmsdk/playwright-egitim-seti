#!/usr/bin/env node
/**
 * Yakalanmış bir modülü seslendirilmiş videoya çevirir (son işlem / post-production).
 *
 *   1) NARRATION_MODE=capture npm run video -- playwright/modul-01-*.spec.ts
 *   2) node scripts/render-narration.mjs modul-01
 *
 * Birinci adım sahneyi arayüzün kendi hızında oynar ve her cümlenin ham kayıttaki
 * yerini `playwright/tts/<modul>/capture.json` dosyasına yazar. İkinci adım — burası —
 * sesleri üretir, kaydı **donmuş kareyle** cümlelerin süresine uzatır ve muxlar.
 *
 * Neden ikiye ayrıldı: bir cümle okunurken ekran duruyor. Çekimde beklemenin videoya
 * kattığı tek şey aynı karenin tekrarı; onu ffmpeg saniyeler içinde üretebilir. Böylece
 * on beş dakikalık bir modül üç dakikada çekilir ve **anlatım değiştiğinde tarayıcı hiç
 * açılmaz** — yalnızca bu adım yeniden koşar.
 *
 * Kullanım:
 *   node scripts/render-narration.mjs modul-01 modul-03
 *   node scripts/render-narration.mjs --all
 *   node scripts/render-narration.mjs modul-01 --dry-run     # ses üretmeden zaman planı
 *   node scripts/render-narration.mjs modul-01 --gap 400     # cümle arası sessizlik
 *
 * Ön koşullar: `ffmpeg`/`ffprobe`, ve `--dry-run` dışında `gcloud auth print-access-token`.
 */

import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';
import {
  ensureNarrationAudio, estimateDurationMs, videoDurationMs, planTrim, planStretch,
  buildVideoFilter, buildAudioFilter, buildSrt, formatClock, ttsConfig,
} from './narration-audio.mjs';

// ─── Argümanlar ──────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const options = {
    modules: [],
    all: false,
    dryRun: false,
    gapMs: 250,
    tailMs: 1200,
    fps: 30,
    crf: 23,
    preset: 'fast',
    preRollMs: 800,
    trim: true,
    keepFilter: false,
    root: 'playwright',
    concurrency: 3,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    switch (arg) {
      case '--all': options.all = true; break;
      case '--dry-run': options.dryRun = true; break;
      case '--keep-filter': options.keepFilter = true; break;
      case '--no-trim': options.trim = false; break;
      case '--pre-roll': options.preRollMs = parseInt(next(), 10); break;
      case '--root': options.root = next(); break;
      case '-j':
      case '--jobs':
      case '--concurrency': options.concurrency = parseInt(next(), 10); break;
      case '--gap': options.gapMs = parseInt(next(), 10); break;
      case '--tail': options.tailMs = parseInt(next(), 10); break;
      case '--fps': options.fps = parseInt(next(), 10); break;
      case '--crf': options.crf = parseInt(next(), 10); break;
      case '--preset': options.preset = next(); break;
      case '-h':
      case '--help': options.help = true; break;
      default:
        if (arg.startsWith('-')) throw new Error(`Bilinmeyen seçenek: ${arg}`);
        // "playwright/modul-01-ekran-anatomisi.spec.ts" de kabul edilir.
        options.modules.push(normalizeModuleName(arg));
    }
  }
  // Ortam değişkeni, çekim tarafıyla aynı adı taşısın diye tanınır.
  if (process.env['NARRATION_GAP_MS']) options.gapMs = parseInt(process.env['NARRATION_GAP_MS'], 10);
  if (process.env['CONCURRENCY']) options.concurrency = parseInt(process.env['CONCURRENCY'], 10);
  return options;
}

/** Anlatımı yazılmış Türkçe dışı kültürler: klasör adı `modul-01-en` gibi sonek alır. */
const LOCALE_SUFFIXES = ['en'];

/**
 * `modul-01` · `modul-01-en` olduğu gibi kalır.
 * `playwright/modul-01-ekran-anatomisi.spec.ts` → `modul-01`, `VIDEO_LOCALE=en` ile
 * `modul-01-en` — çekimle aynı değişken aynı klasörü seçsin.
 */
function normalizeModuleName(raw) {
  const isSpec = raw.endsWith('.spec.ts');
  const base = path.basename(raw).replace(/\.spec\.ts$/, '');
  const localized = base.match(new RegExp(`^(modul-\\d+)-(${LOCALE_SUFFIXES.join('|')})$`));
  if (localized) return base;
  const match = base.match(/^(modul-\d+)/);
  if (!match) return base;
  const locale = (process.env['VIDEO_LOCALE'] || 'tr').toLowerCase();
  return isSpec && LOCALE_SUFFIXES.includes(locale) ? `${match[1]}-${locale}` : match[1];
}

function discoverModules(root) {
  const ttsRoot = path.join(root, 'tts');
  if (!fs.existsSync(ttsRoot)) return [];
  return fs
    .readdirSync(ttsRoot)
    .filter((name) => fs.existsSync(path.join(ttsRoot, name, 'capture.json')))
    .sort();
}

// ─── Kayıt dosyası ───────────────────────────────────────────────────────────

/**
 * `capture.json` kaydın yolunu yazar, ama dosya adı Playwright'ın ürettiği rastgele
 * bir karma. Taşınmış ya da yeniden çekilmiş olabilir; klasördeki en yeni `.webm`
 * ikinci adres olarak denenir.
 */
function resolveVideo(capture) {
  if (capture.video && fs.existsSync(capture.video)) return capture.video;
  const dir = capture.video_dir;
  if (!dir || !fs.existsSync(dir)) return undefined;
  const webm = fs.readdirSync(dir)
    .filter((f) => f.endsWith('.webm'))
    .map((f) => path.join(dir, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return webm[0];
}

// ─── Bir modül ───────────────────────────────────────────────────────────────

async function renderModule(moduleName, options) {
  const ttsDir = path.join(options.root, 'tts', moduleName);
  const capturePath = path.join(ttsDir, 'capture.json');

  if (!fs.existsSync(capturePath)) {
    // `modul-01-en` → VIDEO_LOCALE=en … modul-01-*.spec.ts
    const [, base, suffix] = moduleName.match(/^(.*?)(?:-(en))?$/) ?? [, moduleName];
    throw new Error(
      `${capturePath} yok. Önce yakalama koşusunu yapın:\n` +
      `  ${suffix ? `VIDEO_LOCALE=${suffix} ` : ''}NARRATION_MODE=capture npm run video -- ${options.root}/${base}-*.spec.ts`,
    );
  }

  const capture = JSON.parse(fs.readFileSync(capturePath, 'utf-8'));
  // Eski yakalamalarda alan yok: onlar Türkçe çekildi.
  const locale = capture.locale || 'tr';
  const videoPath = resolveVideo(capture);
  if (!videoPath) {
    throw new Error(`${moduleName}: ham kayıt (.webm) bulunamadı — yakalama koşusunu tekrarlayın.`);
  }
  if (capture.cues.length === 0) {
    throw new Error(`${moduleName}: capture.json içinde hiç anlatım yok.`);
  }

  const rawEndMs = videoDurationMs(videoPath);
  console.log(`\n🎬 ${moduleName}`);
  if (!options.dryRun) console.log(`   ses       : ${ttsConfig(locale).voice}`);
  console.log(`   ham kayıt : ${videoPath} (${formatClock(rawEndMs)})`);
  console.log(`   anlatım   : ${capture.cues.length} cümle`);

  // ── Sesler ────────────────────────────────────────────────────────────────
  const cues = [];
  let synthesized = 0;
  for (const cue of capture.cues) {
    if (options.dryRun) {
      cues.push({ ...cue, atMs: cue.at_ms, holdMs: cue.hold_ms, durationMs: estimateDurationMs(cue.text) });
      continue;
    }
    const audio = await ensureNarrationAudio(cue.text, ttsDir, locale);
    if (!audio.cached) synthesized++;
    cues.push({
      ...cue,
      atMs: cue.at_ms,
      holdMs: cue.hold_ms,
      durationMs: audio.durationMs,
      hash: audio.hash,
      file: audio.file,
    });
  }
  if (!options.dryRun) {
    console.log(`   ses       : ${synthesized} yeni, ${cues.length - synthesized} önbellekten`);
  }

  // ── Kırpma ────────────────────────────────────────────────────────────────
  // Kayıt sayfayla başlar; ilk cümleye kadar Vite'ın ilk derlemesi ve sessiz oturum
  // açma geçer. Ölçülen bir koşuda kırk beş saniye — videonun konusu değil.
  const trim = options.trim
    ? planTrim({ cues, rawEndMs, preRollMs: options.preRollMs, tailMs: options.tailMs })
    : { startMs: 0, endMs: null, cues, rawEndMs };

  if (trim.startMs > 0 || (trim.endMs !== null && trim.endMs < rawEndMs)) {
    const cut = trim.startMs + (trim.endMs !== null ? rawEndMs - trim.endMs : 0);
    console.log(
      `   kırpma    : baştan ${formatClock(trim.startMs)}, ` +
      `sondan ${formatClock(trim.endMs !== null ? Math.max(0, rawEndMs - trim.endMs) : 0)} ` +
      `(toplam −${formatClock(cut)})`,
    );
  }

  // ── Zaman planı ───────────────────────────────────────────────────────────
  const plan = planStretch({
    cues: trim.cues,
    rawEndMs: trim.rawEndMs,
    gapMs: options.gapMs,
    tailMs: options.tailMs,
  });

  console.log(
    `   uzatma    : +${formatClock(plan.insertedMs)} donmuş kare ` +
    `(${plan.freezes.length} nokta) → ${formatClock(plan.totalMs)}`,
  );

  const overlaps = plan.entries.filter((e, i) => {
    const next = plan.entries[i + 1];
    return next && next.startMs < e.startMs + e.durationMs;
  });
  if (overlaps.length) {
    // planStretch buna izin vermez; çıkarsa hesap ile kayıt arasında bir uyuşmazlık var.
    console.log(`   ⚠️  ${overlaps.length} cümle üst üste biniyor — capture.json'u kontrol edin.`);
  }

  if (options.dryRun) {
    console.log('   (--dry-run: ses üretilmedi, video yazılmadı)\n');
    for (const e of plan.entries) {
      console.log(
        `   ${String(e.index).padStart(3)} ${formatClock(e.startMs)} ` +
        `+${(e.durationMs / 1000).toFixed(1)}s ` +
        `${e.freezeMs ? `[don ${(e.freezeMs / 1000).toFixed(1)}s]` : '[akış]'} ` +
        `${e.text.slice(0, 60)}`,
      );
    }
    return { moduleName, plan, output: undefined };
  }

  // ── Altyazı ve meta ───────────────────────────────────────────────────────
  const videoDir = capture.video_dir || path.dirname(videoPath);
  fs.mkdirSync(videoDir, { recursive: true });

  const srtPath = path.join(videoDir, `${moduleName}.srt`);
  fs.writeFileSync(srtPath, buildSrt(plan.entries), 'utf-8');
  console.log(`   altyazı   : ${srtPath}`);

  const cfg = ttsConfig(locale);
  const metaPath = path.join(ttsDir, 'tts-meta.json');
  fs.writeFileSync(metaPath, JSON.stringify({
    module: moduleName,
    voice: cfg.voice,
    language: cfg.lang,
    mode: 'narrated',
    source: 'capture+render',
    gap_ms: options.gapMs,
    tail_ms: options.tailMs,
    raw_duration_ms: rawEndMs,
    output_duration_ms: plan.totalMs,
    generated_at: new Date().toISOString(),
    files: plan.entries.map((e) => ({
      index: e.index,
      hash: e.hash,
      text: e.text,
      file: e.file,
      duration_ms: e.durationMs,
      timestamp_ms: e.startMs,
      raw_timestamp_ms: e.rawAtMs,
      freeze_ms: e.freezeMs,
    })),
  }, null, 2), 'utf-8');

  // ── ffmpeg ────────────────────────────────────────────────────────────────
  const outputPath = path.join(videoDir, `${moduleName}-narrated.mp4`);
  const filterPath = path.join(ttsDir, '_filter.txt');
  fs.writeFileSync(
    filterPath,
    `${buildVideoFilter(plan.freezes, options.fps, trim)};\n${buildAudioFilter(plan.entries)}`,
    'utf-8',
  );

  const args = ['-y', '-i', videoPath];
  for (const entry of plan.entries) args.push('-i', path.join(ttsDir, entry.file));
  const filterText = fs.readFileSync(filterPath, 'utf-8');
  args.push(
    '-filter_complex', filterText,
    '-map', '[v]', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', options.preset, '-crf', String(options.crf),
    '-pix_fmt', 'yuv420p', '-r', String(options.fps),
    '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-ar', '44100',
    '-movflags', '+faststart',
    outputPath,
  );

  console.log('   ffmpeg    : uzatma + mux (VP8→H.264)…');
  const started = Date.now();
  execFileSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  if (!options.keepFilter) fs.unlinkSync(filterPath);

  console.log(`✅ ${outputPath} — ${formatClock(plan.totalMs)}, ${((Date.now() - started) / 1000).toFixed(0)} sn'de üretildi`);
  return { moduleName, plan, output: outputPath };
}

// ─── Giriş ───────────────────────────────────────────────────────────────────

const HELP = `
Yakalanmış modülleri seslendirilmiş videoya çevirir.

  node scripts/render-narration.mjs <modul…> [seçenekler]
  node scripts/render-narration.mjs --all

Seçenekler
  --all              capture.json taşıyan bütün modüller
  --dry-run          ses üretmeden zaman planını yazdırır
  --gap <ms>         cümleler arası sessizlik (varsayılan 250)
  --tail <ms>        son cümleden sonraki kuyruk (varsayılan 1200)
  --fps <n>          çıktı kare hızı (varsayılan 30)
  --crf <n>          H.264 kalitesi, küçük = iyi (varsayılan 23)
  --preset <ad>      x264 hız ayarı (varsayılan fast)
  --pre-roll <ms>    ilk cümleden önce bırakılan pay (varsayılan 800)
  --no-trim          anlatımsız baş/son kırpılmasın
  --root <dizin>     çıktı kökü: playwright (varsayılan) ya da pazarlama
  -j, --concurrency  kaç modül aynı anda üretilsin (varsayılan 3; küçük makinede 1)
  --keep-filter      ffmpeg filtre grafiğini siler yerine bırakır (hata ayıklama)
`;

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) { console.log(HELP); return; }

  const modules = options.all ? discoverModules(options.root) : options.modules;
  if (modules.length === 0) {
    console.log(HELP);
    const found = discoverModules(options.root);
    if (found.length) console.log(`Yakalanmış modüller: ${found.join(', ')}`);
    else console.log('Yakalanmış modül yok. Önce: NARRATION_MODE=capture npm run video');
    process.exitCode = 1;
    return;
  }

  // Modüller birbirinden bağımsız: her biri kendi `tts/<modul>/` klasörüne yazıyor
  // (filtre grafiği dahil), yani paralel koşmaları çakışmıyor. ffmpeg zaten çok
  // iş parçacıklı; küçük makinede `-j 1` ile tek sıraya alın.
  const failures = [];
  const queue = [...modules];
  const workerCount = Math.max(1, Math.min(options.concurrency || 1, queue.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (queue.length > 0) {
      const moduleName = queue.shift();
      if (!moduleName) break;
      try {
        await renderModule(moduleName, options);
      } catch (error) {
        failures.push(moduleName);
        console.error(`❌ ${moduleName}: ${error.message}`);
        if (error.stderr) console.error(String(error.stderr).split('\n').slice(-15).join('\n'));
      }
    }
  });
  await Promise.all(workers);
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
