/// <reference types="node" />
/**
 * Render kültürü: hangi dilde çekiyoruz.
 *
 * Tek parametre `VIDEO_LOCALE` ortam değişkenidir (varsayılan `tr`). Aynı spec, bu
 * değer değiştirilerek her dilde çekilir (EGITIM-AKISI.md §3):
 *
 *   VIDEO_LOCALE=en npm run video:capture -- playwright/modul-01-ekran-anatomisi.spec.ts
 *   npm run video:render -- modul-01-en
 *
 * Değer üç yere gider:
 *   1. Arayüz ve mock demo kadrosu — `bootstrapModule` → `armikom:locale`
 *   2. Anlatım metni — spec'lerdeki her cümle `tx({ tr, en })` ile yazılır
 *   3. Ses ve çıktı klasörleri — `modul-01` (tr) / `modul-01-en` (en); ses
 *      `capture.json` içindeki `locale` alanından seçilir (`narration-audio.mjs`)
 *
 * Türkçe çıktıların yolu **değişmez**: mevcut TTS önbelleği ve oynatma listesi
 * bağlantıları olduğu gibi kalır.
 */

/** Anlatımı yazılmış diller. Yeni bir dil: buraya ekle, her `tx()` çağrısı derlemede uyarır. */
export const VIDEO_LOCALES = ['tr', 'en'] as const;
export type VideoLocale = (typeof VIDEO_LOCALES)[number];

function readLocale(): VideoLocale {
  const raw = (process.env['VIDEO_LOCALE'] || 'tr').trim().toLowerCase();
  if ((VIDEO_LOCALES as readonly string[]).includes(raw)) return raw as VideoLocale;
  throw new Error(
    `VIDEO_LOCALE="${raw}" desteklenmiyor. Anlatımı yazılmış diller: ${VIDEO_LOCALES.join(', ')}.`,
  );
}

export const VIDEO_LOCALE: VideoLocale = readLocale();

/** Tarayıcı bağlamının `locale` değeri (tarih/sayı biçimi, `Accept-Language`). */
export const BROWSER_LOCALE: Record<VideoLocale, string> = {
  tr: 'tr-TR',
  en: 'en-US',
};

/**
 * Çıktı klasörlerinin adı. Türkçe eski yolunda kalır; diğer diller sonek alır ki
 * aynı modülün iki dili birbirinin sesini ve videosunu ezmesin.
 */
export function localizedModuleName(moduleName: string, locale: VideoLocale = VIDEO_LOCALE): string {
  return locale === 'tr' ? moduleName : `${moduleName}-${locale}`;
}

/**
 * Ekrana ya da sese giden her metin: anlatım, çerçeve etiketi, alana yazılan değer.
 *
 * Tip her dili zorunlu kılar — bir cümlenin İngilizcesi unutulursa spec derlenmez,
 * İngilizce videoya sessizce Türkçe cümle düşmez (EGITIM-AKISI §3.1 kural 1:
 * anlatım metni ayrı bir kaynaktır, arayüz anahtarlarıyla paylaşılmaz).
 */
export function tx(text: Record<VideoLocale, string>): string {
  return text[VIDEO_LOCALE];
}

/**
 * Yalnızca Türkçe anlatılan sahneler (Ekim 2026 eklemeleri).
 *
 * Yeni özellikler önce Türkçe kurguya girer. Bu bayrakla korunan sahneler `tx()`
 * kullanmaz, düz Türkçe cümle taşır; `VIDEO_LOCALE=en` koşusu onları atlar ve İngilizce
 * video Eylül hâliyle kalır. İngilizcesi yazıldığında blok `tx({ tr, en })`'e çevrilir
 * ve bayrak kalkar.
 */
export const TR_ONLY = VIDEO_LOCALE === 'tr';
