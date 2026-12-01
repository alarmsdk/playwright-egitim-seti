/// <reference types="node" />
/**
 * Modül 4 — Telefon: Gelen Arama ve Görüşme Özeti (~6 dk)
 *
 * Amaç: Telefon çaldığında operatör açmadan önce kimin aradığını bilsin; görüşme
 *       bittiğinde işlem notunu iki tıkla yazsın.
 * Ön koşul: Modül 3. Çekimde mock'un senaryolu demo çağrısı açık (`demoScenario: true`,
 *           EGITIM-AKISI.md §2.3): akış açıldıktan ~6 sn sonra telefon çalar, konuşma
 *           satır satır panele düşer, sonunda öneri ve özet gelir.
 * Kontrol: "Görüşme bitti. İşlem notunu en hızlı nasıl yazarsın, yanlış olursa ne yaparsın?"
 *
 * Senaryo kaynağı: EGITIM-AKISI.md § Modül 4 — **mutlu yol**.
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import {
  createNarrationContext, narrateAndWait, narrateAndDo, pause, shot, spotlight,
  clearSpotlight, spotlightNarrate, hoverNarrateAndClick, BASE_URL,
} from './tts-helpers';
import { bootstrapModule, finishModule } from './module-harness';
import { VIDEO_LOCALE, tx } from './video-locale';
import { demoContentFor } from '../src/composables/mockDemo';

const ctx = createNarrationContext('modul-04');

const LOCALE = VIDEO_LOCALE;
const cast = demoContentFor(LOCALE);

/** Demo çağrısı bu abonenin numarasından gelir; kuyruktaki alarmı da onundur. */
const MAIN_ALARM = 'a1';

const row = (page: Page, id: string) => page.locator(`[data-row-id="${id}"]`);

test.describe('Modül 4 — Telefon', () => {
  let context: BrowserContext;
  let page: Page;

  /**
   * Düz anlatım: söyler, ekranın durduğunu işaretler ve cümle bitene kadar bekler.
   * Cümleler arası sessizlik `NARRATION_GAP_MS` ile ortaktır; her spec kendi payını
   * yazmaz — ölü hava tek yerden ayarlansın (bkz. tts-helpers.ts).
   */
  const say = (text: string, extraMs?: number) => narrateAndWait(ctx, text, page, extraMs);

  test.beforeAll(async ({ browser }) => {
    ({ context, page } = await bootstrapModule(browser, ctx, {
      login: 'silent',
      locale: LOCALE,
      theme: 'light',
      demoScenario: true,
    }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);
  });

  test('Modül 4 — Telefon: gelen arama ve görüşme özeti', async () => {

    // ── Sahne 1 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 1 — Alarmı aç ve bekle', async () => {
      await page.goto(`${BASE_URL}/alarm-events`);
      await expect(page.getByTestId('app-grid-table')).toBeVisible();

      await say(tx({
        tr: 'Bu modülde telefon çalacak. Konsolun telefonla nasıl çalıştığını göreceğiz.',
        en: 'In this module the phone will ring. We will see how the console works with the phone.',
      }));
      await narrateAndDo(
        ctx, tx({
          tr: 'Önce en uzun bekleyen alarmı açalım; birazdan gelen arama tam da bu adresten olacak.',
          en: 'First let\'s open the alarm that has waited longest; the call that comes in shortly will be from this very address.',
        }), page,
        async () => { await row(page, MAIN_ALARM).dblclick(); },
      );
      await expect(page.getByTestId('alarm-workspace')).toBeVisible();
      await say(tx({
        tr: 'Alarm açık, kilit bizde. Şimdi abonenin bizi aradığını varsayalım.',
        en: 'The alarm is open and we hold the lock. Now let\'s assume the subscriber calls us.',
      }));
    });

    // ── Sahne 2 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 2 — Gelen arama kartı', async () => {
      const card = page.getByTestId('incoming-call').first();
      await expect(card).toBeVisible({ timeout: 30_000 });
      await shot(ctx, 'sahne-02-gelen-arama');

      await spotlight(card, tx({ tr: 'Gelen arama', en: 'Incoming call' }));
      await say(tx({
        tr: 'Sağ altta kart belirdi. Telefon henüz açılmadı; konsol arayanı zaten tanıdı.',
        en: 'A card has appeared at the bottom right. The call has not been answered yet; the console has already recognised the caller.',
      }));

      const number = page.getByTestId('caller-number').first();
      await expect(number).toBeVisible();
      await say(tx({
        tr: `Kartta arayan numara yazıyor ve konsol bu numarayı ${cast.sides.firm} abonesiyle eşleştirdi.`,
        en: `The card shows the calling number, and the console has matched it to the subscriber ${cast.sides.firm}.`,
      }));

      const chip = page.getByTestId('active-alarm-chip').first();
      if (await chip.count()) {
        await say(tx({
          tr: 'Yanındaki rozet daha da önemli: bu abonenin bekleyen bir alarmı var.',
          en: 'The badge beside it matters even more: this subscriber has an alarm waiting.',
        }));
        await say(tx({
          tr: 'Yani arayan kişi, muhtemelen az önce açtığınız alarmın sahibi.',
          en: 'So the caller is most likely the owner of the alarm you just opened.',
        }));
      }

      await clearSpotlight(page);
      await say(tx({
        tr: 'Karttaki iki düğme alarmı ya da abone kartını doğrudan açar. Kart çalışma alanınızı kapatmaz; sağ altta durur.',
        en: 'The two buttons on the card open the alarm or the subscriber record directly. The card does not take over your workspace; it stays at the bottom right.',
      }));
      // Kart gerçekten kırk beş saniyede kapanıyor, ama `capture` modunda sahne oraya
      // çok daha erken varıyor: kart açık kalıyor ve Sahne 5'te görüşme panelindeki
      // "özeti ekle" düğmesinin üstünü kapatıyor (tıklama, kartın başlığına iniyor).
      // Cümlenin altında kamerada kapatmak ikisini birden çözüyor.
      await narrateAndDo(
        ctx, tx({
          tr: 'Kırk beş saniye sonra kendiliğinden kapanır. Aynı anda en fazla dört arama görünür.',
          en: 'It closes by itself after forty-five seconds. At most four calls are shown at once.',
        }), page,
        async () => {
          await page.getByTestId('dismiss-call').first().click();
          await expect(page.getByTestId('incoming-call-stack')).toHaveCount(0);
        },
      );
    });

    // ── Sahne 3 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 3 — Görüşme paneli', async () => {
      const panel = page.getByTestId('copilot-conversation-panel');
      const alreadyOpen = await panel.isVisible().catch(() => false);

      if (alreadyOpen) {
        await spotlightNarrate(
          page.getByTestId('toggle-copilot-panel'), ctx,
          tx({
            tr: 'Görüşme paneli zaten açık: gelen arama paneli otomatik olarak getiriyor. Bu düğmeyle kapatıp açabilirsiniz.',
            en: 'The conversation panel is already open: an incoming call brings it up automatically. This button closes and opens it.',
          }),
          tx({ tr: 'Görüşme', en: 'Conversation' }),
        );
      } else {
        await hoverNarrateAndClick(
          page.getByTestId('toggle-copilot-panel'), ctx,
          tx({
            tr: 'Çalışma alanının üstündeki görüşme düğmesiyle paneli açıyoruz.',
            en: 'We open the panel with the conversation button at the top of the workspace.',
          }),
        );
        await expect(panel).toBeVisible({ timeout: 30_000 });
      }
      await expect(page.getByTestId('copilot-lines')).toBeVisible();
      await shot(ctx, 'sahne-03-gorusme-paneli');

      await say(tx({
        tr: 'Görüşme yazıya dökülüyor. Her satırda kimin konuştuğu yazar: siz mi, abone mi.',
        en: 'The call is being transcribed. Each line shows who is speaking: you or the subscriber.',
      }));
      await say(tx({
        tr: 'Panel konuşmayı saklamaz, aktarır. Siz yazmazsanız hiçbir yerde kalmaz.',
        en: 'The panel does not store the conversation; it relays it. If you do not write it down, it is kept nowhere.',
      }));

      // Konuşma satır satır düşüyor: sahne, satır sayısı artana kadar bekler.
      await expect(page.getByTestId('copilot-line-customer').first()).toBeVisible({ timeout: 30_000 });
      await pause(2500);
      await shot(ctx, 'sahne-03-konusma-akiyor');
      await say(tx({
        tr: 'Sözlü parolayı sorduğunuz an da, abonenin cevabı da burada.',
        en: 'The moment you asked for the verbal password, and the subscriber\'s answer, are both here.',
      }));
    });

    // ── Sahne 4 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 4 — Öneri kartı', async () => {
      const proposal = page.getByTestId('copilot-proposal-info').first();
      await expect(proposal).toBeVisible({ timeout: 40_000 });
      await spotlightNarrate(
        proposal, ctx,
        tx({
          tr: 'Panel görüşmeden bir çıkarım üretti ve kart olarak koydu.',
          en: 'The panel has drawn a conclusion from the call and put it up as a card.',
        }),
        tx({ tr: 'Öneri', en: 'Suggestion' }),
        'sahne-04-oneri-karti',
      );
      await say(tx({
        tr: 'Bu bir bilgidir, bir emir değil. Panel öneri verir, karar sizindir.',
        en: 'This is information, not an order. The panel suggests; the decision is yours.',
      }));
      await say(tx({
        tr: 'Panel hiçbir işlemi siz onaylamadan yapmaz — önerinin altındaki düğme bile yalnızca ilgili pencereyi açar.',
        en: 'The panel never carries out an action without your approval — even the button under the suggestion only opens the relevant window.',
      }));
    });

    // ── Sahne 5 ──────────────────────────────────────────────────────────────
    // Görüşme bitince özet işlem notuna kendiliğinden yazılır (`maybeInsertCallSummary`);
    // "geri al" onu çıkarır ve özet kartındaki düğmeyi geri getirir.
    await test.step('Sahne 5 — Özet işlem notunda', async () => {
      const summary = page.getByTestId('copilot-summary');
      await expect(summary).toBeVisible({ timeout: 60_000 });
      const inserted = page.getByTestId('alarm-summary-inserted');
      await expect(inserted).toBeVisible({ timeout: 15_000 });
      await shot(ctx, 'sahne-05-ozet');
      await say(tx({
        tr: 'Görüşme bitti ve panel bir özet yazdı: kiminle konuşuldu, ne doğrulandı, sonuç ne oldu.',
        en: 'The call has ended and the panel has written a summary: who we spoke to, what was verified, and what the outcome was.',
      }));

      await spotlightNarrate(
        inserted, ctx,
        tx({
          tr: 'Özeti işlem notuna da kendisi ekledi; altında "özet eklendi" satırı çıktı.',
          en: 'It has also added the summary to the action note itself; a "summary added" line has appeared below it.',
        }),
        tx({ tr: 'Özet eklendi', en: 'Summary added' }),
        'sahne-05-not-eklendi',
      );
      await say(tx({
        tr: 'Yazdığınız notu ezmez, sonuna ekler. Siz telefonu kapatıp nota döndüğünüzde özet zaten oradadır.',
        en: 'It does not overwrite your note; it adds to the end. By the time you hang up and turn to the note, the summary is already there.',
      }));

      await hoverNarrateAndClick(
        page.getByTestId('alarm-summary-undo'), ctx,
        tx({ tr: 'Beğenmediyseniz geri al.', en: 'If you do not like it, undo.' }),
      );
      await expect(inserted).toHaveCount(0);
      await pause(800);
      await say(tx({
        tr: 'Not eski hâline döndü. Yani bu özellik sizden bir şey götürmez.',
        en: 'The note is back as it was. So this feature never takes anything away from you.',
      }));

      const append = page.getByTestId('copilot-append-summary');
      await expect(append).toBeVisible();
      await hoverNarrateAndClick(
        append, ctx,
        tx({
          tr: 'Özet kartındaki düğmeyle istediğiniz an tekrar eklersiniz. Ekleyip alarmı bu notla kapatalım.',
          en: 'The button on the summary card adds it back whenever you want. Let\'s add it and close the alarm with this note.',
        }),
      );
      await expect(inserted).toBeVisible();
      await expect(append).toHaveCount(0);

      await hoverNarrateAndClick(
        page.getByTestId('alarm-complete-button'), ctx,
        tx({ tr: 'Tamamla.', en: 'Complete.' }),
      );
      await expect(page.getByTestId('alarm-workspace')).toHaveCount(0, { timeout: 15_000 });
      await say(tx({
        tr: 'Alarm kapandı ve görüşmenin özeti kalıcı kayda geçti.',
        en: 'The alarm is closed, and the summary of the call is now in the permanent record.',
      }));
    });

    // ── Sahne 6 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 6 — Aramalar ekranı', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('nav-item-calls'), ctx,
        tx({
          tr: 'Aramalar ekranına geçiyoruz: merkezin telefon geçmişi.',
          en: 'We go to the Calls screen: the centre\'s phone history.',
        }),
      );
      await expect(page.getByTestId('calls-filter-form')).toBeVisible();
      await expect(page.getByTestId('app-grid-table')).toBeVisible();
      await shot(ctx, 'sahne-06-aramalar');

      await say(tx({
        tr: 'Tarih aralığı, yön, dahili ve cevaplanma durumuna göre süzebilirsiniz.',
        en: 'You can filter by date range, direction, extension and whether the call was answered.',
      }));
      await spotlightNarrate(
        page.getByTestId('calls-filter-direction'), ctx,
        tx({ tr: 'Yön: gelen mi, giden mi.', en: 'Direction: incoming or outgoing.' }),
        tx({ tr: 'Yön', en: 'Direction' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('calls-filter-submit'), ctx,
        tx({ tr: 'Süzelim.', en: 'Let\'s apply the filter.' }),
      );
      await pause(1200);

      const url = page.url();
      console.log(`  ℹ️  Filtreli adres: ${url}`);
      await say(tx({
        tr: 'Filtreler adres çubuğuna yazılır. Adresi kopyalayıp gönderirseniz, karşı taraf aynı listeyi görür.',
        en: 'The filters are written into the address bar. Copy and send the address, and the other person sees the same list.',
      }));
      await say(tx({
        tr: 'Vardiya amirine "şu aramalara bak" demenin yolu budur.',
        en: 'That is how you tell a shift supervisor "look at these calls".',
      }));

      await narrateAndDo(
        ctx, tx({
          tr: 'Bir satıra tıklayınca detay çekmecesi açılır. Kaydı varsa yükle düğmesiyle dinlersiniz.',
          en: 'Click a row and the detail drawer opens. If there is a recording, you load it with the button and listen.',
        }), page,
        async () => {
          await page.getByTestId('grid-row').first().click();
          await shot(ctx, 'sahne-06-arama-detayi');
        },
      );
      await say(tx({
        tr: 'Kayıt kendiliğinden inmez: her satırda ses indiren bir ekran, ağır ve yavaş bir ekrandır.',
        en: 'Recordings do not download by themselves: a screen that fetches audio for every row is a heavy, slow screen.',
      }));
    });

    // ── Kapanış ──────────────────────────────────────────────────────────────
    await test.step('Kapanış', async () => {
      await say(tx({
        tr: 'Özet: kart size açmadan önce kimin aradığını söyler, panel de kapattıktan sonra notunuza özeti ekler.',
        en: 'To sum up: the card tells you who is calling before you answer, and after you hang up the panel adds the summary to your note.',
      }));
      await say(tx({
        tr: 'Tek tıkla geri alınır ve istediğiniz gibi düzeltirsiniz. Notun sahibi sizsiniz.',
        en: 'One click takes it back, and you can edit it as you like. You own the note.',
      }));
      await say(tx({
        tr: 'Bir soru: görüşme bitti, işlem notunu en hızlı nasıl yazarsınız ve yanlış olursa ne yaparsınız?',
        en: 'A question: the call is over. What is the fastest way to write the action note, and what do you do if it is wrong?',
      }));
      await pause(1200);
      await shot(ctx, 'sahne-07-kapanis');
    });
  });
});
