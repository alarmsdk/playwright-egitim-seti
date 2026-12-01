/// <reference types="node" />
/**
 * Modül N — <Başlık> (~X dk)                                  ← ŞABLON: kopyalayıp doldurun
 *
 * Amaç:     <İzleyici bu modülün sonunda neyi tek başına yapabilecek?>
 * Ön koşul: <Hangi modül izlenmiş olmalı?>
 * Kontrol:  <Modül sonunda sorulacak tek soru>
 *
 * Senaryo kaynağı: EGITIM-AKISI.md § Modül N.
 * Kanca listesi:   EGITIM-TESTID-SOZLESMESI.md
 *
 * Modül tek bir test'tir; sahneler test.step olarak akar. Bozulan bir sahne kalanını
 * durdurur — doğru cümlenin yanlış ekranın üstünde okunmasındansa.
 *
 * Çalıştırma:
 *   npm run video:preview -- playwright/modul-00-sablon.spec.ts   # sessiz, TTS harcamaz
 *   npm run video:capture -- playwright/modul-00-sablon.spec.ts   # ham kayıt + capture.json
 *   npm run video:render  -- modul-00                             # sesli MP4 + .srt
 *
 * Aşağıdaki `data-testid` değerleri (`primary-nav`, `user-menu-button`, `search-input`)
 * yer tutucudur: kendi uygulamanızın kancalarıyla değiştirin.
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import {
  createNarrationContext, narrateAndWait, narrateAndDo, narrateAndType, pause, shot,
  spotlightNarrate, hoverNarrateAndClick, BASE_URL,
} from './tts-helpers';
import { bootstrapModule, finishModule } from './module-harness';
import { tx } from './video-locale';

// Çıktı klasörlerinin adı: playwright/{videos,tts,screenshots}/modul-00[-en]
const ctx = createNarrationContext('modul-00');

test.describe('Modül N — <Başlık>', () => {
  let context: BrowserContext;
  let page: Page;

  /** Düz anlatım: söyler, ekranın durduğunu işaretler, cümle bitene kadar bekler. */
  const say = (text: string, extraMs?: number) => narrateAndWait(ctx, text, page, extraMs);

  test.beforeAll(async ({ browser }) => {
    ({ context, page } = await bootstrapModule(browser, ctx, {
      // 'silent' → oturum filme alınmadan açılır · 'form' → giriş kamerada · false → /login'de başlar
      login: 'silent',
      theme: 'light',
    }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);   // meta + .srt + (moda göre) mux
  });

  test('Modül N — <Başlık>', async () => {

    await test.step('Sahne 1 — Açılış: bu modülde ne öğrenilecek', async () => {
      // Koşullu sahne yazmayın: veri belirlenimli, doğrulayın.
      await expect(page.getByTestId('primary-nav')).toBeVisible();
      await say(tx({
        tr: 'Bu modülde ana ekranı tanıyacak ve ilk kaydınızı bulacaksınız.',
        en: 'In this module you will get to know the main screen and find your first record.',
      }));
      await shot(ctx, 'sahne-01-acilis');
    });

    await test.step('Sahne 2 — "Şuraya bakın": çerçevele, tıklama yok', async () => {
      await spotlightNarrate(
        page.getByTestId('primary-nav'), ctx,
        tx({
          tr: 'Sol tarafta ana menü durur. Bütün ekranlara buradan gidilir.',
          en: 'The main menu sits on the left. Every screen is reached from here.',
        }),
        tx({ tr: 'Ana menü', en: 'Main menu' }),
      );
    });

    await test.step('Sahne 3 — Tıklama: anlatım başlar, tıklama cümlenin başında iner', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        tx({
          tr: 'Sağ üstteki düğme kullanıcı menüsünü açar.',
          en: 'The button at the top right opens the user menu.',
        }),
      );
    });

    await test.step('Sahne 4 — Yazma: alan cümlenin altında dolar', async () => {
      await narrateAndType(
        page.getByTestId('search-input'), ctx,
        tx({
          tr: 'Arama kutusuna kaydın adını yazın.',
          en: 'Type the name of the record into the search box.',
        }),
        tx({ tr: 'örnek', en: 'sample' }),
      );
    });

    await test.step('Sahne 5 — Serbest eylem: goto, klavye, çift tıklama', async () => {
      // Sessiz eylem yazmayın: her eylem ait olduğu cümlenin gövdesinde durur.
      await narrateAndDo(
        ctx,
        tx({
          tr: 'Enter tuşu aramayı başlatır ve sonuç listesi açılır.',
          en: 'The Enter key starts the search and the result list opens.',
        }),
        page,
        async () => {
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(new RegExp(`^${BASE_URL}`));
        },
      );
    });

    await test.step('Sahne 6 — Kapanış: kontrol sorusu', async () => {
      await say(tx({
        tr: 'Kendinize sorun: ana menü nerede ve kullanıcı menüsü nasıl açılır?',
        en: 'Ask yourself: where is the main menu, and how do you open the user menu?',
      }));
    });

    await pause(1200);
  });
});
