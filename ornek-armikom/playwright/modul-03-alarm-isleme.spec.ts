/// <reference types="node" />
/**
 * Modül 3 — Bir Alarmı Baştan Sona İşlemek (~12 dk)
 *
 * Amaç: Operatör tek bir alarmı açıp, sahibini doğrulayıp, notunu yazıp kapatabilsin.
 * Ön koşul: Modül 2. Kuyrukta sekiz satır var.
 * Kontrol: "Alarmı işlerken sekmeyi kapattın. Notun ne oldu, kilit ne oldu?"
 *
 * Senaryo kaynağı: EGITIM-AKISI.md § Modül 3 — **mutlu yol**. Kilit devralma, "zaten
 * işlenmiş" alarm ve çevrimdışı reddi bu modülde yoktur (EGITIM-HATA-SENARYOLARI.md).
 *
 * Materyalin kalbi bu modüldür: bir operatör Modül 1, 2 ve 3'ü izledikten sonra
 * vardiyaya çıkabilir.
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import {
  createNarrationContext, narrateAndWait, narrateAndDo, narrateAndType, pause, shot,
  spotlight, clearSpotlight, spotlightNarrate, hoverNarrateAndClick, typeSlowly,
  BASE_URL,
} from './tts-helpers';
import { bootstrapModule, finishModule } from './module-harness';
import { VIDEO_LOCALE, TR_ONLY, tx } from './video-locale';
import { demoContentFor } from '../src/composables/mockDemo';

const ctx = createNarrationContext('modul-03');

const LOCALE = VIDEO_LOCALE;

/** İkinci sekmede yarım bırakılan not. Sahne 8'de aynı metnin geri geldiği denetlenir. */
const PARTIAL_NOTE = tx({ tr: 'Abone aranıyor', en: 'Calling the subscriber' });
const cast = demoContentFor(LOCALE);

/** Bu modülde işlenen alarm: 45 dakikadır bekleyen yangın alarmı (mock `a1`). */
const MAIN_ALARM = 'a1';
/** İkinci sekme için açılan alarm (mock `a2`). */
const SECOND_ALARM = 'a2';

const row = (page: Page, id: string) => page.locator(`[data-row-id="${id}"]`);

test.describe('Modül 3 — Bir Alarmı Baştan Sona İşlemek', () => {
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
    }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);
  });

  test('Modül 3 — Bir Alarmı Baştan Sona İşlemek', async () => {

    // ── Sahne 1 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 1 — Alarmı açmak kilitlemektir', async () => {
      await page.goto(`${BASE_URL}/alarm-events`);
      await expect(page.getByTestId('app-grid-table')).toBeVisible();

      await say(tx({
        tr: 'Bu modülde bir alarmı baştan sona işleyeceğiz: açacağız, doğrulayacağız, notumuzu yazacağız ve kapatacağız.',
        en: 'In this module we will handle one alarm from start to finish: open it, verify it, write our note and close it.',
      }));
      // Çift tıklama cümlenin üstünde iner: izleyici "seçiyoruz" derken satırın
      // açıldığını görür. Eskiden cümle bitiyor, ekran sessizlikte ikiye bölünüyordu.
      await narrateAndDo(
        ctx, tx({
          tr: 'En uzun bekleyen alarmı çift tıklayarak açıyoruz — kırmızı üçgenli olanı.',
          en: 'We double-click the alarm that has waited longest — the one with the red triangle.',
        }), page,
        async () => { await row(page, MAIN_ALARM).dblclick(); },
      );

      await expect(page.getByTestId('alarm-workspace')).toBeVisible();
      await expect(page.getByTestId('alarm-tab-bar')).toBeVisible();
      await expect(page.getByTestId('alarm-mini-queue')).toBeVisible();
      await shot(ctx, 'sahne-01-calisma-alani');

      await say(tx({
        tr: 'Ekran ikiye bölündü. Solda kuyruk daraldı ama kaybolmadı; sağda alarmın çalışma alanı açıldı.',
        en: 'The screen has split in two. On the left, the queue has narrowed but not disappeared; on the right, the alarm\'s workspace has opened.',
      }));
      await spotlightNarrate(
        page.getByTestId('alarm-mini-queue'), ctx,
        tx({
          tr: 'Soldaki dar liste kuyruğun devamıdır: çalışırken yeni gelenleri görmeye devam edersiniz.',
          en: 'The narrow list on the left is the queue itself: while you work, you keep seeing what comes in.',
        }),
        tx({ tr: 'Dar kuyruk', en: 'Narrow queue' }),
      );

      const lockedByMe = page.getByTestId('alarm-locked-by-me');
      await expect(lockedByMe).toBeVisible();
      await spotlightNarrate(
        lockedByMe, ctx,
        tx({
          tr: 'Üstte "sizde kilitli" yazıyor. Alarmı açtığınız anda kilit sizin oldu.',
          en: 'At the top it says "locked by you". The moment you opened the alarm, the lock became yours.',
        }),
        tx({ tr: 'Kilit', en: 'Lock' }),
        'sahne-01-bende-kilitli',
      );
      await say(tx({
        tr: 'Kilidi ayrıca almanıza gerek yok: açmak almaktır.',
        en: 'You do not need to take the lock separately: opening is taking.',
      }));
      await say(tx({
        tr: 'Bu bilerek böyle. İki operatörün aynı alarmı aynı anda işlemesi, bu ürünün önlemek için var olduğu şeydir.',
        en: 'This is deliberate. Two operators handling the same alarm at the same time is exactly what this product exists to prevent.',
      }));
    });

    // ── Sahne 2 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 2 — İkinci sekme ve kaybolmayan not', async () => {
      await narrateAndDo(
        ctx, tx({
          tr: 'Bir alarmla uğraşırken ikincisi gelirse ne olur? Deneyelim.',
          en: 'What happens if a second alarm arrives while you are working on one? Let\'s try.',
        }), page,
        async () => { await page.getByTestId(`mini-queue-row-${SECOND_ALARM}`).click(); },
      );
      await expect(page.getByTestId(`alarm-tab-${SECOND_ALARM}`)).toBeVisible();
      await shot(ctx, 'sahne-02-iki-sekme');
      await say(tx({
        tr: 'Üstte iki sekme var. İkisi de sizde açık, ikisinin de kilidi sizde.',
        en: 'There are two tabs at the top. Both are open with you, and you hold both locks.',
      }));

      const noteBox = page.locator('[data-testid="alarm-action-input"]:visible');
      await typeSlowly(noteBox, PARTIAL_NOTE, 35);

      await hoverNarrateAndClick(
        page.getByTestId(`alarm-tab-${MAIN_ALARM}`), ctx,
        tx({ tr: 'İlk sekmeye dönüyoruz.', en: 'We go back to the first tab.' }),
      );
      await pause(400);
      await hoverNarrateAndClick(
        page.getByTestId(`alarm-tab-${SECOND_ALARM}`), ctx,
        tx({ tr: 'Ve geri geliyoruz.', en: 'And come back again.' }),
      );
      await expect(page.locator('[data-testid="alarm-action-input"]:visible')).toHaveValue(new RegExp(PARTIAL_NOTE));
      await shot(ctx, 'sahne-02-not-durdu');
      await say(tx({
        tr: 'Yazdığınız not yerinde duruyor. Sekme değiştirmek notu silmez.',
        en: 'The note you wrote is still there. Switching tabs does not erase it.',
      }));

      await hoverNarrateAndClick(
        page.getByTestId(`alarm-tab-close-${SECOND_ALARM}`), ctx,
        tx({
          tr: 'İkinci sekmeyi şimdilik kapatalım; ona sonra döneceğiz.',
          en: 'Let\'s close the second tab for now; we will come back to it later.',
        }),
      );
      await expect(page.getByTestId(`alarm-tab-${SECOND_ALARM}`)).toHaveCount(0);

      // ca5feab / 3778929: sekme çubuğunun sağındaki açılır bildirim ve alarm sesi düğmeleri
      // (yetki: alarms:alert-prefs). Varsayılan: bildirim kapalı, ses açık — sahne aynı
      // hâlde bırakır, sonraki sahnelerde köşeye bildirim düşmesin.
      if (TR_ONLY) {
        const popups = page.getByTestId('alarm-tab-popups-toggle');
        const sound = page.getByTestId('alarm-tab-sound-toggle');
        const stateToast = page.getByTestId('alarm-tab-toggle-toast');
        await expect(popups).toBeVisible();

        await say('Sekme çubuğunun sağ ucunda iki küçük düğme var. İkisi de bu bölünmüş ekranda nasıl uyarılacağınızı belirler.');
        await hoverNarrateAndClick(
          popups, ctx,
          'Birincisi açılır bildirimler. Siz bir alarmla çalışırken sesli yeni bir alarm gelirse köşede kısa bir bildirim çıkar.',
        );
        await expect(stateToast).toBeVisible();
        await shot(ctx, 'sahne-02-bildirim-acik');
        await say('Düğmenin altında yaptığınız seçim yazar. Bildirime tıklarsanız o alarm, kuyruğa dönmeden yeni bir sekmede açılır.');

        await hoverNarrateAndClick(
          sound, ctx,
          'İkincisi alarm sesi. Kapattığınızda düğme kırmızıya döner; o an çalan bir ses varsa o da susar.',
        );
        await expect(sound).toHaveAttribute('aria-pressed', 'true');
        await shot(ctx, 'sahne-02-ses-kapali');
        await say('Kırmızı düğme, bir sonraki alarmı duymayacağınız demektir. Sesi kapattıysanız işiniz bitince hemen geri açın.');

        await narrateAndDo(
          ctx, 'İkisini de eski hâline getiriyoruz: ses açık, bildirim kapalı.', page,
          async () => {
            await sound.click();
            await expect(sound).toHaveAttribute('aria-pressed', 'false');
            await pause(500);
            await popups.click();
            await expect(popups).toHaveAttribute('aria-pressed', 'false');
          },
        );
        await say('Bu tercih sunucuda değil, bu tarayıcıda ve sizin adınıza saklanır; vardiyayı devralan arkadaşınızın ayarını değiştirmez.');
        await say('Bu iki düğmeyi göremiyorsanız rolünüzde bu yetki yoktur; o zaman ses her zaman açıktır.');
      }
    });

    // ── Sahne 3 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 3 — Kimi arayacağız', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('tab-contacts'), ctx,
        tx({
          tr: 'Kişiler sekmesi: alarm olduğunda aranacak kişiler.',
          en: 'The Contacts tab: the people to call when there is an alarm.',
        }),
      );
      await pause(700);
      await shot(ctx, 'sahne-03-kisiler');

      await say(tx({
        tr: 'Bu liste alfabetik değildir. Arama sırasıdır: yukarıdan aşağı aranır.',
        en: 'This list is not alphabetical. It is the call order: you call from the top down.',
      }));
      await say(tx({
        tr: `Birinci sırada ${cast.people.contact1} var, ikinci sırada ${cast.people.contact2}.`,
        en: `First is ${cast.people.contact1}, second is ${cast.people.contact2}.`,
      }));

      const contacts = page.getByTestId('panel-contacts');
      await hoverNarrateAndClick(
        contacts.locator('[data-testid^="reveal-"]').first(), ctx,
        tx({
          tr: 'Her kişinin bir sözlü parolası var. Göz simgesiyle açılır.',
          en: 'Each person has a verbal password. The eye icon reveals it.',
        }),
      );
      await pause(700);
      await shot(ctx, 'sahne-03-parola-acik');
      await say(tx({
        tr: 'Bu bir giriş şifresi değil. Telefonda karşınızdakinin gerçekten o kişi olduğunu doğrulayan sözlü koddur.',
        en: 'This is not a login password. It is the spoken code that proves the person on the phone really is that person.',
      }));
      await say(tx({
        tr: 'Açtığınız an sorulur, sorulduktan sonra kapatılır. Ekranı kimseye çevirmeyin.',
        en: 'Reveal it when you ask for it, and hide it once asked. Never turn the screen towards anyone.',
      }));
      await say(tx({
        tr: 'Numaranın yanındaki ara düğmesi santrali arattırır: önce sizin dahiliniz çalar, sonra karşı taraf.',
        en: 'The call button next to a number places the call through the PBX: your extension rings first, then the other party.',
      }));

      // 76382aa / 490f957: kişi, bölge ve çalışma saatleri alarm ekranından düzenlenir.
      if (TR_ONLY) {
        const firstRow = contacts.locator('[data-testid^="row-"]').first();
        await narrateAndDo(
          ctx, 'Arayan kişi numarasının değiştiğini söylerse aboneyi ayrıca açmanız gerekmez. İmleci bir satırın üstüne getirin.', page,
          async () => { await firstRow.hover(); },
        );
        await hoverNarrateAndClick(
          firstRow.locator('[data-testid^="edit-"]'), ctx,
          'Satırın sonunda kalem ve çöp kutusu belirir. Kalem, satırı burada, alarmın içinde düzenlemeye açar.',
        );
        await expect(contacts.getByTestId('edit-row')).toBeVisible();
        await shot(ctx, 'sahne-03-kisi-duzenle');
        await say('Telefonu, adı ya da parolayı burada değiştirir, onay işaretiyle kaydedersiniz. Kayıt doğrudan abonenin kartına yazılır.');
        await hoverNarrateAndClick(
          contacts.getByTestId('editor-cancel'), ctx,
          'Şimdilik bir şey değiştirmiyoruz; çarpıyla vazgeçiyoruz.',
        );
        await expect(contacts.getByTestId('edit-row')).toHaveCount(0);

        await contacts.hover();
        const fab = contacts.getByTestId('editor-create-fab');
        await expect(fab).toBeVisible();
        await spotlightNarrate(
          fab, ctx,
          'Yeni bir kişi eklemek için panelin sağ altındaki Ekle düğmesi var; imleç panelin üstündeyken görünür.',
          'Ekle',
          'sahne-03-kisi-ekle',
        );
        await say('Sırayı da buradan değiştirebilirsiniz. Ama unutmayın: bu liste arama sırasıdır, değiştirdiğiniz sırayla aranır.');
      }
    });

    // ── Sahne 4 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 4 — Notlar, bölgeler, çalışma saatleri, geçmiş, bayi', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('tab-notes'), ctx,
        tx({
          tr: 'Notlar sekmesi: bu aboneye özel uyarılar.',
          en: 'The Notes tab: warnings specific to this subscriber.',
        }),
      );
      await pause(800);
      await shot(ctx, 'sahne-04-notlar');
      await say(tx({
        tr: 'Önemli notlar kırmızı görünür ve üst şeritte de durur. Aramadan önce buraya bakın.',
        en: 'Important notes appear in red and also sit in the strip at the top. Look here before you call.',
      }));

      // cb01339 / 1d1df5f: abone notuna tarih önekli hazır metin.
      if (TR_ONLY) {
        const notes = page.getByTestId('panel-notes');
        const noteMenu = page.getByTestId('note-explanation-context-menu');
        await hoverNarrateAndClick(
          notes.getByTestId('notes-panel-quick-insert-btn'), ctx,
          'Aboneyle ilgili yeni bir şey öğrendiyseniz buraya not düşersiniz. En hızlı yol: Hazır metin ekle.',
        );
        await expect(noteMenu).toBeVisible();
        await shot(ctx, 'sahne-04-hazir-metin');
        await say('Merkezinizin tanımladığı hazır not metinleri listelenir. Yazarak arayabilir, oklarla gezebilirsiniz.');
        await hoverNarrateAndClick(
          page.getByTestId('note-explanation-item-ne1'), ctx,
          `"${cast.noteExplanations.onHoliday}" seçiyoruz.`,
        );
        await expect(noteMenu).toBeHidden();
        await expect(notes).toContainText(cast.noteExplanations.onHoliday);
        await shot(ctx, 'sahne-04-not-eklendi');
        await say('Metin bugünün tarihiyle yeni bir not olarak kaydedildi. Bir sonraki operatör bu aboneyi açtığında onu görür.');
        await say('Üst şeritteki bir notun üstüne sağ tıklarsanız aynı liste açılır; seçtiğiniz metin o notun başına eklenir.');
      }

      await hoverNarrateAndClick(
        page.getByTestId('tab-zones'), ctx,
        tx({
          tr: 'Bölgeler sekmesi, bölge numarasını fiziksel bir yere çevirir.',
          en: 'The Zones tab turns a zone number into a physical place.',
        }),
      );
      await pause(800);
      await shot(ctx, 'sahne-04-bolgeler');
      await say(tx({
        tr: `Alarm bölge üçten geldi diyoruz ama abone için bunun anlamı: ${cast.zones.corridor}.`,
        en: `We say the alarm came from zone three, but for the subscriber that means: ${cast.zones.corridor}.`,
      }));
      await say(tx({
        tr: 'Telefonda "bölge üç" demeyin. Yerin adını söyleyin.',
        en: 'On the phone, do not say "zone three". Say the name of the place.',
      }));
      if (TR_ONLY) {
        await say('Bölgeler ve çalışma saatleri de kişiler gibi buradan düzenlenir: imleci panele getirin, kalemi ya da Ekle düğmesini kullanın.');
      }

      await hoverNarrateAndClick(
        page.getByTestId('tab-timetable'), ctx,
        tx({
          tr: 'Çalışma saatleri: bu adresin beklenen açılış ve kapanış saatleri.',
          en: 'The timetable: when this site is expected to open and close.',
        }),
      );
      await pause(800);
      await shot(ctx, 'sahne-04-calisma-saatleri');

      await hoverNarrateAndClick(
        page.getByTestId('tab-history'), ctx,
        tx({
          tr: 'Sinyal geçmişi: bu aboneden daha önce ne gelmiş.',
          en: 'Signal history: what has come in from this subscriber before.',
        }),
      );
      await pause(900);
      await shot(ctx, 'sahne-04-gecmis');
      await say(tx({
        tr: 'Alarmın hikâyesi alarmdan önce başlar. Aynı bölgeden dün de sinyal geldiyse, bu bilgi konuşmanızı değiştirir.',
        en: 'An alarm\'s story starts before the alarm. If the same zone sent a signal yesterday too, that changes your conversation.',
      }));

      // 0e37232: aboneyi kuran bayi, nöbetçi servis numarası ve teknisyenler; numaralar tıkla-ara.
      await hoverNarrateAndClick(
        page.getByTestId('tab-dealers'), ctx,
        tx({
          tr: 'Son sekme: bayi. Aboneyi kuran firma, nöbetçi servis numarası ve teknisyenleri.',
          en: 'The last tab: the dealer. The company that installed the system, its on-call service number and its technicians.',
        }),
      );
      await expect(page.getByTestId('technicians-table')).toBeVisible();
      await shot(ctx, 'sahne-04-bayi');
      await say(tx({
        tr: 'Sistem arızası gibi görünen bir alarmda aranacak yer burasıdır; numaralar kişilerdeki gibi tıklayınca aranır.',
        en: 'When an alarm looks like a system fault, this is who you call; the numbers dial on click, just like the contacts.',
      }));
    });

    // ── Sahne 5 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 5 — İşlem notu', async () => {
      const noteBox = page.getByTestId('alarm-action-input');
      await spotlight(noteBox, tx({ tr: 'İşlem notu', en: 'Action note' }));
      await say(tx({
        tr: 'Şimdi en önemli alana geldik: işlem notu.',
        en: 'Now we come to the most important field: the action note.',
      }));
      await clearSpotlight(page);

      // Not, cümlenin altında yazılır. Eskiden cümle bitiyor, sonra kırk karakter
      // sessizce yazılıyordu — videonun en uzun sessizliği buydu.
      await narrateAndType(
        noteBox, ctx,
        tx({
          tr: 'Aramanızın sonucunu buraya yazarsınız. Bu not, alarm kapandıktan sonra geriye kalan tek şeydir.',
          en: 'You write the outcome of your call here. This note is the only thing left once the alarm is closed.',
        }),
        tx({
          tr: `${cast.people.contact1} arandı, sözlü parola doğrulandı. `,
          en: `Called ${cast.people.contact1}, verbal password confirmed. `,
        }), 30,
      );

      const menu = page.getByTestId('explanation-context-menu');
      await narrateAndDo(
        ctx, tx({
          tr: 'Hazır açıklamalar da var. Not kutusuna sağ tıklayın.',
          en: 'There are standard explanations too. Right-click the note box.',
        }), page,
        async () => {
          await noteBox.click({ button: 'right' });
          await expect(menu).toBeVisible();
          await shot(ctx, 'sahne-05-hazir-aciklamalar');
        },
      );

      await hoverNarrateAndClick(
        page.getByTestId('explanation-item-e2'), ctx,
        tx({
          tr: `"${cast.explanations.userError}" seçiyoruz.`,
          en: `We choose "${cast.explanations.userError}".`,
        }),
      );
      await expect(menu).toBeHidden();
      await pause(600);
      await shot(ctx, 'sahne-05-not-tamam');
      await say(tx({
        tr: 'Hazır açıklama yazdığınızın yerine geçmez, altına eklenir. Kendi cümlenizi silmez.',
        en: 'A standard explanation does not replace what you wrote; it is added below it. It never erases your own words.',
      }));
    });

    // ── Sahne 6 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 6 — Diğer düğmeler: adlarını bilin, sonra öğrenin', async () => {
      await say(tx({
        tr: 'Üstte başka düğmeler de var. Bugün kullanmayacağız ama adlarını bilin.',
        en: 'There are other buttons at the top. We will not use them today, but know their names.',
      }));
      await spotlightNarrate(
        page.getByTestId('open-sms-dialog'), ctx,
        tx({
          tr: 'SMS: aboneye ya da kişilerine hazır bir mesaj gönderir.',
          en: 'SMS: sends a prepared message to the subscriber or its contacts.',
        }),
        tx({ tr: 'SMS', en: 'SMS' }),
      );
      await spotlightNarrate(
        page.getByTestId('workspace-create-service'), ctx,
        tx({
          tr: 'Servis: bu alarmdan bir servis kaydı açar; açıklaması alarmdan dolar.',
          en: 'Service: opens a service job from this alarm; its description is filled in from the alarm.',
        }),
        tx({ tr: 'Servis', en: 'Service' }),
      );
      await spotlightNarrate(
        page.getByTestId('open-delay-modal'), ctx,
        tx({
          tr: 'Ertele: bu alarmı sonra göreyim demektir.',
          en: 'Delay: means "let me see this alarm later".',
        }),
        tx({ tr: 'Ertele', en: 'Delay' }),
      );
      await spotlightNarrate(
        page.getByTestId('open-block-modal'), ctx,
        tx({
          tr: 'Engelle: bu sinyal kodunu bir süre bastırır.',
          en: 'Block: suppresses this signal code for a while.',
        }),
        tx({ tr: 'Engelle', en: 'Block' }),
      );
      await spotlightNarrate(
        page.getByTestId('open-closing-delay'), ctx,
        tx({
          tr: 'Kapanış ertelemesi: bu işyeri bugün geç kapanacak demektir. Ertelemeyle karıştırmayın.',
          en: 'Closing delay: means this business will close late today. Do not confuse it with Delay.',
        }),
        tx({ tr: 'Kapanış ertelemesi', en: 'Closing delay' }),
        'sahne-06-diger-dugmeler',
      );
      await say(tx({
        tr: 'Bunların hangi durumda kullanılacağını ve nereye düştüğünü ayrı modüllerde göreceğiz.',
        en: 'We will see when to use each of these, and where they end up, in later modules.',
      }));
    });

    // ── Sahne 7 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 7 — Tamamla', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('alarm-complete-button'), ctx,
        tx({ tr: 'Notumuz hazır. Tamamlıyoruz.', en: 'Our note is ready. We complete the alarm.' }),
      );

      await expect(page.getByTestId('alarm-workspace')).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByTestId('app-grid-table')).toBeVisible();
      await expect(row(page, MAIN_ALARM)).toHaveCount(0);
      await shot(ctx, 'sahne-07-alarm-kapandi');

      await say(tx({
        tr: 'Alarm kapandı, sekme kapandı ve satır kuyruktan düştü.',
        en: 'The alarm is closed, the tab is closed and the row has dropped off the queue.',
      }));
      await say(tx({
        tr: 'Burada çok önemli bir cümle var: tamamladığınız alarm silinir.',
        en: 'Here is a very important sentence: an alarm you complete is deleted.',
      }));
      await say(tx({
        tr: 'Alarm kuyruğu bir iş listesidir, kayıt defteri değil.',
        en: 'The alarm queue is a work list, not a record book.',
      }));
      await say(tx({
        tr: 'Kalıcı kayıt sinyalin kendisi ve sizin yazdığınız işlem notudur. İkisini de Sinyaller ekranında bulursunuz.',
        en: 'The permanent record is the signal itself and the action note you wrote. You will find both on the Signals screen.',
      }));
      await say(tx({
        tr: 'Not yazmadan tamamlamayı denerseniz konsol küçük bir pencere açıp notu ister. Notsuz alarm kapanmaz.',
        en: 'If you try to complete without a note, the console opens a small window and asks for one. No alarm closes without a note.',
      }));
    });

    // ── Sahne 8 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 8 — Yarım bırakılan not kaybolmaz', async () => {
      await narrateAndDo(
        ctx, tx({
          tr: 'Peki yarım bıraktığınız not ne oluyor? Az önce ikinci sekmeyi not yazdıktan sonra kapatmıştık.',
          en: 'So what happens to a note you left half-written? A moment ago we closed the second tab after typing a note.',
        }), page,
        async () => { await row(page, SECOND_ALARM).dblclick(); },
      );
      await expect(page.getByTestId('alarm-workspace')).toBeVisible();
      await expect(page.locator('[data-testid="alarm-action-input"]:visible')).toHaveValue(new RegExp(PARTIAL_NOTE));
      await shot(ctx, 'sahne-08-not-korundu');

      await say(tx({
        tr: 'Not orada. Sekmeyi kapattığınızda konsol kilidi bıraktı ve notunuzu kaydetti.',
        en: 'The note is there. When you closed the tab, the console released the lock and saved your note.',
      }));
      await say(tx({
        tr: 'Yani yarım kalan iş kaybolmaz; alarmı bir sonraki açan sizin nereye kadar geldiğinizi görür.',
        en: 'So unfinished work is never lost; whoever opens the alarm next sees how far you got.',
      }));

      await hoverNarrateAndClick(
        page.getByTestId(`alarm-tab-close-${SECOND_ALARM}`), ctx,
        tx({ tr: 'Sekmeyi tekrar kapatıyoruz.', en: 'We close the tab again.' }),
      );
    });

    // ── Kapanış ──────────────────────────────────────────────────────────────
    await test.step('Kapanış', async () => {
      await say(tx({
        tr: 'Özet: açmak kilitlemektir, kapatmak silmektir, geriye kalan tek şey sizin yazdığınız nottur.',
        en: 'To sum up: opening is locking, closing is deleting, and the only thing that remains is the note you wrote.',
      }));
      await say(tx({
        tr: 'Bir soru: alarmı işlerken sekmeyi kapattınız. Notunuz ne oldu, kilit ne oldu?',
        en: 'A question: you closed the tab while handling an alarm. What happened to your note, and to the lock?',
      }));
      await say(tx({ tr: 'Sonraki modülde telefon çalacak.', en: 'In the next module, the phone will ring.' }));
      await pause(1200);
      await shot(ctx, 'sahne-09-kapanis');
    });
  });
});
