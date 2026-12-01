# Armikom Konsol — Hata ve İstisna Eğitimi (ikinci materyal)

> [`EGITIM-AKISI.md`](EGITIM-AKISI.md) mutlu yolu anlatır: iş doğru gittiğinde ne yapılır.
> **Bu doküman onun ikizidir:** iş doğru gitmediğinde ekranın ne söylediği ve operatörün ne
> yapması gerektiği.
>
> Ayrılığın sebebi pedagojik. Onboarding materyaline hata senaryosu koymak, ilk günden
> "ya bozulursa" refleksi kazandırır ve öğrenme süresini iki katına çıkarır. Operatör
> önce işi öğrenir; istisnaları **vardiyaya çıktıktan sonra**, ikinci oturumda.
>
> **Durum: kapsam listesi.** Bu materyal henüz üretilmedi. Aşağıdaki tablo, mutlu yol
> materyalinden çıkarılan her konunun kaydıdır — hiçbiri unutulmasın diye.

---

## 1. Ön koşul ve ton

- **Ön koşul:** `EGITIM-AKISI.md` Bölüm A (Modül 1–5). İzleyici alarmı açıp kapatmayı
  zaten biliyor.
- **Ton:** panik yok, prosedür var. Her senaryo üç cümlede biter:
  **gördüğün → gerçekte olan → ne yapmalı.**
- **Kural:** her senaryo ekranda **gerçekten üretilir.** Anlatılan ama gösterilmeyen hata,
  operatörün gerçekte karşılaştığında tanımadığı hatadır.

---

## 2. Mock'un yetmediği yer

Konsolun mock istemcisi süreç içidir; HTTP'ye çıkmaz, yani Playwright'ın yakalayacağı bir
istek yoktur. Hata senaryolarının çoğu bu yüzden **iki yoldan biriyle** üretilir:

1. **`forceRealApi(page)`** — `module-harness.ts` içindeki kaçış kapısı: sonraki yüklemede
   konsol gerçek SDK istemcisini kurar, istekler HTTP'ye çıkar ve `page.route` ile 401,
   409, 500 ve korelasyon kimliği uydurulabilir.
2. **Mock'a senaryo eklemek** — kesilmiş kuyruk, ses bayrağı, kilit çakışması gibi
   durumlar `src/composables/mockDemo.ts` kadrosuna ve mock istemciye eklenir.

Hangi senaryonun hangi yolla üretileceği, spec yazılmadan önce kararlaştırılmalı.

---

## 3. Kapsam — senaryo listesi

| Kullanıcının gördüğü | Gerçekte olan | Ne yapmalı |
|---|---|---|
| Giriş reddedildi, kutuda uzun bir kimlik | Kimlik doğrulama hatası + **korelasyon kimliği** | Kimliği kopyala, destek talebine ekle |
| Sağ üstte **"Yoklama"** | Canlı akış yok, ekran periyodik yenileniyor | Çalışmaya devam; gecikme birkaç saniye |
| Sağ üstte **"Çevrimdışı"** | Sunucuya erişilemiyor | Yazma işlemleri reddedilir; işlemi yaptığını varsayma |
| Sağ üstte **"Çok Fazla Sekme"** | Aynı kullanıcı çok oturum açmış | Diğer sekmeleri kapat |
| Altbilgide **"ilk 100 gösteriliyor (sınırlı)"** | Kuyruk sunucuda kesildi | Filtre işe yaramaz — kuyruğu erit: hızlı tamamla ve Toplu İşlemler |
| **Sarı şerit: "sesi aç"** | Tarayıcı otomatik oynatmayı engelledi | Şeride tıkla — o ana kadar konsol sessizdir |
| **Şerit: alarm sesi yüklenemedi** | Ses dosyası indirilemiyor | Yöneticiye bildir; ses ayarı merkezde tanımlı |
| Satırın üstü çizili, açınca kilit sahibi soruluyor | Alarm başka operatörde kilitli | Adı oku, konuş. Zorla alma yalnızca ulaşılamayan operatör için |
| Çalışırken "kilit sizden alındı" | Başka operatör zorla aldı | Notunuz kaydedildi; kuyruğa dönün |
| Alarm açılışta **"zaten işlenmiş"** | Başka operatör önce aldı | Kuyruğa dön, normaldir |
| Kilit düşmüyor, operatör yok | Kilidin **zaman aşımı yoktur** | Başka operatörün zorla alması gerekir |
| Tamamladığım alarmı bulamıyorum | Alarm tamamlanınca **silinir** | Sinyaller ekranından sinyali ve işlem notunu bul |
| Toplu işlemler ekranında sarı şerit | Yeni alarm geldi, ekrandaki sayılar bayat | Yenile — şerit bilerek kendiliğinden yenilenmez |
| Kaydet çalışmıyor, alanlar kırmızı | Sunucu doğrulama hatası | Alanın altındaki mesajı oku; genel hata değil, alan hatası |
| Hata kutusunda uzun bir kimlik | **Korelasyon kimliği** | Kopyala ve destek talebine ekle — bu olmadan iz sürülemez |
| Sekmenin içi boş, "yeniden dene" yazıyor | O sekmenin verisi yüklenemedi; ekran çökmedi | Yeniden dene; diğer sekmeler çalışmaya devam eder |
| Abonede alanlar kapalı, sebebi yazıyor | **Bulut abonesi** — başka yerden yönetiliyor | Düzenleme oradan yapılır |
| Sekmede yaptığım değişiklik gitti | Her sekme **kendi kaydını yapar** | Sekme değiştirmeden kaydet |
| Saatler kaymış görünüyor | Saat dilimi zinciri: Abone → Müşteri → Merkez | Zincirin sonu boşsa ekran **UTC** yazar ve etiketler |
| Düğme yok / menü yok | **Yetki yok** | Yetkilerim ekranına bak, yöneticiden iste |
| "Bu ekranı görme yetkiniz yok" | Rota yetkisi eksik | Aynı — Yetkilerim |
| Üst çubukta **vardiya dışı** rozeti | Çalışma takvimi dışında giriş; oturum salt okunur | Vardiya saatini yöneticiye sor |
| Aramalar listesi eksik | Başka ekrandan **filtreli** gelindi | Filtreyi temizle |
| Abone listesi toplam vermiyor | Sonsuz kaydırma sayfalaması | Toplam yoktur; aşağı kaydır |
| Bir alarm hiç gelmedi | Sinyal **engelli** veya abone **teknik çalışmada** | Kayıtlar → Sinyal Engelleri; Servis → Teknik Çalışma |
| Alarm geldi ama abone pasif | Pasif abone sinyali | Kayıtlar → Pasif Abone Sinyalleri |
| Görüşme panelinde "bağlantı bozuldu" rozeti | Görüşme kanalının bir ucu düştü | Panel yarım kaldı; işlem notunu elle yaz |

---

## 4. Önerilen modül bölünmesi

| Modül | Konu | Süre |
|---|---|---|
| H1 | Ekran bana ne söylüyor: canlılık, kesilmiş liste, bayat veri | ~8 dk |
| H2 | Ses: engellenen ses, yüklenemeyen ses | ~4 dk |
| H3 | Çakışma: kilit devralma, kilidin alınması, zaten işlenmiş alarm | ~8 dk |
| H4 | Kaydedemiyorum: alan hataları, kapalı alanlar, sekme hataları | ~7 dk |
| H5 | Göremiyorum: yetki, vardiya kısıtı, filtreli liste | ~6 dk |
| H6 | Destek talebi: korelasyon kimliği, ne yazılır, neye bakılır | ~5 dk |

**Toplam ~38 dk.** Tek oturumda izlenebilir; mutlu yol materyalinin Bölüm A'sıyla aynı
uzunlukta olması bilinçli — operatör ilk haftasında iki oturum izler.

---

## 5. Üretim notu

Bu materyal üretilirken [`EGITIM-AKISI.md`](EGITIM-AKISI.md) §8'deki çekim ve yazım
kuralları aynen geçerlidir: 1920×1080, açık tema, testid seçiciler, mock kadrosundan
türetilen sayılar ve adlar, 220 karakterlik anlatım cümleleri.
