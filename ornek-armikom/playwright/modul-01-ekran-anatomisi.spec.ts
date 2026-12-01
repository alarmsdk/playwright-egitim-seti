/// <reference types="node" />
/**
 * Modül 1 — Armikom Konsol: Ekran Anatomisi ve Oturum (~6 dk)
 *
 * Amaç: Kullanıcı ekranda nerede ne olduğunu bilsin; sonraki modüllerde
 *       "üst çubuktan" demek yeterli olsun.
 * Ön koşul: yok — serinin ilk modülü. Giriş formu bu modülde kamerada doldurulur.
 * Kontrol: "Ekranın canlı olduğunu nereden anlarsın, izleme merkezinin adı nerede yazar?"
 *
 * Senaryo kaynağı: EGITIM-AKISI.md § Modül 1.
 * Kanca listesi:   EGITIM-TESTID-SOZLESMESI.md · docs/PLAYWRIGHT_TEST_IDS.md
 *
 * **Mutlu yol.** Hatalı giriş, korelasyon kimliği ve canlılık göstergesinin diğer üç
 * hâli bu modülden çıkarıldı; hepsi hata eğitiminin konusu (EGITIM-HATA-SENARYOLARI.md).
 *
 * Gereksinim: `npm run dev -- --mode mock` (API ve veritabanı gerekmez),
 *             gcloud kimliği (TTS), ffmpeg/ffprobe.
 *
 * Modül tek bir test'tir; sahneler test.step olarak akar. Bozulan bir sahne
 * kalanını durdurur — doğru cümlenin yanlış ekranın üstünde okunmasındansa.
 */

import { test, expect, BrowserContext, Page } from '@playwright/test';
import {
  createNarrationContext, narrateAndWait, narrateAndDo, narrateAndType, pause, shot,
  spotlight, clearSpotlight, spotlightNarrate, hoverNarrateAndClick, typeSlowly,
  DEMO_USERNAME, DEMO_PASSWORD, BASE_URL,
} from './tts-helpers';
import { bootstrapModule, finishModule } from './module-harness';
import { VIDEO_LOCALE, tx } from './video-locale';
import { demoContentFor } from '../src/composables/mockDemo';

const ctx = createNarrationContext('modul-01');

/**
 * Render kültürü. Çok dilli üretimin tek parametresi budur: hem arayüz hem de mock
 * demo kadrosu bu değere göre gelir (EGITIM-AKISI.md §3).
 */
const LOCALE = VIDEO_LOCALE;

/**
 * Dil sahnesinde geçilecek ikinci dil. Türkçe çekimde İngilizce; İngilizce çekimde
 * Almanca — izleyicinin zaten okuduğu dile "geçmek" hiçbir şey göstermez.
 */
const OTHER_LOCALE = LOCALE === 'tr' ? 'en' : 'de';

/** Ekranda görünecek demo kadrosu. Anlatıma ad yazmak yerine buradan oku. */
const cast = demoContentFor(LOCALE);

test.describe('Modül 1 — Ekran Anatomisi ve Oturum', () => {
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
      // Bu modül giriş yapmayı öğretiyor: form kamerada doldurulacak.
      login: false,
      locale: LOCALE,
      theme: 'light',
      // Boşta kilidi on beş dakika sonra devreye giriyor (mock `idleWarningMinutes: 15`).
      // Son sahne o süreyi bekleyemez; sahte saat yalnızca bunun için kurulu.
      fakeClock: true,
    }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);
  });

  test('Modül 1 — Ekran Anatomisi ve Oturum', async () => {

    // ── Sahne 1 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 1 — Giriş ekranı', async () => {
      await page.goto(`${BASE_URL}/login`);
      await expect(page.getByTestId('login-form')).toBeVisible();

      await say(tx({
        tr: 'Armikom Konsol eğitim serisine hoş geldiniz. Bu ilk modülde ekranı tanıyacağız.',
        en: 'Welcome to the Armikom Console training series. In this first module we will get to know the screen.',
      }));
      await say(tx({
        tr: 'Konsol bir alarm alma merkezinin çalışma ekranıdır. Bir vardiya burada geçer.',
        en: 'The console is the working screen of an alarm receiving centre. A whole shift is spent here.',
      }));
      await shot(ctx, 'sahne-01-giris-ekrani');

      // bf047f2: marka paneli slogan yerine operatörün saat dilimindeki saati ve
      // sunucu durumunu gösterir.
      const clock = page.getByTestId('login-clock');
      await expect(clock).toBeVisible();
      await spotlightNarrate(
        clock, ctx,
        tx({
          tr: 'Solda merkezin saati ve sunucunun durumu yazar. Giriş yapmadan önce sistemin ayakta olduğunu buradan görürsünüz.',
          en: 'On the left you see the centre\'s time and the state of the server. Before you even sign in, this tells you the system is up.',
        }),
        tx({ tr: 'Saat ve sunucu', en: 'Clock and server' }),
      );

      await spotlightNarrate(
        page.getByTestId('login-username'), ctx,
        tx({
          tr: 'Karşımızda giriş formu var. Önce kullanıcı adı.',
          en: 'In front of us is the sign-in form. First, the user name.',
        }),
        tx({ tr: 'Kullanıcı adı', en: 'User name' }),
      );
      await spotlightNarrate(
        page.getByTestId('login-password'), ctx,
        tx({ tr: 'Altında parola.', en: 'Below it, the password.' }),
        tx({ tr: 'Parola', en: 'Password' }),
      );
      await spotlightNarrate(
        page.getByTestId('login-remember-me'), ctx,
        tx({
          tr: 'Bu kutu yalnızca kullanıcı adınızı hatırlar. Parolanızı hiçbir zaman saklamaz.',
          en: 'This box only remembers your user name. It never stores your password.',
        }),
        tx({ tr: 'Kullanıcı adını hatırla', en: 'Remember user name' }),
        'sahne-01-hatirla-kutusu',
      );
    });

    // ── Sahne 2 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 2 — Giriş', async () => {
      // Alanlar cümlenin **altında** doldurulur. Eskiden önce sessizce yazılıyor, sonra
      // "bilgileri girip giriş yapıyoruz" deniyordu: izleyici olan biteni sessizlikte
      // görüyor, açıklamasını iş bittikten sonra duyuyordu.
      await narrateAndDo(
        ctx, tx({ tr: 'Bilgileri girip giriş yapıyoruz.', en: 'We enter the details and sign in.' }), page,
        async () => {
          await typeSlowly(page.getByTestId('login-username'), DEMO_USERNAME);
          await typeSlowly(page.getByTestId('login-password'), DEMO_PASSWORD);
          await shot(ctx, 'sahne-02-bilgiler-girildi');
          await page.getByTestId('login-submit').click();
        },
      );

      await page.waitForURL('**/alarm-events', { timeout: 15_000 });
      await expect(page.getByTestId('primary-nav')).toBeVisible();
      await say(tx({
        tr: 'Giriş yapar yapmaz Alarmlar ekranındayız. Konsol sizi hep buraya bırakır — çünkü iş burada.',
        en: 'As soon as we sign in, we are on the Alarms screen. The console always drops you here — because this is where the work is.',
      }));
      await shot(ctx, 'sahne-02-alarmlar-ekrani');
    });

    // ── Sahne 3 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 3 — Üst çubuk ve dokuz başlık', async () => {
      await say(tx({
        tr: 'Üst çubuğu tanıyalım. Bu çubuk her ekranda aynı yerde durur.',
        en: 'Let\'s get to know the top bar. It sits in the same place on every screen.',
      }));

      const nav = page.getByTestId('primary-nav');
      await expect(nav).toBeVisible();
      await spotlightNarrate(
        nav, ctx,
        tx({
          tr: 'Solda dokuz başlık var: Alarmlar, Sinyaller, Aboneler, Servis, Rehber, Aramalar, Kayıtlar, Raporlar ve Yönetim.',
          en: 'On the left there are nine headings: Alarms, Signals, Subscribers, Service, Directory, Calls, Registers, Reports and Admin.',
        }),
        tx({ tr: 'Ana menü', en: 'Main menu' }),
        'sahne-03-ana-menu',
      );
      await say(tx({
        tr: 'Menüdeki sıra sık kullanılana göredir. Bu eğitimin sırası ise öğrenme sırasıdır; ikisi aynı değil.',
        en: 'The menu is ordered by how often things are used. This course is ordered by how you learn them; the two are not the same.',
      }));

      await spotlightNarrate(
        page.getByTestId('nav-item-alarms'), ctx,
        tx({
          tr: 'Alarmlar başlığındaki sayı, bekleyen alarm sayısıdır. Konsoldaki tek rozet budur.',
          en: 'The number on the Alarms heading is the count of waiting alarms. It is the only badge in the console.',
        }),
        tx({ tr: 'Alarm rozeti', en: 'Alarm badge' }),
      );
      await say(tx({
        tr: 'Bilerek tek: her şeye rozet koyarsanız, önemli olanı kimse görmez.',
        en: 'Only one, on purpose: put a badge on everything and nobody sees the one that matters.',
      }));

      await spotlightNarrate(
        page.getByTestId('global-search-trigger'), ctx,
        tx({
          tr: 'Yanındaki arama, abone numarası, ad, telefon ve adresle çalışır.',
          en: 'The search next to it works with subscriber number, name, phone and address.',
        }),
        tx({ tr: 'Arama', en: 'Search' }),
      );
      await spotlightNarrate(
        page.getByTestId('user-menu-button'), ctx,
        tx({
          tr: 'Sağ uçta kullanıcı menüsü. Yanındaki numara sizin dahilinizdir; aramalar bu numaradan başlar.',
          en: 'At the far right is the user menu. The number beside it is your extension; calls start from this number.',
        }),
        tx({ tr: 'Kullanıcı menüsü', en: 'User menu' }),
      );
    });

    // ── Sahne 4 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 4 — Canlılık göstergesi', async () => {
      const indicator = page.getByTestId('realtime-indicator');
      await expect(indicator).toBeVisible();

      await spotlight(indicator, tx({ tr: 'Canlılık göstergesi', en: 'Live indicator' }));
      await say(tx({
        tr: 'Şimdi ekrandaki en önemli öğeye geldik. Sağ üstteki bu küçük rozet, canlılık göstergesi.',
        en: 'Now we come to the most important item on the screen. This small badge at the top right is the live indicator.',
      }));

      // Ekranda ne yazıyorsa o söylenir: durum anlatıma elle yazılmaz (EGITIM-AKISI §8).
      const statusLabel = (await indicator.innerText()).trim();
      const statusAttr = await indicator.getAttribute('data-status');
      console.log(`  ℹ️  Canlılık durumu: data-status="${statusAttr}" · ekran metni="${statusLabel}"`);
      await say(tx({
        tr: `Şu anda "${statusLabel}" yazıyor: sunucu olayları anında gönderiyor, beklemeniz gereken bir şey yok.`,
        en: `Right now it says "${statusLabel}": the server is pushing events instantly, and there is nothing to wait for.`,
      }));
      await shot(ctx, 'sahne-04-canlilik-gostergesi');

      await clearSpotlight(page);
      await say(tx({
        tr: 'Bu modülden tek bir cümle aklınızda kalacaksa şu olsun: konsol canlılık konusunda asla yalan söylemez.',
        en: 'If you remember one sentence from this module, make it this: the console never lies about being live.',
      }));
      await say(tx({
        tr: 'Sağ üste bakmadan "ekran duruyor" demeyin. Rozetin diğer hâllerini ve ne yapmanız gerektiğini ayrı bir eğitimde göreceğiz.',
        en: 'Do not say "the screen has frozen" without looking at the top right. We will cover the badge\'s other states, and what to do about them, in a separate course.',
      }));
    });

    // ── Sahne 5 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 5 — Kullanıcı menüsü: merkez, yazı boyutu, tema', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        tx({
          tr: 'Kullanıcı menüsünü açalım. Kişisel ayarların tamamı burada.',
          en: 'Let\'s open the user menu. All personal settings are here.',
        }),
      );
      await pause(600);
      await shot(ctx, 'sahne-05-kullanici-menusu');

      await say(tx({ tr: 'En üstte adınız ve rolünüz yazar.', en: 'At the top are your name and your role.' }));
      const mcName = (await page.getByTestId('user-menu-mc').innerText()).trim();
      await spotlightNarrate(
        page.getByTestId('user-menu-mc'), ctx,
        tx({
          tr: `Altında bağlı olduğunuz izleme merkezi: ${mcName}.`,
          en: `Below that, the monitoring centre you are connected to: ${mcName}.`,
        }),
        tx({ tr: 'İzleme merkezi', en: 'Monitoring centre' }),
      );
      await say(tx({
        tr: 'İzleme merkezi bir sınırdır: ekranda gördüğünüz her kayıt bu merkeze aittir.',
        en: 'The monitoring centre is a boundary: every record you see on screen belongs to this centre.',
      }));

      const fontScale = page.getByTestId('user-menu-font-scale');
      await expect(fontScale).toBeVisible();
      await spotlightNarrate(
        fontScale, ctx,
        tx({ tr: 'Altında yazı boyutu var. Yüzde olarak yazar.', en: 'Below that is the text size, shown as a percentage.' }),
        tx({ tr: 'Yazı boyutu', en: 'Text size' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-font-increase'), ctx,
        tx({ tr: 'Bir kademe büyütelim.', en: 'Let\'s go up one step.' }),
      );
      await pause(700);
      await shot(ctx, 'sahne-05-yazi-buyudu');
      await say(tx({
        tr: 'Gece vardiyasında gözünüzü yoran bir ekranla çalışmayın. Bu ayar tarayıcınızda kalır.',
        en: 'Do not work the night shift on a screen that strains your eyes. This setting stays in your browser.',
      }));
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-font-decrease'), ctx,
        tx({ tr: 'Eski boyutuna döndürüyoruz.', en: 'We set it back.' }),
      );

      await hoverNarrateAndClick(
        page.getByTestId('user-menu-theme-toggle'), ctx,
        tx({ tr: 'Yanındaki anahtar koyu temaya geçirir.', en: 'The switch next to it turns on the dark theme.' }),
      );
      await pause(900);
      await shot(ctx, 'sahne-05-koyu-tema');
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-theme-toggle'), ctx,
        tx({
          tr: 'Eğitimin geri kalanı açık temada devam edecek.',
          en: 'The rest of the course continues in the light theme.',
        }),
      );
      await pause(700);
    });

    // ── Sahne 6 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 6 — Dil', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('language-selector-trigger'), ctx,
        tx({
          tr: 'Aynı menüdeki dil seçicisi. Konsol altı dilde çalışır.',
          en: 'The language selector in the same menu. The console works in six languages.',
        }),
      );
      const dropdown = page.getByTestId('language-selector-dropdown');
      await expect(dropdown).toBeVisible();
      await shot(ctx, 'sahne-06-dil-listesi');

      // Yeniden yükleme tıklamadan sonra, paket indirilince gelir. Beklenmezse eski sayfanın
      // menüsü görünür kalır, doğrulama geçer ve yükleme sonraki sahnenin ortasına düşer.
      const reloadedOther = page.waitForEvent('load', { timeout: 45_000 });
      await hoverNarrateAndClick(
        page.getByTestId(`language-option-${OTHER_LOCALE}`), ctx,
        tx({
          tr: 'İngilizceyi seçiyoruz. Ekran yeniden yükleniyor.',
          en: 'We choose German. The screen reloads.',
        }),
      );
      await reloadedOther;
      // Dil değiştirmek `window.location.reload()` çağırıyor (`stores/i18n.ts`) ve yeni
      // kültür paketi Vite'tan ilk kez isteniyor. Gerçek zamanlı çekimde cümlenin süresi
      // bu boşluğu örtüyordu; `capture` modunda doğrulama doğrudan sınıra düşüyor.
      await expect(page.getByTestId('primary-nav')).toBeVisible({ timeout: 45_000 });
      await pause(1200);
      await shot(ctx, 'sahne-06-diger-dil');
      await say(tx({
        tr: 'Menü başlıkları, düğmeler, uyarılar — arayüzün tamamı İngilizce.',
        en: 'Menu headings, buttons, warnings — the whole interface is now in German.',
      }));

      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        tx({ tr: 'Türkçeye geri dönelim.', en: 'Let\'s switch back to English.' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('language-selector-trigger'), ctx,
        tx({ tr: 'Dil seçicisi.', en: 'The language selector.' }),
      );
      // Yeniden yükleme tıklamadan sonra, paket indirilince gelir. Beklenmezse eski sayfanın
      // menüsü görünür kalır, doğrulama geçer ve yükleme sonraki sahnenin ortasına düşer.
      const reloadedBack = page.waitForEvent('load', { timeout: 45_000 });
      await hoverNarrateAndClick(
        page.getByTestId(`language-option-${LOCALE}`), ctx,
        tx({ tr: 'Türkçe.', en: 'English.' }),
      );
      await reloadedBack;
      await expect(page.getByTestId('primary-nav')).toBeVisible({ timeout: 45_000 });
      await pause(1200);
    });

    // ── Sahne 7 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 7 — Genel arama', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('global-search-trigger'), ctx,
        tx({
          tr: 'Aramayı açalım. Klavyeden Kontrol artı K ile de açılır.',
          en: 'Let\'s open search. It also opens from the keyboard with Control plus K.',
        }),
      );

      const searchInput = page.getByTestId('global-search-input');
      await expect(searchInput).toBeVisible();

      await spotlightNarrate(
        searchInput, ctx,
        tx({
          tr: 'Abone numarası, ad, telefon ya da adres yazabilirsiniz.',
          en: 'You can type a subscriber number, a name, a phone number or an address.',
        }),
        tx({ tr: 'Arama kutusu', en: 'Search box' }),
      );
      // Yazma cümlenin altında akar: tek karakterin neden yetmediği, ekranda tam da o
      // tek karakter dururken söylenir.
      await narrateAndType(
        searchInput, ctx,
        tx({
          tr: 'Tek karakter yetmez; konsol en az iki karakter ister. Aksi hâlde her tuşta sunucuyu yorar.',
          en: 'One character is not enough; the console needs at least two. Otherwise every key press would load the server.',
        }),
        '1',
      );
      await narrateAndDo(
        ctx, tx({
          tr: 'Her sonucun yanında hangi bilgiyle eşleştiği yazar: numara mı, ad mı, telefon mu.',
          en: 'Each result shows what it matched on: the number, the name or the phone.',
        }), page,
        async () => {
          await typeSlowly(searchInput, '001');
          await expect(page.getByTestId('search-result-side-1')).toBeVisible();
          await shot(ctx, 'sahne-07-arama-sonuclari');
        },
      );
      await say(tx({
        tr: 'Sonuçlarda yön tuşlarıyla gezinir, Enter ile açarsınız. Telefonda birisi varken menü gezilmez.',
        en: 'You move through the results with the arrow keys and open one with Enter. With someone on the phone, you do not browse menus.',
      }));

      await page.keyboard.press('Escape');
      await pause(400);
    });

    // ── Sahne 8 ──────────────────────────────────────────────────────────────
    // 32704b6: operatör kendi alarm sesini açıp kapatır ve parolasını değiştirir.
    await test.step('Sahne 8 — Hesabım', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        tx({ tr: 'Kullanıcı menüsünü tekrar açalım.', en: 'Let\'s open the user menu again.' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-profile'), ctx,
        tx({
          tr: 'Önce "Hesabım": kendi hesabınızla ilgili değiştirebildiğiniz her şey burada.',
          en: 'First, "My account": everything about your own account that you are allowed to change is here.',
        }),
      );
      const profile = page.getByTestId('profile-dialog');
      await expect(profile).toBeVisible();
      await shot(ctx, 'sahne-08-hesabim');

      await spotlightNarrate(
        page.getByTestId('profile-sound-toggle'), ctx,
        tx({
          tr: 'Alarm sesi: ses işareti taşıyan bir alarm kuyruğa düştüğünde bu bilgisayar çalar. Kapatırsanız yalnızca siz duymazsınız; alarm yine gelir.',
          en: 'Alarm sound: when an alarm that carries a sound reaches the queue, this computer plays it. Turn it off and only you stop hearing it; the alarm still arrives.',
        }),
        tx({ tr: 'Alarm sesi', en: 'Alarm sound' }),
      );
      await spotlightNarrate(
        page.getByTestId('profile-extension'), ctx,
        tx({
          tr: 'Dahili numaranızı yönetici atar; burada yalnızca görürsünüz.',
          en: 'Your extension is assigned by an administrator; here you can only see it.',
        }),
        tx({ tr: 'Dahili', en: 'Extension' }),
      );
      await spotlightNarrate(
        page.getByTestId('profile-password-form'), ctx,
        tx({
          tr: 'Parolanızı da buradan değiştirirsiniz: önce mevcut parola, sonra yenisi iki kez.',
          en: 'You also change your password here: the current one first, then the new one twice.',
        }),
        tx({ tr: 'Parola değiştir', en: 'Change password' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('profile-close'), ctx,
        tx({ tr: 'Kapatıyoruz.', en: 'We close it.' }),
      );
      await expect(profile).toBeHidden();
    });

    // ── Sahne 9 ──────────────────────────────────────────────────────────────
    await test.step('Sahne 9 — Yetkilerim', async () => {
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-button'), ctx,
        tx({ tr: 'Menüye bir kez daha dönelim.', en: 'Back to the menu once more.' }),
      );
      await hoverNarrateAndClick(
        page.getByTestId('user-menu-capabilities'), ctx,
        tx({ tr: '"Yetkilerim" ekranına giriyoruz.', en: 'We go into the "My Capabilities" screen.' }),
      );

      await expect(page.getByTestId('tab-capabilities')).toBeVisible();
      const panel = page.getByTestId('capabilities-panel');
      await expect(panel).toBeVisible();

      const sessionSummary = page.getByTestId('capabilities-session');
      await expect(sessionSummary).toBeVisible();
      await pause(800);
      await shot(ctx, 'sahne-09-yetkilerim');

      await spotlightNarrate(
        sessionSummary, ctx,
        tx({
          tr: 'En üstte oturumunuzun özeti var: kullanıcı, izleme merkezi, dahili numara.',
          en: 'At the top is a summary of your session: user, monitoring centre, extension.',
        }),
        tx({ tr: 'Oturum', en: 'Session' }),
      );
      await say(tx({
        tr: 'Altındaki liste ise oturumunuzun taşıdığı yetkilerin tamamıdır.',
        en: 'The list below is every permission your session carries.',
      }));

      const heldRow = page.getByTestId('scope-row-alarms:handle');
      await expect(heldRow).toBeVisible();
      await expect(heldRow).toHaveAttribute('data-held', 'true');
      await spotlightNarrate(
        heldRow, ctx,
        tx({
          tr: 'Bu yetki size ait. Alarmları işleyebilirsiniz.',
          en: 'This permission is yours. You can handle alarms.',
        }),
        tx({ tr: 'Sahip olduğunuz yetki', en: 'A permission you hold' }),
        'sahne-09-yetki-karsilastirmasi',
      );

      await say(tx({
        tr: 'Konsolda rol tablosu yoktur. Bir düğmeyi görüyorsanız o yetkiye sahipsiniz demektir.',
        en: 'The console has no role table. If you can see a button, you hold that permission.',
      }));
      await say(tx({
        tr: 'Göremiyorsanız yetkiniz yoktur. Konsol size bir düğme gösterip sonra reddetmez — bunu bir kusur sayarız.',
        en: 'If you cannot see it, you do not. The console never shows you a button and then refuses — we would count that as a defect.',
      }));
    });

    // ── Sahne 10 ─────────────────────────────────────────────────────────────
    // Boşta kilidi mock yapılandırmasında on beş dakika (`idleWarningMinutes: 15`).
    // Sahte saat yalnızca burada ileri sarılır; modülün geri kalanı gerçek zamanda aktı.
    await test.step('Sahne 10 — Boşta kilidi', async () => {
      await page.goto(`${BASE_URL}/alarm-events`);
      await expect(page.getByTestId('primary-nav')).toBeVisible();

      await say(tx({
        tr: 'Son bir şey kaldı: konsol sizi hareketsiz bulursa ne yapar?',
        en: 'One last thing: what does the console do if it finds you inactive?',
      }));
      // İleri sarma cümlenin ortasında olur: uyarı, "şimdi o süreyi ileri saracağız"
      // derken ekranda belirir. Sonrasına bırakılsaydı cümle bitip sessizlik başlardı.
      const warning = page.getByTestId('idle-warning');
      await narrateAndDo(
        ctx, tx({
          tr: 'Ekrandan on beş dakika uzak kalırsanız önce uyarır. Şimdi o süreyi ileri saracağız.',
          en: 'If you are away from the screen for fifteen minutes, it warns you first. We will now fast-forward that time.',
        }), page,
        async () => { await page.clock.fastForward('15:05'); },
      );
      await expect(warning).toBeVisible();
      await spotlightNarrate(
        warning, ctx,
        tx({
          tr: 'İşte uyarı. Geri sayım başladı ve ekranın kilitlenmesine az kaldı.',
          en: 'Here is the warning. The countdown has started and the screen is about to lock.',
        }),
        tx({ tr: 'Hareketsizlik uyarısı', en: 'Inactivity warning' }),
        'sahne-10-bosta-uyarisi',
      );
      await hoverNarrateAndClick(
        page.getByTestId('idle-stay'), ctx,
        tx({
          tr: '"Açık kal" derseniz sayaç sıfırlanır ve çalışmaya devam edersiniz.',
          en: 'Choose "Stay signed in" and the timer resets; you carry on working.',
        }),
      );
      await expect(warning).toBeHidden();

      const lock = page.getByTestId('idle-lock');
      await narrateAndDo(
        ctx, tx({
          tr: 'Şimdi de masadan kalktığımızı ve hiçbir şey yapmadığımızı varsayalım.',
          en: 'Now let\'s assume we have left the desk and done nothing at all.',
        }), page,
        async () => { await page.clock.fastForward('20:00'); },
      );
      await expect(lock).toBeVisible();
      await shot(ctx, 'sahne-10-kilit-ekrani');
      await say(tx({
        tr: 'Ekran kilitlendi. Buradaki en kritik cümle şu satırda yazıyor.',
        en: 'The screen is locked. The most important sentence here is written on this line.',
      }));

      await spotlightNarrate(
        page.getByTestId('idle-still-listening'), ctx,
        tx({
          tr: 'Kilit yalnızca ekranı kapatır. Alarm akışı açık kalır ve alarm sesi çalmaya devam eder.',
          en: 'The lock only covers the screen. The alarm feed stays open and the alarm sound keeps playing.',
        }),
        tx({ tr: 'Dikkat', en: 'Note' }),
        'sahne-10-hala-dinliyor',
      );
      await say(tx({
        tr: 'Yani kilitliyken alarm kaçmaz. Bunu bilerek yazdık: sağır kalan bir alarm konsolu, bu ekranın yapabileceği en kötü şeydir.',
        en: 'So no alarm is missed while locked. We wrote this deliberately: an alarm console gone deaf is the worst thing this screen could do.',
      }));

      await spotlightNarrate(
        page.getByTestId('idle-password'), ctx,
        tx({ tr: 'Açmak için kendi parolanızı girersiniz.', en: 'To unlock, you enter your own password.' }),
        tx({ tr: 'Parola', en: 'Password' }),
      );
      await say(tx({
        tr: 'Dikkat: bu bir kilit, giriş ekranı değil. Buradan başka bir kullanıcıya geçemezsiniz.',
        en: 'Note: this is a lock, not the sign-in screen. You cannot switch to another user from here.',
      }));

      await narrateAndDo(
        ctx, tx({ tr: 'Kilidi açıyoruz.', en: 'We unlock.' }), page,
        async () => {
          await typeSlowly(page.getByTestId('idle-password'), DEMO_PASSWORD);
          await page.getByTestId('idle-unlock').click();
        },
      );
      await expect(lock).toBeHidden({ timeout: 15_000 });
      await expect(page.getByTestId('primary-nav')).toBeVisible();
      await pause(800);
    });

    // ── Kapanış ──────────────────────────────────────────────────────────────
    await test.step('Kapanış', async () => {
      await say(tx({
        tr: 'Modülü bitirdik. Artık ekranda nerede ne olduğunu biliyorsunuz.',
        en: 'We have finished the module. You now know where everything is on the screen.',
      }));
      await say(tx({
        tr: `Bu videodaki abone adları ve sinyal adları uydurmadır: ${cast.sides.firm} gerçek bir müşteri değildir.`,
        en: `The subscriber and signal names in this video are made up: ${cast.sides.firm} is not a real customer.`,
      }));
      await say(tx({
        tr: 'Bir soru bırakalım: ekranın canlı olduğunu nereden anlarsınız, izleme merkezinizin adı nerede yazar?',
        en: 'Here is a question to leave you with: how do you know the screen is live, and where is the name of your monitoring centre shown?',
      }));
      await say(tx({
        tr: 'Cevabı biliyorsanız bir sonraki modüle, alarm kuyruğuna geçebiliriz.',
        en: 'If you know the answer, we can move on to the next module: the alarm queue.',
      }));
      await pause(1200);
      await shot(ctx, 'sahne-11-kapanis');
    });
  });
});
