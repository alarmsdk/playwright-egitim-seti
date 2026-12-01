# Armikom Konsol — Merkez Yöneticisi Eğitimi Kapsamı (üçüncü materyal)

> [`EGITIM-AKISI.md`](EGITIM-AKISI.md) **operatör** eğitimidir: bir vardiyanın konsolda
> geçen kısmı — alarm, telefon, sinyal, servis, abone ve rehber dâhil.
>
> Bu doküman, operatörün hiç girmediği iki ekranı toplar: **merkezin durumunu okumak**
> (raporlar, faturalama) ve **merkezi yönetmek** (operatör hesabı, rol, vardiya takvimi,
> referans verisi, bakım).
>
> Ayrılığın sebebi basit: bunları bir operatör yapmaz. Onboarding materyaline koymak,
> vardiyaya çıkacak kişiye hiç kullanmayacağı ekranları izletmek olurdu.
>
> **Durum: kapsam listesi.** Bu materyal henüz üretilmedi. Aşağıdaki iki bölüm operatör
> materyalinden çıkarılan içeriğin kaydıdır — kaybolmasın diye, yazıldıkları hâliyle
> duruyorlar.
>
> Üretilirken [`EGITIM-AKISI.md`](EGITIM-AKISI.md) §8'deki çekim ve yazım kuralları aynen
> geçerlidir: 1920×1080, açık tema, testid seçiciler, `mockDemo.ts` kadrosundan türetilen
> ad ve sayılar, 220 karakterlik anlatım cümleleri. Kancalar
> [`EGITIM-TESTID-SOZLESMESI.md`](EGITIM-TESTID-SOZLESMESI.md) §13–14'te.

---

## Hedef kitle

| Rol | Bölümler | Süre |
|---|---|---|
| **Merkez yöneticisi** | Y1 → Y2 | ~17 dk |

Ön koşul operatör materyalinin **Modül 1'idir**: ekranı tanımadan rol tanımlanmaz.

---

## Bölümler

### Y1 — Raporlar ve faturalama (~7 dk)

**Ön koşul:** operatör materyali Modül 1. **Yetki:** `reports:read`.

**Amaç:** Merkezin durumunu tek ekrandan okumak; fatura üretiminin ne kadar ağır bir işlem
olduğunu anlamak.

**Adımlar:**

1. Raporlar → **Gösterge Paneli**. Üç canlı sayaç: aktif alarmlar, bugünkü olaylar, aktif
   sinyaller. Dakikada bir tazelenir. Kuyruktaki satır sayısıyla aynı olduğunu göster.
2. **Neden yalnızca üç sayaç var?** Bunu materyalde açıkla:
   > *"Sunucuda zaman serisi verisi yok. Üç anlık sayıdan çizilmiş bir eğilim çizgisi
   > uydurmadır — ve bir alarm merkezinde uydurma grafiğe göre karar verilir. Bu yüzden yok."*
3. Abone durum kartları: toplam, aktif, pasif, sistem açık/kapalı, teknik serviste, sinyal
   yok, iletişim kayıp.
4. **Bir karta tıkla → o sayının içindeki abonelere git.** 📸 Mutlaka göster — "çıkmaz sokak
   sayı yok" ilkesi.
5. **Bayi İstatistikleri** sekmesi: bayi kırılımında sayılar.
6. **Faturalama:** dönem seç → **oluştur**. Üçüncü seviye onay. Sonuç özeti.

**Bunu söyle:** *"Fatura oluşturma geri alınamaz ve muhasebeye giden bir çıktı üretir.
Dönemi iki kez kontrol edin."*

**Kontrol:** *"'İletişim kayıp: 14' yazıyor. Bu on dört aboneyi nasıl listelersin?"*

---

### Y2 — Yönetim: operatör, rol ve vardiya (~10 dk)

**Ön koşul:** operatör materyali Modül 1. **Yetki:** `admin:users`, `system:admin`.

**Amaç:** Merkez yöneticisi operatör hesabı açabilsin, yetki verebilsin, vardiya takvimi
kurabilsin.

**Adımlar:**

1. Yönetim ekranı, sekmeler: **Operatörler · Roller · Çalışma Takvimleri · Yetkilerim ·
   Referans Verisi · İstemci Ayarları · Sistem Sağlığı · Bakım**. Sekmeler yetkiye göre
   görünür — kendi ekranında hangilerinin olduğunu söyle.
2. **Operatör aç:** kullanıcı adı, parola, dahili, izleme merkezi, roller, çalışma takvimi,
   **ses uyarısı** kutusu. Kaydet.
3. **Roller:** bir rolü aç. Yetkiler **gruplanmış** gelir ve her yetkinin **ne yaptığını
   yazan bir açıklaması** vardır; grup başlığındaki **tümünü seç / tümünü temizle** ile
   toplu işaretlenir. 📸 Bir yetkiyi ekle, kaydet.
   *"Rol bir yetki kümesidir. Bir operatörün göremediği düğmenin cevabı burada."*
4. **Yetkilerim:** kendi yetkilerini göster; operatör materyali Modül 1'deki ekranın yönetici gözüyle hâli.
5. **Çalışma takvimi:** gün gün başlangıç/bitiş, hafta içi toplu uygulama, **gece aşan
   vardiya** kutusu. 📸 *"22:00–06:00 vardiyası, gece aşan kutusu işaretlenmezse hiçbir
   saati kapsamaz."*
   Takvim dışında giriş yapan operatörün üst çubuğunda **vardiya dışı** rozeti belirir ve
   oturum salt okunur olur — bir cümleyle söyle.
6. **Referans Verisi:** sinyal tipleri, açıklamalar, kategoriler. operatör materyali Modül 2'deki satır
   renklerinin ve hızlı tamamlama listesinin kaynağı burasıdır — iki ekranı bağla.
7. **Bakım sekmesi:** toplu değiştirme ve parola karma. **Önce deneme (dry run), sonra
   gerçek koşu.** 📸 Deneme çıktısını göster, sonra gerçek koşuyu.
8. **Sistem Sağlığı:** genel durum ve bileşen kırılımı.

**Bunu söyle:** *"Konsol yetkisiz düğmeyi gizler, tıklattırıp reddetmez. 'Göremiyorum'
diyen operatörün cevabı Roller ve Yetkilerim ekranlarındadır."*

**Kontrol:** *"Bir operatör 'Toplu İşlemler' menüsünü göremiyor. Nereye bakarsın?"*

---
