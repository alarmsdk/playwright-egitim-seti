/// <reference types="node" />
/**
 * Modül başına ortak iskele: kayıt bağlamı, dil/tema tohumlama, oturum açma ve
 * kapanıştaki meta/altyazı/birleştirme geçişi.
 *
 * Her modül spec'i: `bootstrapModule` → sahneler → `finishModule`.
 *
 * **Voice'tan farkı: burada `setup-mocks` yok.** Konsolun kendi mock modu var
 * (`npm run dev -- --mode mock` → `VITE_API_URL=mock` → `createMockArmikomClient`),
 * ve bu istemci süreç içidir; HTTP'ye hiç çıkmaz. Yani yakalanacak bir istek de yok.
 * Avantajı: mock veri uygulamayla birlikte yaşar, ayrıca bakım istemez.
 * Bedeli: bir senaryoyu (kesilmiş liste, başkasının kilidi, 401) Playwright
 * tarafından zorlayamayız — mock'un kendisinde karşılığı olmalı.
 * Bkz. EGITIM-AKISI.md §2.2.
 */

import { Browser, BrowserContext, Page } from '@playwright/test';
import {
  NarrationContext, prepareModuleDirs, installMouseHelper, acceptNativeDialogs,
  findVideoFile, writeMetaFile, writeSubtitleFile, writeCaptureFile, mergeAudioToVideo,
  keepSubtitleAcrossNavigations, narrationMode,
  DEMO_USERNAME, DEMO_PASSWORD, BASE_URL,
  LOCALE_KEY, THEME_KEY, TOKEN_KEY, REMEMBERED_USERNAME_KEY,
  SEARCH_RECENT_KEY, SIDE_DRAFT_KEY,
} from './tts-helpers';
import { BROWSER_LOCALE } from './video-locale';

/** EGITIM-AKISI §2.3: masaüstü çekimi 1920×1080, sabit. */
export const RECORD_SIZE = { width: 1920, height: 1080 };

/**
 * Gerçek istemciye zorlamak için kullanılan sahte adres. `__APP_CONFIG__.apiUrl`
 * mock dışı bir değer olduğunda `useArmikomClient` gerçek SDK istemcisini kurar ve
 * istekler HTTP'ye çıkar — o noktadan sonra `page.route` ile yanıt uydurabiliriz.
 * Yalnızca hata senaryoları için; normal sahneler mock modunda çekilir.
 */
export const FORCED_REAL_API_URL = 'https://api.armikom.test';

/** `forceRealApi()` bu anahtarı yazar; init script'i onu okur. */
const FORCE_REAL_API_KEY = 'video.forceRealApi';

/** Mock'un senaryolu demo çağrısı bu anahtarla açılır (`mockFixtures.ts`). */
const DEMO_SCENARIO_KEY = 'armikom.demo-scenario';

export interface BootstrapOptions {
  /**
   * 'silent' — jetonlar doğrudan localStorage'a yazılır, video /alarm-events'te açılır.
   * 'form'   — giriş formu kamerada doldurulur (Modül 1 bunu öğretiyor).
   * false    — oturum açılmaz; sahne /login'de başlar.
   */
  login?: 'silent' | 'form' | false;
  /**
   * Arayüz kültürü. Verilmezse anlatımın dili (`ctx.locale` ← `VIDEO_LOCALE`):
   * ekran ile ses aynı dilde olsun. Bkz. `video-locale.ts`.
   */
  locale?: string;
  /** EGITIM-AKISI §7: materyal açık temada çekilir. */
  theme?: 'light' | 'dark';
  /**
   * Mock'un senaryolu demo çağrısını açar (`armikom.demo-scenario`): akış açıldıktan
   * ~6 sn sonra telefon çalar, ardından görüşme panele satır satır düşer. Yalnızca
   * Modül 4 açar — başka bir modülde sahnenin ortasında telefon çalmasın.
   * Bkz. EGITIM-AKISI.md §2.3.
   */
  demoScenario?: boolean;
  /**
   * Sahte saat kurar (`page.clock`). Yalnızca zamana bağlı bir sahne varsa aç —
   * Modül 1'in boşta kilidi on beş dakika bekleyemez. Kurulur kurulmaz `resume()`
   * çağrılır, yani zaman normal akar; ileri sarma sahnenin kendi işidir.
   */
  fakeClock?: boolean;
}

export interface ModuleRuntime {
  context: BrowserContext;
  page: Page;
}

/** Giriş formunu kamerada doldurur. */
export async function loginViaForm(page: Page): Promise<void> {
  await page.goto(`${BASE_URL}/login`);
  await page.getByTestId('login-submit').waitFor({ state: 'visible' });
  await page.getByTestId('login-username').fill(DEMO_USERNAME);
  await page.getByTestId('login-password').fill(DEMO_PASSWORD);
  await page.getByTestId('login-submit').click();
  await page.waitForURL('**/alarm-events', { timeout: 15_000 });
  await page.getByTestId('primary-nav').waitFor({ state: 'visible' });
}

/**
 * Oturumu filme almadan açar. Modül 2 ve sonrası giriş yapmayı anlatmıyor; her
 * videonun başına üç saniyelik form doldurma koymak, izleyiciye zaten öğretilmiş
 * bir şeyi tekrar izletmektir.
 */
export async function loginSilently(page: Page): Promise<void> {
  await page.goto(`${BASE_URL}/login`);
  await page.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify({
      accessToken: 'mock-jwt-token',
      refreshToken: 'mock-refresh-token',
    }));
    (window as any).__resetMockAlarms?.();
  }, TOKEN_KEY);
  await page.goto(`${BASE_URL}/alarm-events`);
  await page.evaluate(() => {
    (window as any).__resetMockAlarms?.();
  });
  await page.getByTestId('primary-nav').waitFor({ state: 'visible' });
}

export async function bootstrapModule(
  browser: Browser,
  ctx: NarrationContext,
  options: BootstrapOptions = {},
): Promise<ModuleRuntime> {
  // Önceki koşulardan kalan .webm dosyalarını siler, böylece `findVideoFile`
  // yanlışlıkla eskisini seçemez.
  prepareModuleDirs(ctx);

  const context = await browser.newContext({
    recordVideo: { dir: ctx.videoDir, size: RECORD_SIZE },
    viewport: RECORD_SIZE,
    locale: BROWSER_LOCALE[ctx.locale],
    timezoneId: 'Europe/Istanbul',
  });

  // Kültür, tema ve temiz durum ilk boyamadan ÖNCE yazılır. Dil seçicisine kamerada
  // tıklamak, her render'ın ilk karesine açık bir menü koyardı (EGITIM-AKISI §3).
  //
  // Tohumlama **koşu başına bir kez** yapılır ve nöbetçi kayıt sessionStorage'da tutulur.
  // Sebebi: dil değiştirmek `window.location.reload()` çağırıyor (`stores/i18n.ts`
  // → `loadBundle`), tema da localStorage'a yazıyor. Her yüklemede yeniden tohumlasaydık
  // Modül 1'in dil ve tema sahneleri, kullanıcının az önce yaptığı seçimi geri alırdı.
  // sessionStorage bağlamla birlikte doğar ve ölür, yani sonraki koşu yine temiz başlar.
  await context.addInitScript(
    ({ localeKey, themeKey, locale, theme, searchKey, draftKey, forceKey, forcedUrl, scenarioKey, scenario }) => {
      try {
        if (!sessionStorage.getItem('video.seeded')) {
          localStorage.setItem(localeKey, locale);
          localStorage.setItem(themeKey, theme);
          localStorage.removeItem(searchKey);
          localStorage.removeItem(draftKey);
          if (scenario) localStorage.setItem(scenarioKey, 'on');
          else localStorage.removeItem(scenarioKey);
          sessionStorage.setItem('video.seeded', '1');
        }
        if (localStorage.getItem(forceKey) === '1') {
          (window as any).__APP_CONFIG__ = { apiUrl: forcedUrl };
        }
      } catch { /* özel pencere / kapalı depolama — sahne yine de çekilebilir */ }
    },
    {
      localeKey: LOCALE_KEY,
      themeKey: THEME_KEY,
      locale: options.locale ?? ctx.locale,
      theme: options.theme ?? 'light',
      searchKey: SEARCH_RECENT_KEY,
      draftKey: SIDE_DRAFT_KEY,
      forceKey: FORCE_REAL_API_KEY,
      forcedUrl: FORCED_REAL_API_URL,
      scenarioKey: DEMO_SCENARIO_KEY,
      scenario: options.demoScenario ?? false,
    },
  );

  await installMouseHelper(context);
  const page = await context.newPage();

  // Video kaydı `newPage()` ile başlar. Kare damgaları tarayıcının saatindedir ve
  // Node.js `Date.now()` ile aynı saat değildir. Farkları birikir ve sesi görüntüden
  // ayırır.
  //
  // Çözüm: `about:blank` sayfasının `performance.timeOrigin` değeri, kaydın
  // başlangıç anına en yakın referans noktasıdır (aynı süreç, aynı saat).
  // `narrate()` ve `hold()` her damgayı `Date.now() - __pw_clock_origin` olarak
  // tarayıcıdan okur. Navigasyonlarda `performance.timeOrigin` sıfırlanır ama
  // `__pw_clock_origin` ilk orijini tutar: `addInitScript` aracılığıyla taşınır.
  const videoClockOrigin = await page.evaluate(() => performance.timeOrigin);
  ctx.scriptStart = videoClockOrigin;
  await context.addInitScript((origin: number) => {
    (window as any).__pw_clock_origin = origin;
  }, videoClockOrigin);

  ctx.page = page;
  acceptNativeDialogs(page);
  // Altyazı `document.body`'ye asılı; tam sayfa yüklemesi onu götürür. Eylem artık
  // cümlenin başında olduğu için yeniden yazılmazsa cümlenin geri kalanı altyazısız akar.
  keepSubtitleAcrossNavigations(ctx, page);

  if (options.fakeClock) {
    // Sahte saat kurulmadan ÖNCE gerçek `Date.now` korunur. Playwright
    // `clock.install()` onu değiştirir; `narrate()` ve `hold()` ise video PTS'ini
    // gerçek geçen süreden hesaplar. `fastForward` sahte `Date.now`'ı dakikalarca
    // ileri atar — korunmuş gerçek fonksiyon bu şişmeyi görmez.
    await page.evaluate(() => {
      (window as any).__pw_real_now = Date.now.bind(Date);
    });
    await context.addInitScript(() => {
      if (!(window as any).__pw_real_now) {
        (window as any).__pw_real_now = Date.now.bind(Date);
      }
    });

    await page.clock.install();
    // Hemen devam ettir: modülün geri kalanı gerçek zamanda akmalı. İleri sarma
    // yalnızca ilgili sahnede, `page.clock.fastForward` ile yapılır.
    await page.clock.resume();
  }

  const login = options.login ?? 'silent';
  if (login === 'form') await loginViaForm(page);
  else if (login === 'silent') await loginSilently(page);

  return { context, page };
}

/**
 * Sonraki sayfa yüklemelerinde gerçek SDK istemcisini devreye alır ve `page.route`
 * ile yanıt uydurulabilir hâle getirir. Mock istemci süreç içi olduğu için hata
 * senaryolarını (401, 500, korelasyon kimliği) başka türlü üretmenin yolu yok.
 *
 * Sahne bitince `useMockApi(page)` ile geri dönülür.
 */
export async function forceRealApi(page: Page): Promise<void> {
  await page.evaluate((key) => localStorage.setItem(key, '1'), FORCE_REAL_API_KEY);
}

/** `forceRealApi`'yi geri alır: sonraki yükleme yine mock istemciyle açılır. */
export async function useMockApi(page: Page): Promise<void> {
  await page.evaluate((key) => localStorage.removeItem(key), FORCE_REAL_API_KEY);
}

/** Kamerada "kullanıcı adını hatırla" göstermek için tohumlanan kayıt. */
export async function seedRememberedUsername(page: Page, userName: string): Promise<void> {
  await page.evaluate(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: REMEMBERED_USERNAME_KEY, value: userName },
  );
}

export { DEMO_USERNAME, DEMO_PASSWORD };

/**
 * Modülü kapatır: kaydı sonlandırır, meta/altyazıyı yazar ve moda göre bitirir.
 *
 * `realtime` → sesler kaydın üstüne bindirilir, `<modul>-narrated.mp4` çıkar.
 * `fast`     → sessiz `<modul>-preview.mp4`; altyazı yazılmaz, çünkü tahmini süreler
 *              hiçbir sesle örtüşmeyen bir `.srt` üretirdi.
 * `capture`  → **hiçbir şey kodlanmaz.** Ham `.webm` ve `capture.json` bırakılır;
 *              videoyu `node scripts/render-narration.mjs <modul>` üretir.
 */
export async function finishModule(
  ctx: NarrationContext,
  page: Page,
  context: BrowserContext,
): Promise<void> {
  // Sahne kurulumu düşerse (tarayıcı açılmadı, giriş başarısız) `page` hiç atanmamış
  // olur. Guard olmadan kapanış, asıl hatanın üstüne okunaksız bir TypeError yazar.
  if (!page || !context) {
    console.log('⚠️  Sayfa açılmadan bitti; çıktı üretilmedi.');
    return;
  }

  const videoObj = page.video();
  await page.close();
  await context.close();

  const mode = narrationMode();
  writeMetaFile(ctx);
  if (mode === 'realtime') writeSubtitleFile(ctx);

  const videoPath = await findVideoFile(ctx, videoObj);
  if (!videoPath) {
    console.log('⚠️  Kayıt dosyası bulunamadı; çıktı üretilmedi.');
    return;
  }

  if (mode === 'capture') {
    writeCaptureFile(ctx, videoPath);
    console.log(
      `⚡ Yakalama bitti (${ctx.timeline.length} cümle). Videoyu üretmek için:\n` +
      `   node scripts/render-narration.mjs ${ctx.moduleName}`,
    );
    return;
  }

  mergeAudioToVideo(ctx, videoPath);
}
