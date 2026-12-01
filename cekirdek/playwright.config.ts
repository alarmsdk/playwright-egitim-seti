import { defineConfig, devices } from '@playwright/test';

/**
 * Bu paket test değil, **eğitim videosu** üretir: her modül tek bir test'tir ve
 * içindeki sahneler test.step olarak akar. Süreler bu yüzden uzundur.
 *
 * Senaryolar: EGITIM-AKISI.md · Kancalar: EGITIM-TESTID-SOZLESMESI.md
 */
export default defineConfig({
  testDir: './playwright',

  // Bir modül = bir test = tam bir video. Modül 3 ve 7 tek başına ~15 dk.
  timeout: 25 * 60_000,
  expect: { timeout: 10_000 },

  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',

  use: {
    baseURL: 'http://localhost:5173',
    // EGITIM-AKISI §2.3: masaüstü çekimi 1920×1080, sabit.
    viewport: { width: 1920, height: 1080 },
    actionTimeout: 15_000,
    locale: 'tr-TR',
    /**
     * Saat dilimi isteğe bağlı değildir. Pitfall 13: sunucu ofset taşımayan zaman
     * damgası döndürüyor ve `utcTimestamps.ts` bunu onarıyor — `TZ=UTC` altında hata
     * sıfırdır. UTC'de çekilen bir video, üretimde olmayan doğru bir saat gösterir.
     */
    timezoneId: 'Europe/Istanbul',
    // Kayıt, spec'lerin kendi context'inde yapılır (module-harness). Buradan açmak
    // test-results/ altına ikinci bir kopya üretmekten başka işe yaramaz.
    video: 'off',
    screenshot: 'off',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        /**
         * Konteynerlerde tarayıcı çoğu zaman Playwright'ın beklediği sürüm klasöründe
         * değil, imajın kendi yolunda durur (`PLAYWRIGHT_BROWSERS_PATH`). Değişken
         * verilmezse bu satır yok hükmündedir; verilirse çekim, indirme yapmadan
         * o ikiliyle koşar.
         */
        launchOptions: process.env['PLAYWRIGHT_CHROMIUM_PATH']
          ? { executablePath: process.env['PLAYWRIGHT_CHROMIUM_PATH'] }
          : {},
      },
    },
  ],

  /**
   * Yalnızca Vite gerekiyor. API sunucusu ve PostgreSQL **gerekmez**: `--mode mock`
   * `VITE_API_URL=mock` verir ve konsol süreç içi mock istemciyi kurar
   * (`src/composables/useArmikomClient.ts` → `createMockArmikomClient`).
   */
  webServer: {
    command: 'npm run dev -- --mode mock',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
