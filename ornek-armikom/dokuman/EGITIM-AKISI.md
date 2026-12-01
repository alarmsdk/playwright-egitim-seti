# Armikom Konsol — Eğitim Materyali Akış Planı

> **Bu doküman eğitim materyalinin kendisi değil, onu üretirken izleyeceğin akıştır.**
> Modül sırası, her modülde neyin hangi sırayla gösterileceği, çekim kuralları, çok dilli
> üretim parametreleri ve materyal bittiğinde neyin doğrulanacağı burada.
>
> Kaynaklar — ekranların gerçek davranışı burada, materyalde yazan her cümle bunlara dayanmalı:
> - [`ARCHITECTURE.md`](ARCHITECTURE.md) ve [`.cursor/rules/`](.cursor/rules/) — bu depodaki
>   uygulama kararları, değişmez kurallar (V1–V10) ve bilinen tuzaklar.
> - `../Armikom.Api/docs/frontend/` — **ekran sözleşmeleri.** Özellikle
>   [`03-ux-principles-and-ia.md`](../Armikom.Api/docs/frontend/03-ux-principles-and-ia.md) (P1–P12),
>   `04`–`11` ekran sözleşmeleri ve [`GLOSSARY.md`](../Armikom.Api/docs/frontend/GLOSSARY.md).
>
> **Sözleşme ile uygulama ayrıştığında uygulama kazanır.** Sözleşmede yazan ama henüz
> uygulanmamış davranışı materyale koyma.
>
> Ekran adlarını arayüzdeki haliyle yaz: "Alarmlar", "Kayıt Defterleri", "Yetkilerim".
>
> Üretim modeli: **Playwright ile ekran kaydı + Google Cloud TTS ile seslendirme**.
> Çekim ile seslendirme ayrı adımlardır (yakala → üret): sahne arayüzün kendi hızında
> çekilir, ses ve süre sonradan, donmuş kare eklenerek bindirilir. Bir cümleyi
> değiştirmek tarayıcıyı hiç açmadan videoyu yeniler.
> Üretim hattı: [`playwright/README.md`](playwright/README.md).

---

## 0. Bu materyalin sözleşmesi: mutlu yol

Bu materyalin tek işi var: **yeni bir operatörü mümkün olan en kısa sürede vardiyaya
çıkarmak.** Bunun için üç karar verildi ve materyalin her satırı bu üç karara uyar.

**Bir — yalnızca mutlu yol.** Her modül işin *doğru gittiği* hâlini gösterir: alarm gelir,
operatör açar, arar, notunu yazar, kapatır. Ekranın hata, çakışma ve kesinti davranışları
bu materyalde **yoktur**; onlar ayrı bir eğitimin konusudur (§6). Sebebi pedagojik: bir
işi hiç yapmamış kişiye önce işin kendisi öğretilir, istisnaları değil. Onboarding
materyaline hata senaryosu koymak, ilk günden "ya bozulursa" refleksi kazandırır ve
öğrenme süresini iki katına çıkarır.

**İki — sıra menüye değil, vardiyaya göre.** Menüdeki başlık sırası anlatım sırası
değildir. Materyal bir vardiyanın akışını izler: ekranı tanı → kuyruğu oku → bir alarmı
işle → telefonu karşıla → sinyalin köküne in.

**Üç — operatör önce biter.** İlk beş modül (~38 dk) tek başına bir operatörü vardiyaya
çıkarmaya yeter. Kalan modüller kıdemli operatör ve abone yöneticisi içindir ve **sonra**
izlenir.

Bu bir **operatör materyalidir**: konsolda bir vardiya boyunca yapılan işler. Merkez
yöneticisinin işleri — raporlar, faturalama, operatör hesabı, rol ve vardiya takvimi —
burada yoktur; ayrı bir materyalin konusudur
([`EGITIM-YONETICI-KAPSAMI.md`](EGITIM-YONETICI-KAPSAMI.md)).

Ve bu bir **eğitim materyalidir**: ürünü satmak için çekilen kısa spotlar ayrı bir
materyaldir ([`PAZARLAMA-AKISI.md`](PAZARLAMA-AKISI.md)). Aynı ekranları ve aynı üretim
hattını kullanır, ama sırası öğrenme sırası değil ikna sırasıdır ve süresi onda biridir.
İkisini birleştirmeyin: satış için kısaltılmış bir eğitim videosu, ne öğretir ne satar.

Buna karşılık materyalin tonu yumuşamaz. Armikom Konsol bir CRM değil, bir **alarm alma
merkezi konsoludur**:

- Kullanıcı bu ekranı bir vardiya boyunca, gece 03:00'te, uykusuzken kullanır. Materyal
  "şık özellikler" turu değil, **refleks** kazandırma çalışmasıdır.
- Ekran, kullanıcıya bilmediği şeyi bilmediğini söyleyecek biçimde tasarlandı. Materyalin
  işi bu dürüstlüğü öğretmektir: **operatör ekranın söylediğine güvenmeyi öğrenmeli**,
  tahmin etmeyi değil.
- Geri alınamaz işlemler mutlu yolun parçasıdır — toplu tamamlama, fatura üretimi, teknik
  çalışma başlatma. Bunların uyarıları materyalde kalır; "hata" değil, **sorumluluk**tur.

---

## 1. Hedef kitle ve paketler

| Rol | Neyi öğrenmesi gerekir | Modüller | Süre |
|---|---|---|---|
| **Operatör** | Ekran, kuyruk, alarm işleme, telefon, sinyaller | 1 → 5 | ~38 dk |
| **Kıdemli operatör / vardiya amiri** | Yukarıdakiler + toplu işlem, kayıt defterleri, servis | 1 → 8 | ~59 dk |
| **Abone yöneticisi** | Ekran + servis, abone, sihirbaz, rehber | 1, 8, 9, 10, 11 | ~42 dk |

Merkez yöneticisinin ekranları (raporlar, faturalama, operatör ve rol yönetimi, vardiya
takvimi, bakım) bu materyalde yok:
[`EGITIM-YONETICI-KAPSAMI.md`](EGITIM-YONETICI-KAPSAMI.md).

Materyali **tek bir doğrusal akış** olarak üret, sonra rol başına modül alt kümesi olarak
paketle. Dört ayrı materyal yazma — aynı içeriği dört kez bakımını yaparsın.

**Kritik yol: Modül 1, 2 ve 3.** Zaman darsa önce bu üçünü üret; bir operatör bu üçüyle
kuyruğu okuyup bir alarmı baştan sona kapatabilir (~26 dk).

---

## 2. Çekim öncesi hazırlık

### 2.1 Mock modu — API ve veritabanı gerekmez

Çekim `mock` modunda yapılır. Tüm yanıtlar süreç içi mock istemciden gelir:

```bash
npm run dev -- --mode mock          # .env.mock → VITE_API_URL=mock
```

Bu, materyalin en kritik üretim kararıdır: **eğitim videosundaki sayı ile anlatımdaki sayı
asla ayrışmamalıdır.** Canlı API'ye karşı çekim yaparsan iki hafta sonra yeniden
çektiğinde kuyrukta farklı alarmlar olur ve seslendirmen yalan söyler.

### 2.2 Demo kadrosu — tek yerden, her dilde

Mock'un döndürdüğü **her insan-okunur dize** tek bir dosyadan gelir:
[`src/composables/mockDemo.ts`](src/composables/mockDemo.ts). Kadro her dilde aynı
kişilerdir; yalnızca adları o dile uygun olur (§3.2).

| Ne | Mock'taki karşılığı (Türkçe kadro) |
|---|---|
| Aboneler | `1001 · TEST FİRMASI`, `1002 · TEST EVİ`, `1003 · MARKET ŞUBE 4` |
| İlk aranacak kişi | Ahmet Yılmaz — sözlü parolası var, aynı zamanda müşteri ve anahtar sahibi |
| İkinci kişi | Ayşe Yılmaz |
| Bayiler | Bayi A, Bayi B, Bayi C (Batı) |
| Teknisyenler | Mehmet Usta, Ali Teknik |
| İzleme merkezleri | MERKEZ AKM (oturum), BATI AKM |
| Alarm kuyruğu | **8 satır** — biri 45 dk, biri 33 dk beklemede (⚠), ikisi ses uyarılı, biri başka operatörde kilitli |
| Abone no havuzu | 1001–1003 kullanımda, 1004–1005 ve 1010–1011 boşta |

> **Mock'a gerçek numara, gerçek e-posta, gerçek firma veya gerçek marka adı eklemeyin.**
> Ekranlardaki her veri uydurmadır, bu yüzden maskeleme gerekmez — bu avantajı bozmayın.

Kuyruktaki yaşlar yükleme anına görelidir: 30 dakika uyarısı çekim sırasında **kendiliğinden**
görünür, sahne kurmaya gerek yoktur.

### 2.3 Senaryolu demo çağrısı — telefon sahnesi için

Gelen arama kartı ve görüşme paneli sunucu akışından gelen olaylarla doğar; durağan mock
veri ikisini de gösteremez. Bu yüzden mock'ta **kapalı gelen** bir betik var:

```js
localStorage['armikom.demo-scenario'] = 'on'
```

Açıkken akış, bağlantıdan 6 saniye sonra bir kez telefon çaldırır, ardından görüşmeyi satır
satır panele düşürür, öneri kartını ve özeti üretir (~45 sn). Modül 4 bu betikle çekilir;
diğer modüllerde anahtar **kapalı** olmalı, yoksa sahnenin ortasında telefon çalar.

### 2.4 Çekim ortamı

| Ayar | Değer | Nasıl |
|---|---|---|
| Görünüm | 1920×1080, 30 fps | fixture içinde `setViewportSize`, spec içinde değil |
| Tema | **Açık tema** (varsayılan) | `localStorage['armikom-theme'] = 'light'` |
| Dil | Render parametresi | `localStorage['armikom:locale'] = <kültür>` |
| Saat dilimi | `Europe/Istanbul` | `TZ` ortam değişkeni — **açıkça ver**, varsayma |
| Yazı ölçeği | %100 | kullanıcı menüsünden değiştirilebilir; çekim varsayılanda |
| Taslak/geçmiş | Temiz | `armikom.side-draft.v1` ve `armikom.search.recent` her koşuda silinir |

> **Saat dilimini açıkça vermek zorunludur.** Sunucu ofset taşımayan zaman damgası
> döndürüyor ve `utcTimestamps.ts` bunu onarıyor. `TZ=UTC` altında hata sıfırdır — yani
> UTC'de çekilen bir video, üretimde yanlış olan bir saati doğru gösterir.

---

## 3. Çok dilli üretim

Bu, materyalin en büyük avantajı: **arayüzün kendisi altı dilde.** Aynı spec, kültür
parametresi değiştirilerek altı kez render edilir.

**Bugün render edilenler: Türkçe ve İngilizce** (`VIDEO_LOCALE=en`, çıktı `modul-XX-en/`).
Anlatım her spec'te `tx({ tr, en })` ile iki dilde durur; nasıl çekileceği:
[`playwright/README.md`](playwright/README.md) → "Çok dilli üretim".

**Ekim 2026 eklemeleri yalnızca Türkçedir.** Modül 3, 8 ve 9'a eklenen yeni özellik
sahneleri `TR_ONLY` bayrağıyla korunur ve düz Türkçe cümle taşır; `VIDEO_LOCALE=en` koşusu
onları atlar, İngilizce video Eylül hâliyle kalır. İngilizcesi yazıldığında blok
`tx({ tr, en })`'e çevrilir ve bayrak kalkar (`playwright/video-locale.ts`).

| Kültür | `armikom:locale` | Arayüz dili | Seslendirme |
|---|---|---|---|
| Türkçe | `tr` | Türkçe | `tr-TR-Chirp3-HD-Kore` |
| İngilizce | `en` | English | `en-US-Chirp3-HD-*` |
| Almanca | `de` | Deutsch | `de-DE-Chirp3-HD-*` |
| Fransızca | `fr` | Français | `fr-FR-Chirp3-HD-*` |
| Rusça | `ru` | Русский | `ru-RU-Chirp3-HD-*` |
| Azerbaycan Türkçesi | `az` | Azərbaycan | Google TTS'te `az-AZ` **yok** — aşağıya bak |

### 3.1 Kurallar

1. **Seslendirme metni ayrı bir kaynaktır.** Ekran metni `t(key)` ile gelir; seslendirme
   metni spec içinde durur ve ayrı çevrilir. Aynı anahtarı paylaştırma.
2. **Süre bütçesi dile göre şişer.** Almanca ve Rusça Türkçeden yaklaşık %10–20 uzun
   okunur. **Konuşma hızını asla 1.0'ın üstüne çıkarma** — sahneyi uzat.
3. **Sayıları rakam olarak gönderme.** `1001` bazı dillerde "bin bir" okunur; abone
   numarası için doğrusu "bir sıfır sıfır bir"dir. SSML `<say-as interpret-as="characters">`
   ile açıkça belirt.
4. **Ürün adını bir kez sabitle.** `<sub alias="Ar-mi-kom">Armikom</sub>`, her dosyada
   değil, ortak ön ekte.
5. **Azerbaycan Türkçesi için ayrı karar gerekir.** Google Cloud TTS `az-AZ` sesi sunmuyor.
   Üç seçenek: *(a)* `az` arayüzü + Türkçe seslendirme, *(b)* yalnızca altyazı,
   *(c)* harici sağlayıcı. Karar verilene kadar `az` render kuyruğuna alınmasın.

### 3.2 Demo verisi de çevrilir — bu bir istisnadır, gerekçesi burada

Gerçek sunucuda sinyal adı, abone adı ve açıklama metni **merkezin kendi verisidir ve
çevrilmez** (Kural V4). Bir Alman merkez Almanca, bir Türk merkez Türkçe sinyal adı taşır.

Mock gerçek sunucu değildir. Orada veriyi biz yazıyoruz, yani **demo verisinin dili bizim
seçimimizdir** — ve doğru seçim izleyicinin dilidir. Almanca videoda Türkçe abone adı ve
Türkçe sinyal açıklaması görünürse izleyici ekranın yarısını okuyamaz.

Bu yüzden `mockDemo.ts` kültür başına bir kadro tutar. Kadro her dilde aynı kişilerdir:
`contact1` her dilde "ilk aranacak kişi"dir, yalnızca adı değişir. Böylece bir modülün
Türkçe ve Fransızca render'ı **aynı hikâyeyi** anlatır.

**Bugünkü durum:** Türkçe kadro referanstır ve tamamlanmıştır. Diğer beş dil ilk taslaktır;
render kuyruğuna girmeden önce anadili konuşan biri gözden geçirmelidir. Görüşme betiği
(§2.3) Türkçe ve İngilizce yazıldı; diğer kültürler İngilizce betiği kullanır.

**Render sırası:** önce `tr` tam seriyi bitir ve onaylat. Diğer beş dil ancak Türkçe
kilitlendikten sonra render edilir — bir modül değişirse altı video birden yeniden çekilir.

---

## 4. Anlatım omurgası

```
Ekranı tanı → Kuyruğu oku → Bir alarmı baştan sona işle → Telefonu karşıla
   → Sinyalin köküne in
        ↓ (kıdemli operatör)
   Yoğunluğu toplu çöz → Bastırılmışları denetle → Servisi yönet
        ↓ (abone yöneticisi)
   Aboneyi tanı → Yeni abone aç → Rehber
        ↓ (merkez yöneticisi)
   Raporlar → Merkezi yönet
```

Üç cümlelik omurga, materyalin her yerinde tekrar eder:

1. Ekran canlı mı — her zaman sağ üstte yazar.
2. Bu kayıt kimde — kilidi kimin tuttuğu her zaman satırda yazar.
3. Kalıcı kayıt sinyaldir; alarm bir iş listesi satırıdır.

---

## 5. Modüller

Her modül için şu şablon doldurulur:

```
### Modül N — <Başlık>
Süre        : ~X dk
Ön koşul    : hangi modül bitmiş olmalı, mock'ta ne hazır olmalı
Amaç        : bu modülü bitiren kullanıcı neyi tek başına yapabilir
Adımlar     : 1..n, her adım tek bir tıklama/eylem
Bunu söyle  : modülün tek cümlelik omurgası
Kontrol     : modül sonunda kullanıcıya sorulacak 1 soru
```

---

## Bölüm A — Vardiyaya çıkmak (Modül 1–5, ~38 dk)

### Modül 1 — Ekran anatomisi ve oturum (~6 dk)

**Ön koşul:** yok — serinin ilk modülü.

**Amaç:** Kullanıcı ekranda nerede ne olduğunu bilsin; sonraki modüllerde "üst çubuktan"
demek yeterli olsun.

**Adımlar:**

1. Giriş ekranı: kullanıcı adı, parola, **"Kullanıcı adını hatırla"**. Giriş yap →
   Alarmlar ekranına düşüş.
2. **Üst çubuk soldan sağa:** Armikom logosu, **birincil menü** (dokuz başlık: Alarmlar ·
   Sinyaller · Aboneler · Servis · Rehber · Aramalar · Kayıtlar · Raporlar · Yönetim),
   Alarmlar'ın yanında **bekleyen alarm rozeti**, **genel arama düğmesi (⌘K)**,
   **canlılık göstergesi**, **kullanıcı menüsü** (kullanıcı adı ve dahili numara).
3. **Canlılık göstergesi.** Sağ üstte "Canlı" yazıyor: sunucu olayları anında gönderiyor.
   Tek cümleyi ezberlet:
   > *"Konsol canlılık konusunda asla yalan söylemez. Sağ üste bakmadan 'ekran duruyor'
   > deme."*
   *(Diğer üç hâli — yoklama, çevrimdışı, çok fazla sekme — hata eğitiminde işlenir.)*
4. **Kullanıcı menüsü.** Aç ve içindekileri tek tek göster: tam ad ve rol, **bağlı olduğun
   izleme merkezi**, ardından tercihler — **yazı boyutu** (yüzde göstergesiyle küçült/büyüt),
   **koyu/açık tema**, **dil**. Altında **Yetkilerim** ve **Çıkış**.
   Yazı boyutunu bir kademe büyüt, geri al: *"Gece vardiyasında gözünüzü yoran bir ekranla
   çalışmayın; bu ayar tarayıcınızda kalır."*
5. **Dil değiştirici:** altı kültür. Değiştir, ekranın döndüğünü göster, geri al.
6. **Genel arama (⌘K / Ctrl-K).** Abone no, ad, telefon, adres, seri numarası. En az iki
   karakter. Sonuçta **eşleşen alan** yazar — hangi bilgiyle bulunduğunu söyler. ↑/↓ ile
   gez, Enter ile aç. *"Telefonda birisi varken menü gezilmez; ⌘K yazılır."*
7. **Yetkilerim** ekranı (kullanıcı menüsünden): oturumun taşıdığı yetkiler, gruplanmış
   olarak. *"Bir düğmeyi göremiyorsan yetkin yok demektir. Konsol yetkisiz düğmeyi gizler,
   tıklattırıp reddetmez."*
8. **Boşta kilidi:** hareketsizlik uyarısı → **"Devam et"** ile geri dön. Ekran kilitlenince
   **alarm akışı kesilmez ve alarm sesi çalmaya devam eder**; ekranda bunu söyleyen satır
   vardır. Bu cümleyi birebir göster — "kilitliyken alarm kaçar mı?" en sık gelen sorudur.

**Bunu söyle:** *"Ekranın üst çubuğu üç soruyu cevaplar: nerede olduğun, ekranın canlı olup
olmadığı ve kim olduğun."*

**Kontrol:** *"Ekranın canlı olduğunu nereden anlarsın, izleme merkezinin adı nerede yazar?"*

---

### Modül 2 — Alarm kuyruğunu okumak (~8 dk)

**Ön koşul:** Modül 1. Mock kuyruğunda sekiz satır var; ikisi otuz dakikayı geçmiş.

**Amaç:** Operatör kuyruğa bakıp **hangi alarmı önce açacağına** karar verebilsin. Bu modül
alarm işlemeyi öğretmez; okumayı öğretir.

**Adımlar:**

1. Alarmlar ekranı. Sütunları tek tek gez: durum, tarih, abone, bölge, sinyal, alıcı,
   merkez, bayi, işlem notu.
2. **Satır renkleri sunucudan gelir.** Renk operatörün tercihi değil, sinyal tipinin
   özelliğidir; merkez yöneticisi değiştirebilir. *"Kırmızıyı sen seçmedin, sistem seçti."*
3. **Durum sütununun işaretleri:**
   - ⚠ kırmızı üçgen → alarm **30 dakikadan uzun süredir** bekliyor;
   - 🔒 yeşil kilit → **sen** açtın, sende;
   - 🔒 gri kilit + isim → **başka bir operatörde**, satırın üstü çizilir.
   Üçüncüsünü göster ve tek cümlede bırak: *"Üstü çizili satır başkasının işi. Adı satırda
   yazar."* Devralma bu materyalin konusu değildir.
4. **Alarm sesi.** Ses uyarısı taşıyan bir alarm geldiğinde konsol sesle haber verir; bu
   bayrak sinyal tipinin özelliğidir, kuyruktaki her satır ses çıkarmaz.
5. **Hızlı tamamla — iki yol.** Satır sonundaki **şimşek** düğmesi hazır açıklama listesini
   açar; **satıra sağ tıklamak** aynı listeyi imlecin altında açar. Listede arama kutusu
   var, ↑/↓ ile gez, Enter ile seç. Alarm kapanır ve kaç alarmın kapandığını söyleyen bir
   bildirim çıkar. 📸
   *"Bu, açıklaması belli olan tekrarlı alarmlar içindir; şüphe varsa alarmı aç."*
6. **Yoğunluk ve sütunlar.** Sıkışık / Normal / Geniş yoğunluk ve sütun görünürlüğü
   menüsü. Tercih **tarayıcıda saklanır**, sunucuda değil — başka bilgisayarda sıfırlanır.
7. **Kuyruk kendiliğinden tazelenir.** Sunucudan haber geldikçe liste yenilenir; ekranı
   yenilemek gerekmez.

**Bunu söyle:** *"Kuyruk bir iş listesidir: yukarıdan aşağı bakılır, üçgen olan öne alınır,
üstü çizili olan atlanır."*

**Kontrol:** *"Kırmızı üçgenli bir satır görüyorsun. Bu ne demek, ne yaparsın?"*

---

### Modül 3 — Bir alarmı baştan sona işlemek (~12 dk)

**Ön koşul:** Modül 2.

**Amaç:** Operatör tek bir alarmı açıp, sahibini doğrulayıp, notunu yazıp kapatabilsin.
Materyalin kalbi bu modüldür.

**Adımlar:**

1. **Kuyruktan bir alarmı aç** — satıra **çift tıkla**. Ekran ikiye bölünür: solda **daralmış kuyruk**, sağda
   **çalışma alanı**; üstte **sekme çubuğu** belirir. 📸
   **Açılır açılmaz kilit otomatik alınır**; üstte "Bende kilitli" yazar.
   *"Kilidi ayrıca almanıza gerek yok; açmak almaktır."*
2. **İkinci bir alarmı aç** — dar kuyrukta **tek tık** yeter. Sekme çubuğunda iki sekme
   olur, soldaki dar kuyruktan gezinmeye devam edebilirsin. Sekmeler arasında geçiş yap ve **yazılmış notun
   kaybolmadığını** göster. 📸 Sekme çubuğundaki **Kuyruk** sekmesi tam listeye döndürür.
   **Sekme çubuğunun sağındaki iki düğme** *(yetki: `alarms:alert-prefs`)*:
   - **Açılır bildirimler** — bölünmüş ekrandayken sesli yeni bir alarm gelirse köşede kısa
     bir bildirim çıkar; tıklanınca alarm yeni sekmede açılır. Varsayılan: kapalı.
   - **Alarm sesi** — kapatılınca düğme kırmızı olur, çalan ses de susar. Varsayılan: açık.
   Her tıklamada düğmenin altında seçimi söyleyen kısa bir yazı çıkar. 📸 Tercih sunucuda
   değil, tarayıcıda ve kullanıcı başına saklanır. Yetki yoksa düğmeler görünmez, ses hep açıktır.
   *"Kırmızı düğme, bir sonraki alarmı duymayacağınız demektir."* Sahne sonunda ikisini de
   varsayılana döndür.
3. **Başlık satırı:** abone no · abone adı, sinyal adı (sunucu renginde), **Aboneyi aç**
   düğmesi (abone kartına köprü).
4. **Kişiler sekmesi:** aranacak kişiler, telefonları ve **sözlü parolaları.**
   - Liste **arama sırasıdır**, alfabetik değil: yukarıdan aşağı aranır.
   - Parola gizlidir, göz ikonuyla açılır. Bu parola bir giriş şifresi değil, **telefonda
     karşıdakinin kim olduğunu doğrulayan sözlü koddur.**
   - Numaranın yanındaki **ara** düğmesi santrali arattırır; onay penceresi "önce sizin
     dahiliniz çalacak" der.
   - **Satır içi düzenleme** *(yetki: `sides:write`)*: imleç satırın üstündeyken kalem ve çöp
     kutusu belirir; kalem satırı alarmın içinde düzenlemeye açar, kayıt doğrudan abone
     kartına yazılır. Panelin sağ altındaki **Ekle** düğmesi imleç paneldeyken görünür.
     Sıra da buradan değişir. 📸 Sahnede bir satırı aç ve **vazgeç** — mutlu yol kaydetmeyi
     Modül 9'da gösterir.
   - Sözlü parolayı görme yetkisi olmayan rolde parola yerine kilitli **"Gizli"** yazar
     (`sides:secrets`). Mock kullanıcının yetkisi tam olduğu için çekimde görünmez.
5. **Notlar sekmesi:** aboneye ait uyarılar; önemli olan kırmızı görünür. *"Aramadan önce
   burayı okuyun."*
   **Hazır metin ekle:** merkezin tanımladığı not metinleri (Yönetim → Not Açıklamaları)
   listelenir; seçilen metin **bugünün tarihiyle yeni bir not** olarak kaydedilir. 📸 Üst
   şeritteki bir nota sağ tıklamak aynı listeyi açar ve metni **o notun başına** ekler.
6. **Bölgeler sekmesi:** zone numarası ↔ fiziksel yer eşlemesi. Alarmın geldiği bölge
   burada bir yer adına dönüşür — "bölge üç" değil, "giriş kapısı". Bölgeler ve çalışma
   saatleri de kişiler gibi satır içinde düzenlenir.
7. **Çalışma saatleri** ve **Sinyal geçmişi** sekmeleri: abonenin beklenen açılış/kapanış
   programı ve son sinyalleri. Geçmiş aşağı kaydırdıkça yüklenir.
8. **İşlem notu.** Alt taraftaki kutuya yaz. **Sağ tıkla** → hazır açıklama listesi çıkar,
   seçtiğin açıklama notun altına eklenir. *"Kendi cümlenizi yazın; hazır açıklama onun
   yerine değil, yanına geçer."*
9. **Tamamla.** Not yazılmışsa alarm doğrudan kapanır: kuyruktan düşer, sekme kapanır ve
   kaç alarmın kapandığını söyleyen bir bildirim çıkar. Kısayol: not kutusunda
   **Ctrl/⌘ + Enter**.
   **Not yazılmadan tamamlamayı dene** — konsol küçük bir pencere açıp notu ister. 📸
   *"Konsol notsuz alarm kapattırmaz. Kapattığınız alarmdan geriye kalan tek şey o nottur."*
   Burada bir cümle şart:
   > *"Tamamladığınız alarm silinir. Alarm kuyruğu bir iş listesidir, kayıt defteri değil.
   > Kalıcı kayıt, sinyalin kendisi ve sizin yazdığınız işlem notudur — onu Sinyaller
   > ekranında bulursunuz."*
10. **Sekmeyi tamamlamadan kapat.** Konsol kilidi bırakır **ve yazdığın notu kaydeder.** 📸
    *"Yarım bıraktığınız not kaybolmaz; alarmı bir sonraki açan onu görür."*
11. **Açık sekme koruması:** sekme açıkken sayfadan çıkmayı dene — sol altta hangi
    alarmların açık olduğunu yazan kutu belirir.

> **Bu modülde geçmeyen düğmeler:** Ertele, Kapanış ertelemesi, Engelle, Alıcıyı engelle,
> SMS gönder, Teknik çalışma başlat. Hepsi çalışma alanının üstünde durur; Modül 7 ve 8'de
> işlenirler. Modül 3'te yalnızca **adlarını** say ve geç — operatörün ilk gün öğrenmesi
> gereken tek yol "aç, doğrula, yaz, kapat"tır.

**Bunu söyle:** *"Açmak kilitlemektir; kapatmak silmektir; kalan tek iz sizin yazdığınız
nottur."*

**Kontrol:** *"Alarmı işlerken sekmeyi kapattın. Notun ne oldu, kilit ne oldu?"*

---

### Modül 4 — Telefon: gelen arama ve görüşme özeti (~6 dk)

**Ön koşul:** Modül 3. Çekimde `armikom.demo-scenario` açık (§2.3).

**Amaç:** Telefon çaldığında operatörün **açmadan önce** kimin aradığını bilmesi; görüşme
bittiğinde işlem notunu iki tıkla yazması.

**Adımlar:**

1. **Gelen arama kartı.** Santral çaldığında sağ altta kart belirir: numara, çözümlenmişse
   abone adı ve numarası, **aktif alarm var** ve **teknik çalışma** rozetleri, "Alarmı aç"
   ve "Aboneyi aç" düğmeleri. 📸
   Kart **çalışma alanını kapatmaz** — sağ altta durur, kuyruğun üstünü örtmez. Kırk beş
   saniye sonra kendiliğinden kapanır; en fazla dört tanesi birden görünür.
2. *"Kart, siz açmadan önce kimin aradığını söyler. 'Aktif alarm var' yazıyorsa arayan
   muhtemelen o alarmın sahibidir."*
3. **Görüşme paneli.** Çalışma alanının üstündeki **görüşme** düğmesiyle paneli aç. Konuşma
   satır satır düşer; kimin konuştuğu yazar. Üstte **canlı** rozeti durur. 📸
4. **Öneri kartı.** Panel görüşmeden bir çıkarım üretir (örnekte: sözlü parola doğrulandı).
   Kart bir bilgidir; **hiçbir şeyi kendiliğinden yapmaz.**
   > *"Panel öneri verir, karar sizindir. Bu ekranda hiçbir şey siz onaylamadan olmaz."*
5. **Özet → işlem notu.** Görüşme bitince panel bir özet yazar. **"İşlem notuna ekle"**
   düğmesine bas: özet not kutusuna düşer ve kutunun altında **"özet eklendi · geri al"**
   satırı çıkar. 📸 Geri al'a bas, notun eski hâline döndüğünü göster, sonra tekrar ekle.
   *"Yazdığınız notu ezmez, sonuna ekler; beğenmezseniz tek tıkla geri alınır."*
6. **Aramalar ekranı:** tarih aralığı, yön (gelen/giden), dahili, cevaplanma durumu, abone
   filtresi. Bir satıra tıkla → **arama detay çekmecesi**; kaydı varsa **yükle** ve oynat.
   Kayıt otomatik yüklenmez, düğmeye basmak gerekir.
7. **Filtreler adres çubuğundadır.** Bir görünümü filtrele, adresi kopyala, yeni sekmede aç
   — aynı görünüm gelir. 📸 *"Vardiya amirine 'şu aramalara bak' demenin yolu bu."*

**Bunu söyle:** *"Telefon çalmadan önce ekran size kimin aradığını söyler; kapattıktan sonra
notunuzu sizin yerinize yazmayı teklif eder — ama yazmaz, teklif eder."*

**Kontrol:** *"Görüşme bitti. İşlem notunu en hızlı nasıl yazarsın, yanlış olursa ne
yaparsın?"*

---

### Modül 5 — Sinyaller: alarmın kökeni (~6 dk)

**Ön koşul:** Modül 3.

**Amaç:** Operatör bir alarmın **kökenine** inebilsin; alarma dönüşmeyen sinyalleri de
görebilsin.

**Adımlar:**

1. Sinyaller ekranı, iki sekme: **Canlı Akış** ve **Sinyal Arşivi**.
2. **Canlı Akış:** merkeze düşen her sinyal, alarm olsun olmasın. Üstteki canlılık
   göstergesiyle bağlantısını kur.
3. **Sinyal Arşivi:** metin araması, alıcı filtresi, tarih aralığı. Modül 3'te kapattığın
   alarmın abonesini arşivde ara: **kapattığın alarm kuyruktan düştü ama sinyali ve
   yazdığın işlem notu burada.** 📸 Bu, Modül 3'ün son cümlesinin kanıtıdır.
4. Bir satıra **çift tıkla** → **sinyal detay çekmecesi**: ham alan değerleri, alıcı, zaman.
   (Aramalar ekranında tek tık yeter; sinyallerde çift tık — farkı bir kez söyle.)
5. **Dışa aktarma:** filtre özetini gösteren diyalog, biçim ve saat dilimi seçimi. Saat
   dilimi notunu oku — dışa aktarılan dosyadaki saatler hangi zamana göre yazılacak,
   ekranda yazar. 📸 Dışa aktarma **eşzamanlıdır**: dosya hazırlanana kadar bekletir.

**Bunu söyle:** *"Alarmın hikâyesi alarmdan önce başlar ve alarm kapandıktan sonra da
burada durur."*

**Kontrol:** *"Dün gece kapattığın alarmın notunu nereden okursun?"*

---

## Bölüm B — Vardiyayı yönetmek (Modül 6–8, ~21 dk)

### Modül 6 — Toplu alarm işlemleri (~6 dk)

**Ön koşul:** Modül 3. **Yetki:** `alarms:batch`.

**Amaç:** Bölgesel bir olayda (elektrik kesintisi, hat arızası) yüzlerce alarmı tek tek
açmadan çözebilmek.

**Adımlar:**

1. Alarmlar → **Toplu İşlemler**. Ekran alarmları **sinyal koduna göre gruplar**; her
   grupta bekleyen sayısı yazar.
2. Bir veya birkaç grup seç. Seçili alarm sayısı üstte toplanır.
3. **Toplu tamamla:** tek bir kapatma notu → onay. Not alanına gerçekçi bir metin yaz:
   *"Bölgesel elektrik kesintisi"*.
4. **Onay üçüncü seviyedir:** onay düğmesi, **etkilenecek sayıyı yazana kadar açılmaz.** 📸
   Bunu göster — kullanıcı bu ekranda ne yaptığını bilmelidir.
5. **Toplu ertele:** süre gir → aynı onay.
6. Sonuç bildirimi kaç alarmın kapandığını söyler; kuyruğa dön ve sayının düştüğünü göster.

**Bunu söyle:** *"Toplu tamamlama geri alınamaz. Kapatılan alarm kuyruğa dönmez — bu yüzden
konsol sayıyı size yazdırır."*

**Kontrol:** *"'Tamamla' düğmesi neden kapalı?"*

---

### Modül 7 — Ertele, engelle ve kayıt defterleri (~7 dk)

**Ön koşul:** Modül 3. **Yetki:** `signals:delay`, `signals:block`.

**Amaç:** İki bastırma eylemini öğretmek **ve** vardiya başında bakılacak alışkanlığı
kazandırmak: bastırılmış olan nerede görünür?

**Adımlar:**

1. Bir alarmı aç. Çalışma alanının üstündeki iki düğme:
   - **Ertele** — süre + birim. *"Bu alarmı sonra göreyim demektir."* Alarm kuyruktan
     geçici olarak çekilir.
   - **Engelle** — bu sinyal kodunu bir süre bastırır. Onay penceresi yan etkileri yazar.
2. Kayıtlar ekranına geç. Dört sekme: **Sinyal Engelleri · Bekleyen Olaylar · Pasif Abone
   Sinyalleri · Ham Veri**. Her sekmenin başındaki açıklama kutusunu oku — ekran ne
   olduğunu kendisi anlatır.
3. **Bekleyen Olaylar:** az önce ertelediğin alarm burada. Her satırda **hem geri sayım hem
   mutlak zaman** yazar. 📸
   > *"Geri sayım tek başına her zaman makul görünür. Yanındaki mutlak zaman, ne zaman
   > geri döneceğini kesin söyleyen şeydir."*
   Bir olayı **kuyruğa geri döndür** → onay → kuyrukta yeniden belirir.
4. **Sinyal Engelleri:** kim, neyi, ne zamana kadar bastırdı. Engeli kaldır → onay. Onay
   penceresi *"bu koddan gelen sinyaller yeniden alarm üretecek"* der.
5. **Pasif Abone Sinyalleri:** izlemesi kapalı abonelerden gelen sinyaller. *"Sistem
   bunları atmıyor, buraya koyuyor."*
6. **Ham Veri:** alıcıdan gelen çerçeveler, yorumlanmadan. Yalnızca okunur.

**Bunu söyle:** *"Bastırdığınız hiçbir şey görünmez olmaz. Ertelediğiniz Bekleyen
Olaylar'da, engellediğiniz Sinyal Engelleri'nde durur — vardiya başında oraya bakılır."*

**Kontrol:** *"Vardiyaya başladın. Bastırılmış bir izleme olup olmadığını nereden görürsün?"*

---

### Modül 8 — Servis ve teknik çalışma (~8 dk)

**Ön koşul:** Modül 3. **Yetki:** `services:read` / `technicalwork:write`.

**Amaç:** İkisinin **farklı şeyler** olduğunu ve birinin izlemeyi durdurduğunu anlatmak.

**Adımlar:**

1. Servis ekranı, iki sekme: **Saha Servisleri** ve **Teknik Çalışma**. Farkı en başta söyle:
   > *"Saha servisi bir randevudur. Teknik çalışma, o abonenin sinyallerinin bastırıldığı
   > bir zaman aralığıdır. Biri iş takibi, diğeri güvenlik listesi."*
2. **Saha servisi aç:** abone, tip, öncelik, planlanan tarih, açıklama. Onay penceresindeki
   **yayılma listesini** oku: servis kaydı açmak bir sinyal üretir, abone kişilerine SMS,
   bayiye e-posta gider. *"Bu ekranda açtığınız kayıt sessiz değildir; abonenin telefonu
   çalar."*
3. Servis detayı: alanları düzenle, **fotoğraf ekle**, indir. Tamamla → onay → tamamlanma
   bildirimleri. **Öncelik** serbest metin değil, sabit listedir: Düşük · Orta · Yüksek ·
   Kritik (seçilmezse önceliksiz). Yeni servis penceresinde de aynı liste. 📸
4. **Teknik çalışma başlat** — çalışma alanından da başlatılabilir: teknisyen adı, süre,
   birim, bölge veya **tüm abone**. Bitiş zamanı hesaplanır ve ekranda yazar. 📸
   Alarm çalışma alanında **bastırma rozeti** belirir: bu abone şu saate kadar sessiz.
5. Teknik çalışmayı **bitir** → onay → izleme geri açılır. **Onay penceresini yavaş oku ve
   ekranda büyüt** 📸 — bitirme işlemi üç şey birden yapar:
   > *"Teknik çalışmayı bitirdiğinizde sistem bir sinyal üretir, abonenin üç telefon
   > numarasına SMS gönderir ve kaydı siler. Onay penceresi bunların üçünü de yazar."*
6. **SMS gönder.** Alarm çalışma alanındaki SMS düğmesi: hazır metin, alıcı olarak abone
   kişileri. Gönder → bildirim.
7. **Kapanış ertelemesi** — ertelemeyle karıştırılan şey. Bu, abonenin **beklenen kapanış
   saatini** öteler; bekleyen alarmı ertelemez. İkisini yan yana göster:
   > *"Ertele, bu alarmı sonra göreyim demektir. Kapanış ertelemesi, bu işyeri bugün geç
   > kapanacak demektir."*

**Bunu söyle:** *"Teknik çalışma açıkken o aboneden alarm gelmez. Süreyi olduğundan uzun
girmek, geceyi sessiz geçirmek demektir."*

**Kontrol:** *"Teknik çalışma başlattın ve süreyi 8 saat girdin. Bu sürede o aboneden gelen
hırsız alarmı ne olur?"*

---

## Bölüm C — Abone ve rehber (Modül 9–11, ~28 dk)

### Modül 9 — Aboneler: liste ve detay (~12 dk)

**Ön koşul:** Modül 1. **Yetki:** `sides:read` / `sides:write`.

**Amaç:** Abone kaydını okuyabilmek ve doğru sekmede doğru düzenlemeyi yapabilmek.

**Adımlar:**

1. Aboneler → **Tüm Aboneler** ve **Onay Bekleyen** sekmeleri. Onay bekleyen bir rapor
   değil, bir **iş kuyruğudur**; satır içinde onaylanır.
2. Liste durum ikonları: aktif/pasif, sistem açık/kapalı, teknik serviste, iletişim kayıp.
   Her biri sunucudan gelir.
3. Bir aboneyi aç → **Genel** sekmesi. Düzenle → kaydet. **Kaydedilmemiş değişiklik
   rozetini** göster, sekme değiştirmeyi dene, **uyarıyı** göster. 📸
4. **On sekiz sekme var.** Hepsini eşit anlatma; ağırlığı işaretlediklerime ver:

   | Sekme | Ağırlık | Materyalde ne söylenecek |
   |---|---|---|
   | Genel | orta | Marka → model → protokol zinciri |
   | **Kişiler** | **yüksek** | Alarm anında **bu sırayla** aranan kişiler ve sözlü parolaları |
   | Kullanıcılar | orta | **Anahtar sahipleri** — kurma/kapatma yetkisi olanlar. Kişiler sekmesiyle karıştırılmamalı |
   | Bölgeler | orta | Zone numarası ↔ fiziksel yer eşlemesi |
   | **Çalışma Saatleri** | **yüksek** | Beklenen açılış/kapanış; tolerans dışı kapanış **alarm üretir** |
   | Tatiller | orta | Tekrarlayan tatil kutusu |
   | Notlar | orta | Zengin metin; operatöre görünür |
   | **Sinyal Tipleri** | **yüksek** | Abone bazlı **geçersiz kılma**; "yalnızca değiştirilenler" filtresi |
   | **SMS Kuralları** | **yüksek** | Kim, hangi olayda SMS alır |
   | E-posta Kuralları | orta | Aynısının e-posta karşılığı |
   | Sözleşmeler / Dokümanlar | düşük | Yükleme, indirme |
   | Konum | orta | Koordinat, adresten bulma |
   | Sinyal Geçmişi | orta | Modül 5'e köprü |
   | Servisler / Teknik Çalışma | düşük | Modül 8'e köprü |
   | Mobil Kullanıcılar | düşük | Bağlı mobil hesaplar |
   | Durum Geçmişi | orta | Bu abone ne zaman ne oldu |

5. **Çalışma Saatleri** sekmesi ayrı bir sahne hak eder: açılış/kapanış saatleri, erken
   açılış ve geç kapanış toleransları, gece aşan vardiya kutusu. 📸
   Düzenleme modunda her günün sonunda **kopyala / yapıştır** düğmeleri: Cuma'yı kopyala,
   Cumartesi'ye yapıştır. 📸 Pazartesi satırında ayrıca **hafta içine kopyala**. Sahnede
   **vazgeç** — kaydet haftanın tamamını birlikte yazar.
   **Notlar** sekmesi: **Hazır metin ekle** → seçilen metin tarih önekiyle yeni notun
   taslağına düşer → kaydet. 📸 Önizleme kartına sağ tıklamak metni o notun başına ekler.
6. **Sinyal Tipleri** sekmesinde bir tipi abone için geçersiz kıl (renk/öncelik/ses
   değiştir), sonra **geri al**. "Yalnızca değiştirilenler" filtresini göster.
7. **Aboneyi klonla:** hangi bölümlerin kopyalanacağı seçilir, önizleme gösterilir.

**Bunu söyle:** *"Her sekme kendi kaydını yapar. 'Aboneyi kaydet' diye tek bir düğme
yoktur; Kişiler sekmesinde kaydettiğiniz, Bölgeler sekmesindeki yarım işi kaydetmez."*

**Ayrıca bir kez, tek ekranda göster** — destek hattına gelen soruların önemli kısmını
baştan keser:

| Ekrandaki adı | Ne demek | Nerede |
|---|---|---|
| **Kişi** | Alarm olunca **telefonla aranacak** kişi; sözlü parolası var | Abone → Kişiler |
| **Kullanıcı** | Paneli **kuran/kapatan anahtar sahibi**; numarası ve şifresi var | Abone → Kullanıcılar |
| **Mobil kullanıcı** | Mobil **uygulama hesabı** | Rehber → Mobil Kullanıcılar |

**Kontrol:** *"Kişiler sekmesinde bir telefon değiştirdin, sonra Bölgeler sekmesine geçtin.
Ne yapmadan geçmemeliydin?"*

---

### Modül 10 — Yeni abone açma ve toplu tatil (~10 dk)

**Ön koşul:** Modül 9. **Yetki:** `sides:write`.

**Amaç:** Yeni bir aboneyi sıfırdan sisteme alabilmek; ve toplu bir işlemin yarıçapını
görebilmek.

**Adımlar — sihirbaz:**

1. Aboneler → **Yeni abone**. Beş adım: **Numara ve Kimlik · Taraf ve Konum · Panel ·
   Sözleşme ve Güvenlik · Özet**.
2. **Adım 1 — abone numarası.** Boştaki numaralardan öner, aralık ayır, blok rezerve et
   panelini göster. Numara yazıldığında **boşta olup olmadığı denetlenir.** 📸
   > *"Abone numarası, panelin alıcıya kendini tanıttığı numaradır. Bu formdaki tek geri
   > alınamaz karar odur, bu yüzden en başta ve kilitli."*
3. **Adım 2 — taraf ve konum.** Müşteri ve bayi seçimi, il → ilçe.
4. **Adım 3 — panel.** Marka → model → protokol. Markayı değiştir, **alttakilerin
   temizlendiğini** göster.
5. **Adım 4 — sözleşme ve güvenlik.** Kasa parolası, polis numarası, tarihler.
6. **Adım 5 — özet.** Gözden geçir, kaydet. Sonuç: abone **pasif ve onaysız** açılır —
   onay Modül 9'daki iş kuyruğundan verilir. İki modülü burada bağla.
7. **Taslak sahnesi:** formu yarıda bırak, sayfayı yenile → **"taslak geri yüklendi"**
   şeridi çıkar. 📸 *"Otuz altı alanı bir yanlış tıkla kaybetmek, bu sihirbazı bir daha
   açtırmayan şeydir. Bu yüzden her değişiklikte kaydediliyor."* Taslağı **at** düğmesini
   de göster.

**Adımlar — toplu tatil:**

8. Aboneler → **Tatilleri uygula**. Tatil satırlarını gir (tarih, ad, tekrarlayan mı).
9. **Hedef seçimi — patlama yarıçapı.** Üç seçenek: seçili aboneler / bir bayinin tüm
   aboneleri / **tüm merkez**. Her seçenekte **kaç aboneye uygulanacağı ekranda yazar.** 📸
   > *"Bir bayi ile tüm merkez arasında üç basamak fark var. Onaylamadan önce sayıyı okuyun."*
10. Onay **üçüncü seviyedir**: sayıyı yazmadan düğme açılmaz.
11. **Sonuç raporu:** kaça uygulandı, kaçı atlandı, **hangi gerekçeyle atlandı.** 📸
    *"'500 aboneden 412'sine uygulandı, kalan 88'i şu yüzden atlandı' — işe yarayan cevap
    budur."*

**Bunu söyle:** *"Sihirbazda ileri atlanamaz, geri gidilebilir. Her adım bir sonrakinin
dayanağıdır."*

**Kontrol:** *"'Tüm merkez' seçtin ve ekranda 1.240 yazıyor. Onay düğmesi neden hâlâ kapalı?"*

---

### Modül 11 — Rehber (~6 dk)

**Ön koşul:** Modül 1. **Yetki:** `customers:read` / `dealers:read`.

**Amaç:** Müşteri, bayi ve mobil kullanıcı kayıtlarını bulmak ve düzenlemek.

**Adımlar:**

1. Rehber, üç sekme: **Müşteriler · Bayiler · Mobil Kullanıcılar**. Arama kutusu her sekmede.
2. **Sonsuz kaydırma:** liste toplam sayı vermez, aşağı indikçe yükler. *"'Kaç kayıt var'
   sorusunun cevabı bu ekranda yoktur."*
3. Yeni müşteri / yeni bayi oluştur. **Mobil kullanıcı burada oluşturulmaz** — abone
   kaydından bağlanır. Sekmede oluştur düğmesinin **olmadığını** göster.
4. Bayi detayı: **logo yükle**, önizle. Bayinin abone numarası bloklarını gösteren panel —
   Modül 10'daki numara havuzuyla bağla.
5. Mobil kullanıcı detayı: düzenle, **parola sıfırla**, abone bağlantısını kaldır.
6. **Silme onayı yan etkileri listeler:** "emin misiniz?" değil, "şu kayıtlar şöyle
   etkilenecek" der. Okumadan onaylatma.

**Bunu söyle:** *"Rehber üç ayrı kayıt tipidir ve üçü de aboneye bağlanır; abone rehberden
değil, rehber aboneden anlam kazanır."*

**Kontrol:** *"Bir mobil kullanıcıyı nasıl oluşturursun?"* (Cevap: rehberden değil, abone
kaydından bağlayarak.)

---

## 6. Kapsam dışı — hata ve istisna eğitimi

Aşağıdakiler bu materyalde **bilerek yoktur**. Hepsi ekranın gerçek davranışıdır ve
öğretilmelidir; ama onboarding'in değil, **ikinci materyalin** konusudur. Listeyi burada
tut ki hiçbiri unutulmasın:

| Konu | Nerede geçerdi | Neden ayrı |
|---|---|---|
| Hatalı giriş, korelasyon kimliği kopyalama | Modül 1 | İlk gün gereken bilgi değil; destek süreciyle birlikte anlatılmalı |
| Canlılık göstergesinin diğer üç hâli (yoklama, çevrimdışı, çok fazla sekme) | Modül 1 | "Ekran çalışmıyor" refleksi ayrı bir derstir |
| Çevrimdışıyken yazma işlemlerinin reddedilmesi | Modül 3 | Aynı |
| Kuyruğun 100 satırda kesilmesi ve "sınırlı" uyarısı | Modül 2 | Alarm fırtınası senaryosu; kıdemli operatör konusu |
| Alarm sesinin tarayıcı tarafından engellenmesi, ses dosyasının yüklenememesi | Modül 2 | İki ayrı arıza; ayrı sahne ister |
| Kilidi zorla alma, kilidin sizden alınması, "zaten işlenmiş" alarm | Modül 3 | Çakışma yönetimi — kendi başına bir modül |
| Bayat veri şeridi (toplu işlemler ekranı) | Modül 6 | Aynı |
| Sekme yüklenemediğinde tek sekmenin hata göstermesi | Modül 9 | Kısmi hata davranışı |
| Bulut aboneleri: kapalı alanlar ve sebebi | Modül 9 | "Neden düzenleyemiyorum" ailesi |
| Alan doğrulama hataları, sunucu reddi, boş/yasak liste hâlleri | Her modül | Tek bir başlık altında toplanmalı |
| Saat dilimi zinciri ve UTC etiketi | Modül 5 | Sorun giderme konusu |
| Yetkisizlik: gizlenen düğme, "bu ekranı görme yetkiniz yok" | Her modül | Yetki eğitimiyle birlikte (yönetici materyali Y2) |

**Ayrıca merkez yönetimi ekranları da kapsam dışıdır** — hata oldukları için değil,
operatörün işi olmadıkları için: raporlar, faturalama, operatör hesabı, roller, vardiya
takvimi, referans verisi ve bakım.
Kaydı: [`EGITIM-YONETICI-KAPSAMI.md`](EGITIM-YONETICI-KAPSAMI.md).

Bu materyalde yalnızca **tek bir istisna** görünür: alarm kuyruğundaki üstü çizili satır
(Modül 2, adım 3). Çünkü o bir hata değil, kuyruğun normal hâlidir — devralma anlatılmaz,
sadece "bu satır başkasının" denir.

---

## 7. Modül → spec eşlemesi

Modüller elle çekilmez: her biri bir Playwright spec'i tarafından anlatımla birlikte
üretilir. Bir modülü değiştirmek, ilgili spec'i değiştirmek demektir.
**On bir modülün spec'i de yazıldı**; sıradaki iş çekim ve seslendirme.

| Modül | Spec | Çıktı |
|---|---|---|
| 1 — Ekran anatomisi | ✅ [`playwright/modul-01-ekran-anatomisi.spec.ts`](playwright/modul-01-ekran-anatomisi.spec.ts) | `playwright/videos/modul-01/` |
| 2 — Alarm kuyruğu | ✅ [`playwright/modul-02-alarm-kuyrugu.spec.ts`](playwright/modul-02-alarm-kuyrugu.spec.ts) | `…/modul-02/` |
| 3 — Alarm işleme | ✅ [`playwright/modul-03-alarm-isleme.spec.ts`](playwright/modul-03-alarm-isleme.spec.ts) | `…/modul-03/` |
| 4 — Telefon | ✅ [`playwright/modul-04-telefon.spec.ts`](playwright/modul-04-telefon.spec.ts) | `…/modul-04/` |
| 5 — Sinyaller | ✅ [`playwright/modul-05-sinyaller.spec.ts`](playwright/modul-05-sinyaller.spec.ts) | `…/modul-05/` |
| 6 — Toplu işlemler | ✅ [`playwright/modul-06-toplu-islemler.spec.ts`](playwright/modul-06-toplu-islemler.spec.ts) | `…/modul-06/` |
| 7 — Ertele, engelle, kayıtlar | ✅ [`playwright/modul-07-kayit-defterleri.spec.ts`](playwright/modul-07-kayit-defterleri.spec.ts) | `…/modul-07/` |
| 8 — Servis ve teknik çalışma | ✅ [`playwright/modul-08-servis.spec.ts`](playwright/modul-08-servis.spec.ts) | `…/modul-08/` |
| 9 — Aboneler | ✅ [`playwright/modul-09-aboneler.spec.ts`](playwright/modul-09-aboneler.spec.ts) | `…/modul-09/` |
| 10 — Yeni abone ve tatil | ✅ [`playwright/modul-10-yeni-abone.spec.ts`](playwright/modul-10-yeni-abone.spec.ts) | `…/modul-10/` |
| 11 — Rehber | ✅ [`playwright/modul-11-rehber.spec.ts`](playwright/modul-11-rehber.spec.ts) | `…/modul-11/` |

Her spec'in tutunduğu `data-testid` kancaları:
[`EGITIM-TESTID-SOZLESMESI.md`](EGITIM-TESTID-SOZLESMESI.md).
Üretim hattı, çalıştırma ve sorun giderme: [`playwright/README.md`](playwright/README.md).

---

## 8. Çekim ve yazım kuralları

- **Ürün adı: "Armikom Konsol"** — giriş ekranında yazan ad budur. "Uygulama", "sistem",
  "panel" deme.
- **Ekrandaki kelimeyi kullan.** "Abone" de, "müşteri" deme (müşteri ayrı bir kayıt
  tipidir). "Kayıt Defterleri" de, "loglar" deme. "Yetki" de, "izin" deme.
- **Ekran boyutu:** 1920×1080 sabit. **Tema:** açık tema; koyu tema yalnızca Modül 1'de bir
  kez gösterilir.
- **Vurgu:** anlatılan öğe kırmızı çerçeveye alınır; tıklanacak öğeye önce imleç götürülür.
  Tek vurgu rengi: kırmızı.
- **Eylem cümlenin başında iner, sonunda değil.** "Notlar sekmesi" deyip cümle bitene kadar
  bekleyip sonra tıklamak, izleyiciye **önce dinletip sonra gösterir** ve cümle boyunca
  ekranı dondurur. Doğrusu: cümle başlar, ilk birkaç kelimeden sonra tıklama iner, kalan
  cümle sonucun üstünde okunur. Yardımcılar bunu kendiliğinden yapar
  (`hoverNarrateAndClick`, `narrateAndDo`, `narrateAndType`).
- **Sessiz eylem yazma.** Cümleler arasında duran bir `dblclick()`, `page.reload()` ya da
  açılır liste seçimi izleyiciye ekranın kendi kendine değiştiğini gösterir. Eylemi ait
  olduğu cümlenin `narrateAndDo` gövdesine koy.
- **Cümleler arası sessizlik tek yerden ayarlanır** (`NARRATION_GAP_MS`, varsayılan 250 ms).
  Spec içinde cümle başına ek bekleme yazma; altmış cümlelik bir modülde 700 ms'lik paylar
  videoya bir dakika ölü hava koyar.
- **Metne göre seçici kullanma.** Arayüz altı dilde render edilecek —
  `getByText('Tamamla')` Almanca render'da düşer. Tek çalışan strateji `data-testid`'dir.
- **Anlatım uzunluğu:** tek seslendirme çağrısı 220 karakteri geçmesin. Uzun açıklamayı
  cümlelere böl ve her cümleye bir eylem eşle.
- **Ekranda görünen sayı, anlatımdaki sayıdan gelmeli.** Sayıyı metne elle yazma; mock'tan
  türet. Aynı şey adlar için de geçerli: "Ahmet Yılmaz" yazma, kadrodan oku (§2.2) — yoksa
  Fransızca render'da seslendirme yanlış ismi söyler.
- **Sahne bekleme koşulu her zaman bir seçicidir.** Sabit süreli bekleme yazma — hızlı
  makinede çalışan, yavaş makinede siyah kare üretir.
- **Koşullu sahne yazma.** `if (görünüyorsa)` ile sarılmış bir sahne, veriyi kaçırdığında
  videodan sessizce düşer ve test yeşil kalır. Veri mock'tan geliyor ve belirlenimli.
- **İngilizce hata kodlarını materyale koyma.** Kullanıcı ekranda yerelleştirilmiş cümleyi
  görür.
- **Format:** modül başına tek video, 15 dakikayı geçirme.
- **Önce tek oturumda izlenebilirliği düşün:** Bölüm A (Modül 1–5) tek oturumda izlenir;
  kalanlar rol paketleri hâlinde dağıtılır.

---

## 9. Materyal bittiğinde kontrol listesi

- [ ] Her modülün amaç cümlesi "kullanıcı … yapabilir" biçiminde yazılmış
- [ ] Bölüm A tek başına izlendiğinde bir operatör vardiyaya çıkabiliyor
- [ ] Hiçbir modülde hata, çakışma veya kesinti sahnesi yok (§6 listesi materyalde geçmiyor)
- [ ] "Açmak kilitlemektir, kapatmak silmektir" cümlesi Modül 3'te geçiyor ve Modül 5'te
      kanıtlanıyor
- [ ] Geri alınamaz dört eylem ayrı uyarı kutusunda: **toplu tamamlama**, **toplu tatil**,
      **fatura oluşturma**, **bakım koşusu**
- [ ] "Her sekme kendi kaydını yapar" Modül 9'da en az iki kez geçiyor
- [ ] "Yetkisiz düğme gizlenir, reddedilmez" Modül 1 ve 13'te geçiyor
- [ ] Ertele ↔ kapanış ertelemesi farkı tek cümlede söylenmiş (Modül 8)
- [ ] Görüşme özetinin **geri alınabildiği** gösterilmiş (Modül 4)
- [ ] Ekran görüntülerinde gerçek müşteri verisi yok
- [ ] Türkçe seri onaylanmadan diğer diller render edilmedi
- [ ] Demo kadrosu her dilde gözden geçirilmiş (§3.2)
- [ ] Terim sözlüğü ek olarak var

---

## 10. Bakım

**Yeniden üretim maliyeti.** Bir modülü baştan çekmek gerekmez: yalnızca anlatım
değiştiyse `npm run video:render -- <modul>` yeter (~1 dk), sahne değiştiyse
`npm run video:capture` + `video:render` (~4 dk). Ayrıntı:
[`playwright/README.md`](playwright/README.md) → "Yakala + üret".

| Konsolda değişen | Güncellenecek modül |
|---|---|
| Birincil menü başlıkları | Modül 1 |
| Üst çubuk veya kullanıcı menüsü | Modül 1 |
| Canlılık göstergesi | Modül 1 (+ hata eğitimi) |
| Alarm kuyruğu sütunları / satır ikonları | Modül 2 |
| Hızlı tamamlama akışı | Modül 2 |
| Alarm çalışma alanı düğmeleri veya sekmeleri | Modül 3 |
| Gelen arama kartı, görüşme paneli | Modül 4 |
| Sinyal filtreleri / dışa aktarma | Modül 5 |
| Toplu işlem grupları | Modül 6 |
| Kayıt defteri sekmeleri | Modül 7 |
| Servis / teknik çalışma alanları | Modül 8 |
| Abone detay sekmeleri | Modül 9 |
| Sihirbaz adımları veya alanları | Modül 10 |
| Rehber sekmeleri | Modül 11 |
| Gösterge paneli sayaçları | Yönetici materyali Y1 |
| Yönetim sekmeleri veya yetki adları | Yönetici materyali Y2 |
| **Mock demo kadrosu** (`src/composables/mockDemo.ts`) | Adı geçen her modül — anlatım metni de |
| **Herhangi bir `data-testid`** | İlgili spec — [`EGITIM-TESTID-SOZLESMESI.md`](EGITIM-TESTID-SOZLESMESI.md) |
| Yeni bir dil eklenmesi | §3 tablosu + `mockDemo.ts` kadrosu + tüm render kuyruğu |

Ekran görüntülerini modül klasörlerinde `modul-09/adim-04.png` gibi numaralı tut; değişen
tek adımın görüntüsünü değiştirmek, tüm modülü yeniden çekmekten ucuzdur.

---

## 11. Terim sözlüğü (materyalin ekine konur)

Kural: **ekranda yazan kelimeyi kullan.** Veritabanı ve API kelimeleri materyale hiç girmez.

| Materyalde kullan | Kullanma | Ne demek |
|---|---|---|
| **Abone** | side, müşteri, tesis | İzlenen yer. Bir panelin bağlı olduğu adres |
| **Abone no** | side no, hesap no | Panelin alıcıya kendini tanıttığı numara. Kurulduktan sonra değişmez |
| **Müşteri** | abone | Aboneye sahip olan taraf. Ayrı bir kayıt tipidir |
| **Bayi** | dealer, kurulumcu | Aboneyi kuran ve bakımını yapan firma |
| **Kişi** | ilgili, yetkili | Alarm olunca **aranacak** kişi. Sözlü parolası vardır |
| **Kullanıcı** (abone altında) | side user | **Anahtar sahibi** — paneli kuran/kapatan kişi |
| **Mobil kullanıcı** | app user | Mobil uygulama hesabı |
| **Alarm** | olay, iş | Operatör müdahalesi gereken sinyal. **Tamamlanınca silinir** |
| **Sinyal** | event, log | Panelden gelen kodlu olay. Kalıcı kayıt budur |
| **Sinyal tipi** | kategori | Sinyalin alarm olup olmayacağını, rengini, önceliğini, sesini belirler |
| **Bölge** | zone | Panel üzerindeki algılama noktası |
| **Çalışma saatleri** | takvim, timetable | Abonenin beklenen açılış/kapanış programı |
| **Kapanış ertelemesi** | closing delay | Beklenen **kapanış saatinin** ötelenmesi |
| **Ertele** | delay | **Bu alarmı** sonraya bırakmak |
| **Sinyal engeli** | block | Bir sinyal kodunun bir süre bastırılması |
| **Teknik çalışma** | bakım modu | Teknisyen çalışırken alarmların bastırıldığı aralık |
| **Saha servisi** | iş emri | Planlanmış teknisyen ziyareti |
| **Alıcı** | receiver | Panel aramalarını karşılayan donanım |
| **İzleme merkezi** | tenant, MC | Kiracı sınırı. Her okuma buna göre süzülür |
| **Yetki** | izin, rol, permission | Oturumun taşıdığı, düğmelerin görünürlüğünü belirleyen kapsam |
| **Kilit** | lock | Operatörün abone üzerindeki çalışma hakkı |
| **Görüşme paneli** | copilot, asistan | Telefon görüşmesini yazıya döken ve özetleyen panel |

**Çeviri notu:** bu sözlüğün sol sütunu her dile çevrilir. Demo verisinin çevrilmesi ayrı
bir karardır ve gerekçesi §3.2'dedir.
