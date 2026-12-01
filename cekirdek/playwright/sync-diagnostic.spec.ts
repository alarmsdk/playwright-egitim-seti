/// <reference types="node" />
/**
 * Audio–video sync diagnostic.
 *
 * Produces a ~30s video with four numbered narrations, each on a distinct
 * visual state. After capture+render, check whether the spoken sentence
 * matches the on-screen subtitle AND the visible screen state.
 *
 * Usage:
 *   # Step 1 — capture (no TTS, fast)
 *   NARRATION_MODE=capture npx playwright test playwright/sync-diagnostic.spec.ts
 *
 *   # Step 2 — render (adds audio + freeze frames)
 *   node scripts/render-narration.mjs sync-diag
 *
 *   # Step 3 — extract frames at each audio start and verify visually
 *   node -e "
 *     const meta = JSON.parse(require('fs').readFileSync('playwright/tts/sync-diag/tts-meta.json','utf-8'));
 *     meta.files.forEach((f,i) => {
 *       const ts = (f.timestamp_ms / 1000).toFixed(1);
 *       require('child_process').execSync(
 *         \`ffmpeg -y -ss \${ts} -i playwright/videos/sync-diag/sync-diag-narrated.mp4 -frames:v 1 -update 1 /tmp/sync_\${i}.png\`,
 *         {stdio:'pipe'}
 *       );
 *       console.log(\`  \${i}: \${ts}s → /tmp/sync_\${i}.png  —  \${f.text.slice(0,50)}\`);
 *     });
 *   "
 *
 * Expected: frame N's subtitle text matches audio N's text.
 * Bug symptom: frame N shows subtitle N-1 while audio N is playing.
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import {
  createNarrationContext, narrateAndWait, narrateAndDo,
  spotlightNarrate, hoverNarrateAndClick, pause, shot,
  DEMO_USERNAME, DEMO_PASSWORD, BASE_URL,
} from './tts-helpers';
import { bootstrapModule, finishModule } from './module-harness';

const ctx = createNarrationContext('sync-diag');

test.describe('Sync diagnostic', () => {
  let context: BrowserContext;
  let page: Page;

  const say = (text: string) => narrateAndWait(ctx, text, page);

  test.beforeAll(async ({ browser }) => {
    ({ context, page } = await bootstrapModule(browser, ctx, {
      login: 'silent',
      locale: 'tr',
      theme: 'light',
    }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);
  });

  test('four sentences, four screen states', async () => {

    // ── State 1: Alarm list visible ──────────────────────────────────────
    await test.step('State 1 — alarm list', async () => {
      await expect(page.getByTestId('primary-nav')).toBeVisible();
      await pause(500);
      await say('BİR. Alarm listesi ekranda. Üst çubuk ve tablo görünüyor.');
      await shot(ctx, 'state-1');
    });

    // ── State 2: User menu open ──────────────────────────────────────────
    await test.step('State 2 — user menu', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        'İKİ. Kullanıcı menüsü açıldı. Sağ üstte menü paneli görünüyor.',
      );
      await pause(600);
      await shot(ctx, 'state-2');
    });

    // ── State 3: Theme toggled ───────────────────────────────────────────
    await test.step('State 3 — dark theme', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-theme-toggle'), ctx,
        'ÜÇ. Koyu tema açıldı. Arka plan artık karanlık.',
      );
      await pause(800);
      await shot(ctx, 'state-3');
    });

    // ── State 4: Theme reverted, menu closed ─────────────────────────────
    await test.step('State 4 — light restored', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-theme-toggle'), ctx,
        'DÖRT. Açık tema geri döndü. Video bitiyor.',
      );
      await pause(800);
      await shot(ctx, 'state-4');
    });

    await pause(1200);
  });
});
