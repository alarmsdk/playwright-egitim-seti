# Anlatımlı Video Üretimi

> Playwright spec'lerinin Armikom Konsol eğitim videolarını nasıl ürettiği.
> **Aynı hat pazarlama spotlarını da üretir:** [`../pazarlama/README.md`](../pazarlama/README.md).
> Burada anlatılan her şey (modlar, yakala + üret, yardımcılar, önbellek) ikisi için de geçerlidir.
> Modül içerikleri ve pedagojik kurallar: [`../EGITIM-AKISI.md`](../EGITIM-AKISI.md).
> Kanca listesi: [`../EGITIM-TESTID-SOZLESMESI.md`](../EGITIM-TESTID-SOZLESMESI.md) ·
> [`../docs/PLAYWRIGHT_TEST_IDS.md`](../docs/PLAYWRIGHT_TEST_IDS.md).

---

## Hızlı başlangıç

```bash
# 1. Bağımlılıklar (bir kez)
npm install
npx playwright install chromium

# 2. Modülü çek ve seslendir — dev sunucusunu playwright.config.ts kendisi başlatır
npm run video:capture -- playwright/modul-01-ekran-anatomisi.spec.ts   # ~1 dk, sessiz
npm run video:render -- modul-01                                      # ~1 dk, sesli MP4
```

Çıktı:

```
playwright/videos/modul-01/modul-01-narrated.mp4   ← seslendirilmiş video
playwright/videos/modul-01/modul-01.srt           ← altyazı (zaman çizelgesinden)
playwright/tts/modul-01/tts-meta.json             ← zaman çizelgesi
playwright/tts/modul-01/capture.json              ← yakalama koşusunun ham damgaları
playwright/tts/modul-01/*.mp3                     ← önbelleğe alınmış TTS sesleri
playwright/screenshots/modul-01/*.png             ← sahne başına duruk görüntüler
```

**TTS kotası harcamadan** önizleme:

```bash
npm run video:preview -- playwright/modul-01-ekran-anatomisi.spec.ts   # FAST_MODE=0.3
```

`FAST_MODE` sessiz `modul-01-preview.mp4` ve `tts-meta.fast.json` yazar; `-narrated.mp4`,
`.srt` ve `tts-meta.json` dosyalarına **hiç dokunmaz**. Hızlı bir önizleme, bitmiş bir
videoyu bozamaz.

---

## Üç mod: hangisi ne zaman

| Mod | Komut | Süre (Modül 3) | Ne üretir |
|---|---|---|---|
| **yakala + üret** | `npm run video:capture` → `npm run video:render` | ~3 dk + ~1 dk | `-narrated.mp4`, `.srt`, `tts-meta.json` |
| gerçek zamanlı | `npm run video` | ~15 dk | aynı çıktılar, tek adımda |
| hızlı önizleme | `npm run video:preview` | ~2 dk | sessiz `-preview.mp4` |

**Varsayılan iş akışı yakala + üret'tir.** Gerçek zamanlı mod kaldırılmadı — tek komutla
sonuç isteyen ya da uzatma matematiğine güvenmek istemeyen bir koşu için duruyor.

---

## Yakala + üret: çekim neden sesi beklemesin

Gerçek zamanlı çekimde tarayıcı her cümlenin bitmesini bekler. Modül 3 on beş dakikalık
bir video, yani çekim de on beş dakika sürer — ve senaryoda tek kelime değiştirdiğinizde
o on beş dakikayı yeniden ödersiniz.

Oysa **bir cümle okunurken ekran zaten duruyor.** Beklemenin videoya kattığı tek şey aynı
karenin tekrarıdır. O hâlde:

```
1) yakala   Sahne arayüzün kendi hızında oynanır. Hiç TTS çağrılmaz, hiçbir cümle
            beklenmez. Her anlatımın kayıttaki yeri capture.json'a yazılır:
              at_ms   — cümlenin başlaması gereken an
              hold_ms — eylemin bittiği, ekranın durduğu an

2) üret     Sesler sentezlenir (ya da önbellekten gelir), her cümlenin süresi ölçülür ve
            ham kayıt hold_ms noktalarına donmuş kare eklenerek uzatılır:

              f(i) = max(0, süre(i) + boşluk − (at(i+1) − at(i)))

            Sonra sesler kendi ofsetlerine bindirilir. Tek ffmpeg geçişi.
```

Dondurma **eylemden sonraya** düşer, cümlenin başına değil. İzleyici tıklamayı cümlenin
ilk saniyesinde görür, kalan cümleyi sonucun üstünde dinler.

### Bunun asıl kazancı: yineleme

| Değişen | Yeniden koşulacak | Süre |
|---|---|---|
| Yalnızca anlatım cümlesi | `video:render` | ~1 dk (yalnızca değişen cümlenin sesi üretilir) |
| Cümleler arası tempo (`--gap`) | `video:render` | ~1 dk, TTS'e hiç gidilmez |
| Sahne, tıklama sırası, ekran | `video:capture` + `video:render` | ~4 dk |
| Ses ya da dil | `rm playwright/tts/<modul>/*.mp3` + `video:render` | TTS süresi |

```bash
# Zaman planını ses üretmeden gör — pacing'i buradan ayarlayın
npm run video:render -- modul-01 --dry-run

# Cümle arasını 250 ms yerine 400 ms yap, videoyu yeniden üret (yeni TTS yok)
npm run video:render -- modul-01 --gap 400

# Yakalanmış her modülü üret
npm run video:render -- --all
```

`--dry-run` her cümlenin çıktı videosundaki yerini, süresini ve ne kadar donmuş kare
eklendiğini listeler; `[akış]` yazan satırlar ekranın gerçekten hareket ettiği,
dondurmaya gerek kalmayan yerlerdir.

### Anlatımsız baş ve son kırpılır

Kayıt **sayfayla** başlar, ilk cümleyle değil. Arada Vite'ın ilk derlemesi, sessiz oturum
açma ve ilk veri yüklemesi var — ölçülen bir Modül 2 koşusunda **kırk beş saniye**.
Kesilmezse üç dakikalık bir video ilk dörtte birini boş ekranla geçirirdi.

`video:render` ilk cümlenin 800 ms öncesine kadarki her şeyi atar, sondaki sessiz kuyruğu
da `--tail` payına indirir. Konsolda ne kadar kesildiği yazar:

```
kırpma    : baştan 00:45, sondan 00:00 (toplam −00:45)
```

`--pre-roll <ms>` payı değiştirir, `--no-trim` kırpmayı tamamen kapatır.
Bütün seçenekler: `node scripts/render-narration.mjs --help`.

### Zamanla kaybolan öğeler artık kaybolmuyor

Yakalama koşusu gerçek zamanlıdan beş kat hızlı. Kendiliğinden kapanan her şey — gelen
arama kartı (kırk beş saniye), bildirim şeritleri, geçici rozetler — sahne oraya
vardığında **hâlâ ekranda** oluyor.

Ölçülen örnek: Modül 4'te gelen arama kartı, görüşme panelindeki "özeti ekle" düğmesinin
üstünü kapatıyor ve tıklama kartın başlığına iniyor
(`<div data-testid="incoming-call-stack"> … subtree intercepts pointer events`).
Gerçek zamanlı çekimde görünmez, çünkü sahne oraya kart kapandıktan sonra varıyor.

**Çözüm: bekleme değil, kamerada kapatma.** Katmanı ait olduğu cümlenin altında kapatın;
hem sorun kalkar hem sahne dürüst kalır:

```ts
await narrateAndDo(
  ctx, 'Kırk beş saniye sonra kendiliğinden kapanır. Aynı anda en fazla dört arama görünür.', page,
  async () => {
    await page.getByTestId('dismiss-call').first().click();
    await expect(page.getByTestId('incoming-call-stack')).toHaveCount(0);
  },
);
```

`force: true` ile tıklamak **yanlış çözümdür**: tıklama görünürde kartın üstüne iner ve
video, olmayan bir etkileşimi göstermiş olur.

**Aynı sebeple tam sayfa yükleme sınırları da açığa çıkar.** Dil değiştirmek
`window.location.reload()` çağırıyor ve yeni kültür paketi Vite'tan ilk kez isteniyor;
ölçülen sürede bu on saniyeyi geçiyor. Gerçek zamanlı çekimde cümlenin süresi boşluğu
örtüyordu, `capture` modunda doğrulama doğrudan sınıra düşüyor. Bu birkaç noktada
doğrulamaya açık bir süre verilir:

```ts
await expect(page.getByTestId('primary-nav')).toBeVisible({ timeout: 45_000 });
```

### Bedeli

Donmuş kare boyunca ekrandaki saat de durur. Video, çekildiği gerçek süreden uzun olduğu
için arayüzdeki saniyeler videodakinden yavaş akar. Eğitim materyalinde görünmez — ama
saniyenin kendisi konu olan bir sahne çekecekseniz (geri sayım, canlı sayaç) o sahneyi
gerçek zamanlı modda çekin.

---

## Ön koşullar

| Bağımlılık | Ne için | Kontrol |
|---|---|---|
| Vite dev sunucusu | Konsolun kendisi | `npm run dev:mock` → :5173 |
| `@armikom/api-client` | `file:../armikom-sdk-typescript` — `npm install` bunu ister | `ls ../armikom-sdk-typescript` |
| `gcloud` CLI | Google Cloud TTS kimliği | `gcloud auth print-access-token` |
| Node ≥ 22 | `scripts/narration-audio.mjs` iki taraftan da içe aktarılır | `node -v` |

> Tarayıcı imajın kendi yolunda duruyorsa (konteyner, CI) `PLAYWRIGHT_CHROMIUM_PATH` ile
> geçin: `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run video:capture -- …`.
> Değişken verilmezse Playwright her zamanki gibi kendi indirdiği tarayıcıyı kullanır.
| `ffmpeg` / `ffprobe` | Ses birleştirme ve video muxlama | `ffmpeg -version` |
| `@playwright/test` + chromium | Tarayıcı otomasyonu ve kayıt | `npx playwright install chromium` |
| GCP projesi `your-gcp-project` | TTS kotası | `GCP_TTS_PROJECT` ile değiştirilebilir |

> **API sunucusu ve PostgreSQL gerekmez.** `playwright.config.ts` dev sunucusunu
> `--mode mock` ile başlatır; `VITE_API_URL=mock` konsolu süreç içi mock istemciye
> bağlar (`src/composables/useArmikomClient.ts` → `createMockArmikomClient`).

---

## Mock modu: kazandırdığı ve kısıtladığı

Voice materyalinde ekranlar `fixtures/setup-mocks.ts` ile, HTTP seviyesinde besleniyordu.
Burada buna gerek yok: konsolun kendi mock istemcisi var.

**Kazanç:** mock veri uygulamayla birlikte yaşar, ayrıca bakım istemez, ve ekrandaki
sayı ile anlatımdaki sayı hiç ayrışmaz.

**Kısıt:** mock istemci **süreç içidir, HTTP'ye hiç çıkmaz.** Yani Playwright'ın
yakalayacağı bir istek yoktur. Bir senaryoyu (kesilmiş liste, başkasının kilidi, 401,
çevrimdışı) ekranda üretmek istiyorsanız karşılığı **mock'un kendisinde** olmalı.
Mutlu yol modülleri için gerekli olan her şey bugün mock'ta var (kadro, sekiz satırlık
kuyruk, senaryolu çağrı); hata eğitiminin ihtiyaç listesi
[`../EGITIM-HATA-SENARYOLARI.md`](../EGITIM-HATA-SENARYOLARI.md) §2'de.

**Mock durumludur:** tamamlanan, ertelenen ve engellenen alarm kuyruktan gerçekten düşer;
yarım bırakılan işlem notu gerçekten saklanır. Yani "alarm kapandı" derken ekranda satır
durmaz. Aynı sebeple modüller **birbirinin durumunu miras almaz**: her spec kendi tarayıcı
bağlamıyla, kuyruğun ilk hâliyle başlar.

### Kaçış kapısı: `forceRealApi`

`useArmikomClient`, `window.__APP_CONFIG__.apiUrl` değerini `VITE_API_URL`'den **önce**
okur. `module-harness.ts` bunu kullanıyor: `forceRealApi(page)` + `page.reload()` sonrası
konsol gerçek SDK istemcisini kurar, istekler HTTP'ye çıkar ve `page.route` ile yanıt
uydurulabilir hâle gelir. `useMockApi(page)` geri döndürür.

Mutlu yol modüllerinin hiçbiri buna ihtiyaç duymuyor; kapı hata eğitimi için duruyor —
mock istemci her parolayı kabul ettiği için 401'i başka türlü üretmenin yolu yok.

---

## Bir spec'in anatomisi

Her modül aynı üç parçadan oluşur. İskele `module-harness.ts`, anlatım `tts-helpers.ts`;
spec'in kendisinde yalnızca sahneler durur.

```typescript
const ctx = createNarrationContext('modul-01');

test.describe('Modül 1 — …', () => {
  let context: BrowserContext;
  let page: Page;

  const say = async (text: string, extraMs = 700) => {
    const dur = await narrateRaw(ctx, text, page);
    await pause(dur + extraMs);
  };

  test.beforeAll(async ({ browser }) => {
    ({ context, page } = await bootstrapModule(browser, ctx, { login: 'form' }));
  });

  test.afterAll(async () => {
    await finishModule(ctx, page, context);   // meta + .srt + mux
  });

  // Modül başına tek test; sahneler test.step. Bozulan bir sahne kalanını durdurur —
  // doğru cümlenin yanlış ekranın üstünde okunmasındansa.
  test('Modül 1 — …', async () => {
    await test.step('Sahne 1 — …', async () => { /* … */ });
  });
});
```

### Anlatım yardımcıları

| Yardımcı | Ne için |
|---|---|
| `say(text)` (spec içinde) | düz anlatım; cümle bitene kadar bekler |
| `spotlightNarrate(locator, ctx, text, label?, shot?)` | "şuraya bakın" — kırmızı çerçeve, tıklama yok |
| `hoverNarrateAndClick(locator, ctx, text)` | çerçevele → imleci götür → **anlatmaya başla → tıkla** |
| `narrateAndDo(ctx, text, page, fn)` | anlatmaya başla, sonra eylemi yap (çift tıklama, `goto`, klavye) |
| `narrateAndType(locator, ctx, text, value)` | anlatırken yazar; alan cümlenin altında dolar |
| `typeSlowly(locator, value)` | alanı görünür biçimde doldurur, ışınlamaz |
| `shot(ctx, 'sahne-01-ad')` | `playwright/screenshots/<modul>/` altına duruk görüntü |
| `nativeDialogNotice(page, text)` | kayda düşmeyen `confirm()` kutusunun temsilî karşılığı |

### Önce göster, sonra anlat değil — **aynı anda**

Bu materyalin ilk sürümünde eylem cümlenin **sonunda** yapılıyordu: "Notlar sekmesi: bu
aboneye özel uyarılar" cümlesi bitiyor, sonra sekmeye tıklanıyordu. İzleyici önce
dinliyor, sonra görüyordu — ve cümle boyunca ekranda hiçbir şey olmuyordu.

Artık eylem cümlenin **başında** iner (`ACTION_LEAD_MS`, varsayılan 450 ms): ilk birkaç
kelime kulağa girer, hareket onun üstüne biner, cümlenin geri kalanı sonucun üstünde
okunur. `hoverNarrateAndClick`, `narrateAndDo` ve `narrateAndType` üçü de bunu yapar.

**Kural: sessiz eylem yazmayın.** Bir `dblclick()`, bir `page.reload()`, bir açılır liste
seçimi cümleler arasında sessizce durursa izleyici ekranın kendi kendine değiştiğini
görür. Eylemi ait olduğu cümlenin `narrateAndDo` gövdesine koyun.

### Tempo sabitleri

Hepsi `playwright/tts-helpers.ts` içinde ve ortam değişkeniyle geçilebilir:

| Sabit | Varsayılan | Ne yapar |
|---|---|---|
| `NARRATION_GAP_MS` | 250 | iki cümle arası sessizlik (eskiden 700 + 250) |
| `ACTION_LEAD_MS` | 450 | cümle başladıktan ne kadar sonra tıklama iner |
| `ACTION_SETTLE_MS` | 350 | tıklamadan sonra arayüzün tepkisine bırakılan pay |
| `PAINT_SETTLE_MS` | 150 | altyazı/çerçevenin karede görünmesi için beklenen süre |
| `CAPTURE_PAUSE_MS` | 800 | `capture` modunda tek bir `pause()` üst sınırı |

`capture` modunda `NARRATION_GAP_MS` çekime hiç girmez — son işlemde uygulanır. Yani
tempo, **yeniden çekmeden** `video:render -- --gap <ms>` ile ayarlanabilir.

### Materyali dürüst tutan kurallar

- **Sahnenin etrafına `if (isVisible())` koyma.** Veri mock'tan geliyor ve belirlenimli;
  `expect(...).toBeVisible()` ile doğrula. Koşullu bir sahne videodan sessizce düşer,
  test yeşil kalır.
- **Ekranda görünen sayı ve durum anlatımdan değil, ekrandan gelmeli.** Modül 1'in
  canlılık sahnesi bunu yapıyor: rozetin metnini okuyup cümleye o metni koyuyor.
- **Metne göre seçici kullanma.** Konsol altı dilde. `getByTestId` tek çalışan strateji.
- **Izgara satırını `data-row-id` ile seç**, sıraya göre `nth()` ile değil:
  ```ts
  const row = (page, id) => page.locator(`[data-row-id="${id}"]`);
  await row(page, 'a1').dblclick();
  ```
  Mock'ta alarm yaşları yükleme anına göre hesaplanır; sıralama değişebilir, kimlik değişmez.
- Tek `narrate()` çağrısı ~220 karakteri geçmesin; geçerse konsolda uyarı çıkar.
- **Kancayı kaynaktan doğrula.** `docs/PLAYWRIGHT_TEST_IDS.md` yardımcı bir dizindir;
  sözleşme kaynak kod ve `EGITIM-TESTID-SOZLESMESI.md`'dir. Şüphe varsa
  `grep -rn 'data-testid' src` çalıştır.

---

## Mimari

```
Dosyalar
    playwright/tts-helpers.ts       modlar, altyazı, çerçeve, anlatım yardımcıları
    playwright/module-harness.ts    kayıt bağlamı, tohumlama, oturum, kapanış
    scripts/narration-audio.mjs     TTS + süre ölçümü + uzatma matematiği + ffmpeg grafiği
    scripts/render-narration.mjs    son işlem CLI'si (yakala + üret hattının ikinci adımı)

`narration-audio.mjs` düz JavaScript'tir, çünkü hem Playwright (TypeScript) hem de
Node CLI onu içe aktarır; tipleri yanındaki `narration-audio.d.mts` taşır. Tek kaynak
olması şart: iki hat aynı metinden aynı videoyu üretmeli.
```

```
narrate("metin")
    │
    ├─ console.log("[zaman] metin")  +  ekran altyazısı
    │
    ├─ SHA-256(metin) → hash   (önbellek anahtarı **yalnızca metindir**)
    │
    ├─ realtime → MP3 hazırla (önbellek ya da TTS API), süreyi ffprobe ile ölç
    │  capture  → hiç ses yok; süre son işlemde ölçülecek
    │  fast     → süre metin uzunluğundan tahmin edilir
    │
    ├─ PAINT_SETTLE_MS bekle → altyazı karede görünsün
    ├─ timeline[] ← { hash, text, file, duration_ms, timestamp_ms, hold_ms }
    └─ süreyi döndür (capture'da 0: çağıran beklemez)

hold(ctx)   ← "ekran buradan itibaren duruyor"; eylemden **sonra** çağrılır.
              capture modunda dondurma tam bu noktaya eklenir.

finishModule
    ├─ realtime → tts-meta.json + .srt + ffmpeg (uzatma yok, yalnızca mux)
    ├─ fast     → tts-meta.fast.json + sessiz -preview.mp4
    └─ capture  → tts-meta.capture.json + capture.json; **hiçbir şey kodlanmaz**

scripts/render-narration.mjs <modul>
    ├─ capture.json + TTS önbelleği okunur, eksik sesler sentezlenir
    ├─ planStretch  → dondurma noktaları ve çıktı zaman damgaları
    ├─ .srt (çıktı zamanlarıyla) + tts-meta.json yazılır
    └─ tek ffmpeg geçişi:
         [0:v]setpts='(T + Σ if(T≥hold_i, f_i, 0))/TB',fps=30   → boşluk açılır
                                                                  fps son kareyi çoğaltır
         [n:a]adelay=start_i:all=1 … amix                       → sesler yerine oturur
```

`setpts`+`fps` bilerek seçildi: `split`+`trim`+`concat` ile kurulan aynı grafik altmış
dallı olur ve 1080p'de belleği yer. Bu ikili tek geçişte, akış hâlinde çalışır.

`bootstrapModule` önce eski `.webm` dosyalarını siler ve anlatım saatini **sayfa
oluşturulduğu anda** başlatır (kayıt sayfayla başlar, bağlamla değil), böylece ses
ofsetleri görüntüyle hizalanır.

---

## Çekim ortamı

`playwright.config.ts` ve `module-harness.ts` şunları sabitler:

| Ayar | Değer | Nerede |
|---|---|---|
| Görüntü | 1920×1080 | `RECORD_SIZE` |
| Saat dilimi | `Europe/Istanbul` | config + context |
| Arayüz dili | `armikom:locale` = `VIDEO_LOCALE` (varsayılan `tr`) | init script |
| Tema | `armikom-theme` = `light` | init script |
| Taslak/geçmiş | temizlenir | init script |
| Demo senaryosu | `armikom.demo-scenario` (varsayılan kapalı) | init script · `demoScenario` |

> **Saat dilimi isteğe bağlı değildir.** Pitfall 13: sunucu ofset taşımayan zaman damgası
> döndürüyor, `utcTimestamps.ts` onarıyor, ve `TZ=UTC` altında hata sıfır. UTC'de çekilen
> bir video, üretimde olmayan doğru bir saat gösterir.

Dil ve tema **koşu başına bir kez** tohumlanır (nöbetçi kayıt `sessionStorage`'da).
Sebebi: dil değiştirmek `window.location.reload()` çağırıyor (`stores/i18n.ts` →
`loadBundle`). Her yüklemede yeniden tohumlasaydık Modül 1'in dil ve tema sahneleri
kullanıcının az önce yaptığı seçimi geri alırdı.

### Sahte saat

`bootstrapModule(..., { fakeClock: true })` `page.clock` kurar ve hemen `resume()` eder —
modül gerçek zamanda akar. İleri sarma sahnenin işidir:

```ts
await page.clock.fastForward('15:05');   // boşta uyarısı
```

Modül 1'in boşta kilidi sahnesi bunun için var: mock yapılandırmasında
`idleWarningMinutes: 15` ve bir video on beş dakika bekleyemez.

---

## Modüller

Materyal **mutlu yol** planına göre kurulu: operatör eğitimi 11 modül. Hata senaryoları
([`../EGITIM-HATA-SENARYOLARI.md`](../EGITIM-HATA-SENARYOLARI.md)) ve merkez yönetimi
([`../EGITIM-YONETICI-KAPSAMI.md`](../EGITIM-YONETICI-KAPSAMI.md)) ayrı materyallerde.

| Modül | Spec | Durum |
|---|---|---|
| 1 — Ekran anatomisi ve oturum | `modul-01-ekran-anatomisi.spec.ts` | ✅ yazıldı |
| 2 — Alarm kuyruğunu okumak | `modul-02-alarm-kuyrugu.spec.ts` | ✅ yazıldı |
| 3 — Bir alarmı baştan sona işlemek | `modul-03-alarm-isleme.spec.ts` | ✅ yazıldı |
| 4 — Telefon | `modul-04-telefon.spec.ts` | ✅ yazıldı |
| 5 — Sinyaller | `modul-05-sinyaller.spec.ts` | ✅ yazıldı |
| 6 — Toplu işlemler | `modul-06-toplu-islemler.spec.ts` | ✅ yazıldı |
| 7 — Ertele, engelle, kayıt defterleri | `modul-07-kayit-defterleri.spec.ts` | ✅ yazıldı |
| 8 — Servis ve teknik çalışma | `modul-08-servis.spec.ts` | ✅ yazıldı |
| 9 — Aboneler | `modul-09-aboneler.spec.ts` | ✅ yazıldı |
| 10 — Yeni abone ve tatil | `modul-10-yeni-abone.spec.ts` | ✅ yazıldı |
| 11 — Rehber | `modul-11-rehber.spec.ts` | ✅ yazıldı |

Raporlar ve yönetim ekranları operatör materyalinde değil; kaydı
[`../EGITIM-YONETICI-KAPSAMI.md`](../EGITIM-YONETICI-KAPSAMI.md).

**On bir modülün spec'i de yazıldı.** Bölüm A (Modül 1–5) bir operatörü vardiyaya
çıkarmaya yeter; Modül 6–8 kıdemli operatör, 9–11 abone yöneticisi paketidir.

---

## Demo verisi ve senaryolu çağrı

Mock'un döndürdüğü **her insan-okunur dize** tek dosyadan gelir:
[`../src/composables/mockDemo.ts`](../src/composables/mockDemo.ts). Kültür başına bir
kadro tutar, yani `locale` parametresini değiştirdiğinizde **ekran da demo verisi de**
o dile döner.

Spec'te ad yazmayın, kadrodan okuyun:

```ts
import { demoContentFor } from '../src/composables/mockDemo';

const LOCALE = 'tr';
const cast = demoContentFor(LOCALE);

await say(`Birinci sırada ${cast.people.contact1} var.`);
```

Gelen arama kartı ve görüşme paneli sunucu akışından gelen olaylarla doğar; durağan mock
veri ikisini de gösteremez. Bunun için mock'ta **kapalı gelen** bir betik var:

```ts
await bootstrapModule(browser, ctx, { demoScenario: true });
```

Açıkken akış, bağlantıdan ~6 sn sonra bir kez telefon çaldırır (`pbx-ringing`), ardından
görüşmeyi satır satır panele düşürür ve sonunda öneri kartı ile özeti üretir (~45 sn).
Yalnızca Modül 4 açar — başka modülde sahnenin ortasında telefon çalmasın.

---

## Çok dilli üretim

**Türkçe ve İngilizce** üretiliyor. Dil tek bir ortam değişkenidir, `VIDEO_LOCALE`
(varsayılan `tr`; bkz. [`video-locale.ts`](video-locale.ts)):

```bash
# İngilizce çek + seslendir (çıktı: playwright/videos/modul-01-en/)
npm run video:capture:en -- playwright/modul-01-ekran-anatomisi.spec.ts
npm run video:render -- modul-01-en

# Bütün seriyi İngilizce çekmek (6 paralel iş)
VIDEO_LOCALE=en bash scripts/parallel-capture.sh 6
npm run video:render -- --all        # tr ve en modüllerini birlikte üretir
```

Bu tek değişken dört şeyi birden çevirir:

| Ne | Nasıl |
|---|---|
| Ekran metni ve **demo verisi** | `armikom:locale` tohumlanır; `mockDemo.ts` kadrosu o dilde gelir |
| Anlatım, çerçeve etiketi, alana yazılan değer | spec'teki her metin `tx({ tr, en })` |
| Ses | `capture.json` → `locale` → `TTS_VOICES` (`en-US-Chirp3-HD-Kore`) |
| Çıktı klasörü | `modul-01` (tr, eski yolu değişmez) · `modul-01-en` |

`tx()` her dili zorunlu kılar: bir cümlenin İngilizcesi unutulursa spec derlenmez.
Yeni bir dil eklemek: `VIDEO_LOCALES`'e ekle, `TTS_VOICES`'e sesini yaz, derleyicinin
gösterdiği her `tx()` çağrısını doldur.

Anlatımda ekrandaki kelimeyi kullanın — İngilizcede de. Düğme adı `en.ts`'te ne
yazıyorsa ("My Capabilities", "Stay signed in") anlatım onu söyler.

Dil sahnesi (Modül 1) izleyicinin zaten okuduğu dile geçemez: Türkçe çekim İngilizceye,
İngilizce çekim Almancaya geçip geri döner.

Senaryolu demo çağrısı (Modül 4) Türkçe ve İngilizce yazıldı; diğer kültürler
İngilizce betiği kullanır.

`az` için karar gerekiyor: Google Cloud TTS'te Azerbaycan Türkçesi sesi yok.
Bkz. Knowledgebase → `Marketing/Armikom Open Vue/05-Video-Scripts.tr.md` §7.1.

---

## TTS yapılandırması

| Ayar | Değer | Değiştirmek için |
|---|---|---|
| Ses | `tr-TR-Chirp3-HD-Kore` · `en-US-Chirp3-HD-Kore` | `TTS_VOICE` (her dili ezer) |
| Dil | `tr-TR` · `en-US` | `TTS_LANG` |
| Kodlama | MP3, konuşma hızı 1.0 | — |
| GCP projesi | `your-gcp-project` | `GCP_TTS_PROJECT` |
| Kimlik | `gcloud auth print-access-token` | 45 dakikada bir ve 401 sonrası yenilenir |

Türkçe Chirp3-HD sesleri: `Kore` (k, varsayılan), `Charon` (e, daha derin),
`Puck` (e, sohbet tonu), `Achernar` (k, biraz daha hızlı).

Ses değiştirmek **önbelleği temizlemeyi gerektirir**, çünkü önbellek anahtarı yalnızca
metindir:

```bash
rm playwright/tts/modul-01/*.mp3
TTS_VOICE=tr-TR-Chirp3-HD-Charon npm run video -- playwright/modul-01-ekran-anatomisi.spec.ts
```

**Konuşma hızını 1.0'ın üstüne çıkarmayın.** Sahneyi uzatın. Aceleci seslendirme,
makine üretimi videonun en tanınır işaretidir.

---

## Önbellek

TTS dosyaları metinlerinin SHA-256 özetiyle önbelleğe alınır:

- Bir cümleyi değiştirin → yeni özet → tek yeni MP3, gerisi yeniden kullanılır.
- Kullanılmayan eski MP3'ler zararsızca birikir; tam yeniden üretim için klasörü silin.
- `prepareModuleDirs` her koşuda eski `.webm` kayıtlarını siler, TTS önbelleğini **asla**.

MP3'ler sürümlenmez (`.gitignore`), `tts-meta.json` sürümlenir: zaman çizelgesi altyazının
ve çeviri işinin kaynağıdır, sesler ise yeniden üretilebilir.

---

## Sorun giderme

| Sorun | Çözüm |
|---|---|
| `TTS API hatası (403)` | `gcloud auth login`; `your-gcp-project` projesinde TTS API açık olmalı |
| `gcloud auth print-access-token` çalışmıyor | `gcloud auth application-default login` |
| Uzun koşu ortada 401 ile ölüyor | Zaten ele alınıyor: jeton 401'de ve 45 dakikada bir yenilenir |
| `npm install` `@armikom/api-client` bulamıyor | SDK `file:../armikom-sdk-typescript` — depoyu yan yana klonlayın |
| Dev sunucusu 5173'te değil | `BASE_URL` ortam değişkeniyle geçin |
| Sessiz `-narrated.mp4` | `FAST_MODE` ile koştunuz. Önizleme çıktısı `-preview.mp4`; onsuz tekrar koşun |
| `capture.json` yok | `video:capture` koşusu yapılmadı ya da başka modülü çektiniz |
| `ham kayıt (.webm) bulunamadı` | Yakalama koşusundan sonra `video:capture` bir kez daha koştu ve `.webm`'i sildi. Yakala → üret'i ardışık koşun |
| Uzatılmış videoda ses geç başlıyor | `hold_ms` eylemden önce işaretlenmiş olabilir; `--dry-run` ile plana bakın |
| Donmuş karede altyazı yok | `PAINT_SETTLE_MS` düşük. Yavaş makinede 250–300 ms deneyin |
| `capture` modunda tıklama başka öğeye iniyor | Zamanla kaybolan bir katman hâlâ ekranda. Aşağıya bakın |
| Ses görüntüden kayıyor | Saat kayıtla başlar (`bootstrapModule`) — o dönmeden anlatım yapmayın |
| Test zaman aşımı | Modüller tek uzun test; sınır `playwright.config.ts`'te 25 dk |
| Öğe bulunamadı | Kancayı **kaynaktan** doğrulayın; dokümanda küçük harfle yazılmış olabilir |

---

## Bakım

`data-testid` bu depoda **iki tüketiciye** hizmet ediyor: birim testleri ve videolar.
İkincisi sessizce bozulur — test yeşil kalırken kare yanlış olur.

Bir bileşeni yeniden düzenlerken kancayı taşıdıysanız bu klasörde arattırın ve düşen
spec'i düzeltin. Ayrıntı: [`../EGITIM-TESTID-SOZLESMESI.md`](../EGITIM-TESTID-SOZLESMESI.md) §15.
