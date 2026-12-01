# Playwright Eğitim Seti — Başka Bir Web Projesine Kurulum Talimatı

Bu paket, Armikom Konsol (Armikom.Open.Vue) için kurulan **anlatımlı eğitim videosu
hattının** taşınabilir kopyasıdır. Hat şunu yapar: Playwright uygulamayı senaryoya göre
kullanır ve ekranı kaydeder, Google Cloud TTS cümleleri seslendirir, ffmpeg ikisini
birleştirir. Çıktı modül başına sesli bir MP4, bir `.srt` altyazı ve duruk görüntülerdir.

Talimat hem bir geliştiriciye hem de bir kodlama ajanına (Claude Code, Cursor) verilecek
biçimde yazıldı. Ajan için hazır istem §9'dadır.

---

## 1. Paketin içeriği

```
TALIMAT.md                         bu dosya
cekirdek/                          hedef projeye KOPYALANACAK dosyalar
  playwright.config.ts             video koşusunun ayarları (tek işçi, 25 dk sınır, dev sunucusu)
  playwright/
    tts-helpers.ts                 anlatım, altyazı, çerçeve, üç mod (realtime / capture / fast)
    module-harness.ts              kayıt bağlamı, dil/tema tohumlama, oturum, kapanış
    video-locale.ts                VIDEO_LOCALE, tx({ tr, en })
    tsconfig.json
    modul-00-sablon.spec.ts        boş modül şablonu (her yardımcıdan bir sahne)
    sync-diagnostic.spec.ts        ses–görüntü eşzamanı için 30 sn'lik tanı çekimi
    README.md                      hattın ayrıntılı kılavuzu (modlar, mimari, sorun giderme)
  scripts/
    narration-audio.mjs (+ .d.mts) TTS, süre ölçümü, uzatma matematiği, ffmpeg grafiği
    render-narration.mjs           "yakala + üret" hattının ikinci adımı (CLI)
    parallel-capture.sh            bütün modülleri paralel çekip üretir
  package-ek.json                  package.json'a eklenecek script ve bağımlılıklar
  gitignore-ek.txt                 .gitignore'a eklenecek satırlar
ornek-armikom/                     KOPYALANMAYACAK, örnek olarak okunacak dosyalar
  dokuman/EGITIM-AKISI.md          akış planı: modül sırası, sahneler, çekim ve yazım kuralları
  dokuman/EGITIM-TESTID-SOZLESMESI.md   modül başına data-testid sözleşmesi
  dokuman/EGITIM-HATA-SENARYOLARI.md    kapsam dışı bırakılan hata eğitimi
  dokuman/EGITIM-YONETICI-KAPSAMI.md    kapsam dışı bırakılan yönetici materyali
  dokuman/PLAYWRIGHT_TEST_IDS.md   kanca dizini
  playwright/modul-01, 03, 04      üç gerçek modül (giriş formu + sahte saat, uzun iş akışı, senaryolu olay)
  tts-ornek/tts-meta.json          bir modülün zaman çizelgesi çıktısı
```

**Bilerek dışarıda bırakılanlar:** üretilmiş videolar ve MP3 önbelleği (yeniden üretilir),
pazarlama spotu serisi ve YouTube yayın betikleri. Bu depo herkese açıktır: gerçek parola,
jeton ya da proje kimliği içermez; demo parolası ve GCP projesi yer tutucudur.

---

## 2. Ön koşullar

| Gereken | Ne için | Kontrol |
|---|---|---|
| Node 22 ya da üstü | betikler ESM, Playwright | `node -v` |
| `@playwright/test` + chromium | kayıt | `npx playwright install chromium` |
| `ffmpeg` ve `ffprobe` | uzatma, ses bindirme | `ffmpeg -version` |
| `gcloud` CLI, TTS API açık bir GCP projesi | seslendirme | `gcloud auth print-access-token` |

Önizleme (`video:preview`) ve `--dry-run` için gcloud gerekmez.

---

## 3. Hedef projenin sağlaması gereken üç şey

Hat bunlar olmadan çalışır ama materyal güvenilir olmaz. Önce bunları kurun.

**3.1 Belirlenimli demo verisi.** Her çekimde ekranda aynı kayıtlar, aynı sayılar olmalı.
İki yol var:

- *Uygulamanın kendi mock modu* (Armikom'daki yol): `vite --mode mock` süreç içi sahte
  istemciyi kurar. Veri uygulamayla birlikte yaşar, ayrı bakım istemez.
- *HTTP seviyesinde mock*: uygulamada mock modu yoksa `page.route()` ile yanıtları
  sabitleyin. Bunu `bootstrapModule` içinde, `context.newPage()` sonrasında kurun.

Canlı ya da paylaşılan bir ortama karşı çekim yapmayın: veri değişir, video bozulur.

**3.2 Kararlı kancalar (`data-testid`).** Seçiciler metne göre yazılmaz; arayüz çok
dilliyse metin seçici her dilde kırılır. Etkileşime giren her öğeye `data-testid` verin
ve listeyi `EGITIM-TESTID-SOZLESMESI.md` içinde tutun. Izgara satırlarını sıra
(`nth()`) ile değil kimlik (`data-row-id` benzeri) ile seçin.

**3.3 Filme alınmadan oturum açma.** İlk modül dışında giriş formu gösterilmez.
Armikom'da jeton doğrudan `localStorage`'a yazılıyor (`loginSilently`). Uygulamanız
çerez kullanıyorsa `context.addCookies()` ya da `storageState` kullanın.

---

## 4. Kurulum adımları

```bash
# 1. Dosyaları hedef projenin köküne kopyalayın (klasör yapısı aynen korunur)
cp -r cekirdek/playwright cekirdek/scripts cekirdek/playwright.config.ts <hedef-proje>/

# 2. package-ek.json içindeki script ve devDependencies'i package.json'a birleştirin
# 3. gitignore-ek.txt satırlarını .gitignore'a ekleyin
# 4. Bağımlılıklar
cd <hedef-proje> && npm install && npx playwright install chromium
```

Hedef projede zaten bir `playwright.config.ts` (e2e testleri) varsa bunu
`playwright.video.config.ts` adıyla koyun ve scriptlere `--config playwright.video.config.ts`
ekleyin. Video koşusu ile test koşusu aynı config'i paylaşmamalı: video tek işçiyle,
yeniden denemesiz ve 25 dakikalık sınırla koşar.

`scripts/` klasörünün yeri değişirse `tts-helpers.ts` içindeki
`../scripts/narration-audio.mjs` içe aktarımını da güncelleyin.

---

## 5. Uyarlanacak noktalar

Çekirdek dosyalar Armikom'a özgü birkaç sabit taşır. Aşağıdaki adları dosyada aratın.

| Dosya | Aranacak | Ne yapılacak |
|---|---|---|
| `playwright.config.ts` | `webServer.command`, `baseURL`, `url` | Kendi dev sunucusu komutunuz ve portunuz |
| `playwright.config.ts`, `module-harness.ts` | `timezoneId` | Kullanıcılarınızın saat dilimi. UTC bırakmayın: ekrandaki saat üretimdekiyle aynı görünmeli |
| `tts-helpers.ts` | `DEMO_USERNAME`, `DEMO_PASSWORD` | Demo kullanıcısı. Parola `DEMO_PASSWORD` ortam değişkeninden okunur; dosyaya gerçek parola yazmayın |
| `tts-helpers.ts` | `BASE_URL` | Varsayılan adres (`BASE_URL` ortam değişkeni ezer) |
| `tts-helpers.ts` | `LOCALE_KEY`, `THEME_KEY`, `TOKEN_KEY`, `REMEMBERED_USERNAME_KEY`, `SEARCH_RECENT_KEY`, `SIDE_DRAFT_KEY` | Uygulamanızın `localStorage` anahtarları. Olmayanları silin, init script'teki kullanımlarıyla birlikte |
| `module-harness.ts` | `loginViaForm` | Giriş formunun kancaları ve giriş sonrası açılan adres |
| `module-harness.ts` | `loginSilently` | Sessiz oturum (jeton biçimi, ilk ekranın adresi, hazır olduğunu gösteren kanca). `__resetMockAlarms` Armikom'a özgüdür, silin ya da kendi sıfırlamanızı koyun |
| `module-harness.ts` | `addInitScript` (tohumlama bloğu) | İlk boyamadan önce yazılacak durum: dil, tema, temizlenecek taslaklar |
| `module-harness.ts` | `DEMO_SCENARIO_KEY`, `demoScenario` | Armikom'un senaryolu telefon çağrısı. Benzer bir olay akışınız yoksa kaldırın |
| `module-harness.ts` | `FORCED_REAL_API_URL`, `forceRealApi`, `useMockApi` | Süreç içi mock'tan gerçek istemciye kaçış kapısı. HTTP mock kullanıyorsanız gereksiz, kaldırın |
| `module-harness.ts` | `RECORD_SIZE` | 1920×1080. Değiştirirseniz config'teki `viewport` ile aynı olmalı |
| `video-locale.ts` | `VIDEO_LOCALES`, `BROWSER_LOCALE`, `localizedModuleName` | Üretilecek diller. Tek dil yeterliyse `['tr']` bırakın; `tx()` yine çalışır |
| `narration-audio.mjs` | `TTS_VOICES` | Dil başına ses |
| `narration-audio.mjs` | `GCP_TTS_PROJECT` varsayılanı (`your-gcp-project`) | Kendi GCP projeniz, ya da her koşuda ortam değişkeniyle verin |
| `sync-diagnostic.spec.ts` | `primary-nav`, `user-menu-button`, `user-menu-theme-toggle` | Kendi uygulamanızda dört ayrı ekran durumu üreten dört adım |
| `modul-00-sablon.spec.ts` | `primary-nav`, `user-menu-button`, `search-input` | Yer tutucu kancalar |

Dokunulmaması gerekenler: `narrate`, `hold`, `planStretch`, `buildVideoFilter` ve
`bootstrapModule` içindeki saat hizalama bölümü (`__pw_clock_origin`, `__pw_real_now`).
Ses–görüntü eşzamanı bunlara dayanır.

---

## 6. İlk doğrulama: tanı çekimi

İçerik yazmadan önce hattın uçtan uca çalıştığını görün.

```bash
# 1. Sessiz önizleme: tarayıcı açılıyor, oturum açılıyor, kayıt çıkıyor mu?
FAST_MODE=0.3 npx playwright test playwright/sync-diagnostic.spec.ts

# 2. Yakala + üret
NARRATION_MODE=capture npx playwright test playwright/sync-diagnostic.spec.ts
node scripts/render-narration.mjs sync-diag --dry-run     # ses üretmeden zaman planı
node scripts/render-narration.mjs sync-diag               # sesli MP4
```

`playwright/videos/sync-diag/sync-diag-narrated.mp4` dosyasını izleyin. Her cümle
okunurken ekrandaki altyazı ve ekran durumu o cümleye ait olmalı. Kayma varsa
`README.md` > Sorun giderme tablosuna bakın.

---

## 7. İçerik üretim sırası

Sırayı atlamayın; spec yazmaya doğrudan başlamak en pahalı yoldur.

1. **Akış planını yazın** (`EGITIM-AKISI.md`). Örnek dosyanın yapısını izleyin:
   hedef kitle ve paketler, materyalin sözleşmesi (yalnızca mutlu yol), modül listesi,
   her modül için amaç / ön koşul / sahneler / kontrol sorusu, çekim kuralları.
   Modül sırası menü sırası değil, kullanıcının iş akışı sırasıdır.
2. **Kanca sözleşmesini çıkarın** (`EGITIM-TESTID-SOZLESMESI.md`): her modülün dokunduğu
   öğeler. Eksik `data-testid`'leri önce uygulamaya ekleyin.
3. **Demo verisini sabitleyin**: sahnelerin ihtiyaç duyduğu kayıtlar mock'ta var mı?
4. **Spec'i yazın**: `modul-00-sablon.spec.ts` kopyalanır, `modul-NN-ad.spec.ts` olur.
   Bir modül = bir test, sahneler `test.step`.
5. **Önizleyin**: `npm run video:preview -- playwright/modul-NN-ad.spec.ts`.
   Sahne sırası ve tıklamalar doğru mu? TTS harcanmaz.
6. **Yakalayın ve üretin**:
   `npm run video:capture -- playwright/modul-NN-ad.spec.ts` ardından
   `npm run video:render -- modul-NN`.
7. **İzleyin ve yineleyin.** Yalnızca cümle değiştiyse `video:render` yeter (tarayıcı
   açılmaz, yalnızca değişen cümlenin sesi üretilir). Tempo için `--gap <ms>`.
8. **İkinci dil**: `npm run video:capture:en -- ...` ve `npm run video:render -- modul-NN-en`.

---

## 8. Yazım ve çekim kuralları (özet)

Tam liste: `cekirdek/playwright/README.md` ve `ornek-armikom/dokuman/EGITIM-AKISI.md` §8.

- **Yalnızca mutlu yol.** Hata ve istisna senaryoları ayrı materyaldir.
- **Sessiz eylem yok.** Her tıklama, yazma ve sayfa geçişi ait olduğu cümlenin içinde
  yapılır: `hoverNarrateAndClick`, `narrateAndDo`, `narrateAndType`.
- **Koşullu sahne yok.** `if (await x.isVisible())` yazmayın; `expect(x).toBeVisible()`
  ile doğrulayın. Koşullu sahne videodan sessizce düşer, test yeşil kalır.
- **Sayı ve durum ekrandan okunur**, cümleye elle yazılmaz.
- **Metin seçici yok.** Yalnızca `getByTestId` ve kimlikle satır seçimi.
- **Bir cümle en çok ~220 karakter.** Uzunsa bölün.
- **Ekrandaki kelimeyi söyleyin.** Düğmenin adı arayüzde neyse anlatımda da odur.
- **Konuşma hızı 1.0.** Süre yetmiyorsa sahneyi uzatın, sesi hızlandırmayın.
- **`force: true` ile tıklama yok.** Bir katman tıklamayı engelliyorsa onu kamerada kapatın.
- Zamanla kaybolan öğeler (bildirim, geri sayım) `capture` modunda hâlâ ekrandadır;
  saniyenin kendisi konuysa o sahneyi gerçek zamanlı modda (`npm run video`) çekin.

---

## 9. Kodlama ajanına verilecek istem

Bu depoyu hedef projenin köküne `playwright-egitim-seti/` olarak klonlayın (ya da uzak
oturuma ikinci depo olarak ekleyin) ve ajana şunu verin. Kurulum bitince klasör silinir;
hedef projeye commit edilmez.

```
Bu projeye playwright-egitim-seti/ klasöründeki anlatımlı eğitim videosu hattını kur.
Önce playwright-egitim-seti/TALIMAT.md dosyasını baştan sona oku ve sırasıyla uygula.

1. Projeyi incele: çatı, dev sunucusu komutu ve portu, oturum açma biçimi (jeton mu,
   çerez mi), localStorage anahtarları, dil ve tema mekanizması, mevcut data-testid
   kullanımı, mock modu olup olmadığı. Bulduklarını kısaca raporla.
2. TALIMAT §3'teki üç ön koşuldan eksik olanı söyle ve nasıl kapatacağını öner.
   Uygulama koduna dokunmadan önce onayımı al.
3. cekirdek/ dosyalarını TALIMAT §4'e göre kopyala, §5 tablosundaki her satırı bu
   projeye uyarla. Armikom'a özgü olup burada karşılığı olmayan parçaları kaldır.
4. sync-diagnostic.spec.ts dosyasını bu uygulamanın dört ekran durumuna göre yeniden
   yaz ve TALIMAT §6'daki önizleme adımını çalıştır. Çıktıyı göster.
5. ornek-armikom/dokuman/EGITIM-AKISI.md yapısını örnek alarak bu ürün için bir akış
   planı taslağı yaz: hedef kitle, modül listesi, her modülün sahneleri. Spec yazmaya
   ben planı onayladıktan sonra başla.

Kurallar: ornek-armikom/ altındaki dosyaları projeye kopyalama, yalnızca örnek olarak
oku. Depoya parola ya da jeton yazma. Canlı ortama karşı çekim yapma.
```

---

## 10. Sık kullanılan komutlar

```bash
npm run video:preview -- playwright/modul-01-ad.spec.ts    # sessiz önizleme
npm run video:capture -- playwright/modul-01-ad.spec.ts    # ham kayıt + capture.json
npm run video:render  -- modul-01                          # sesli MP4 + .srt
npm run video:render  -- modul-01 --dry-run                # zaman planı, ses üretmez
npm run video:render  -- modul-01 --gap 400                # cümle arası 400 ms
npm run video:render  -- --all                             # yakalanmış bütün modüller
bash scripts/parallel-capture.sh 6                         # hepsini paralel çek + üret
rm playwright/tts/modul-01/*.mp3                           # ses ya da dil değişince önbelleği sil
```

Çıktılar: `playwright/videos/<modul>/<modul>-narrated.mp4`, `<modul>.srt`,
`playwright/tts/<modul>/tts-meta.json`, `playwright/screenshots/<modul>/*.png`.
