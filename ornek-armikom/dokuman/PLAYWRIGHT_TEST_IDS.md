# Armikom.Open.Vue — Playwright Otomasyon & `data-testid` Referans Kılavuzu

Bu doküman, `Armikom.Open.Vue` konsolu üzerinde **Playwright** ile uçtan uca (E2E) web otomasyon testleri yazmak için kullanılan tüm `data-testid` seçicilerini, ekran bazlı akışları ve örnek test kodlarını içerir.

---

## 1. Genel Kurallar & Playwright Kullanım Standardı

Playwright testlerinde elementleri seçerken varsayılan ve önerilen yöntem `page.getByTestId(...)` API'sidir:

```typescript
import { test, expect } from '@playwright/test';

test('örnek test', async ({ page }) => {
  // Statik test ID seçimi
  await page.getByTestId('login-username').fill('operator1');

  // Dinamik test ID seçimi
  const alarmId = 'alarm-123';
  await page.getByTestId(`quick-complete-btn-${alarmId}`).click();
});
```

### Standartlandırma Kuralları:
- Tüm statik test ID'leri **kebab-case** formatındadır (örn. `alarm-complete-button`, `quick-complete-modal`).
- Dinamik test ID'leri anahtar kelime ve ID birleşimidir (örn. `:data-testid="\`user-row-${user.id}\`"`, `:data-testid="\`email-cell-${category.id}-${email}\`"`).
- Dialog ve Drawer kapatma butonları `-close-x` veya `-close-btn`, iptal butonları `-cancel` veya `-abort-button`, onay/gönder butonları `-submit` veya `-confirm` son ekine sahiptir.
- Sekme çubukları `-tab-nav`, formlar `-form`, arama/filtre formları `-filter-form` ile adlandırılmıştır.

---

## 2. Ekran ve Bileşen Bazlı Test ID Listesi

### 2.1. Giriş & Genel Kabuk (Auth & AppShell)

#### `LoginView.vue` (Giriş Ekranı)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `login-form` | `<form>` | Giriş formu konteyneri |
| `login-username` | `<input>` | Kullanıcı adı giriş alanı |
| `login-password` | `<input>` | Şifre giriş alanı |
| `login-remember-me` | `<input type="checkbox">` | Beni hatırla onay kutusu |
| `login-submit` | `<button>` | Giriş yap butonu |
| `login-error` | `<div>` | Hata mesajı bildirim alanı |
| `login-correlation-id` | `<span>` | Hata korelasyon ID (Correlation ID) |
| `login-copy-correlation-id`| `<button>` | Korelasyon ID kopyalama butonu |

#### `ForbiddenView.vue` (Yetkisiz Erişim)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `forbidden-panel` | `<div>` | Yetkisiz erişim paneli (`ForbiddenPanel.vue`) |

#### `AppShell.vue` (Ana Navigasyon & Kullanıcı Menüsü)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `nav-item-alarms` | `<a>` | Alarmlar navigasyon sekmesi |
| `nav-item-signals` | `<a>` | Sinyaller navigasyon sekmesi |
| `nav-item-subscribers` | `<a>` | Aboneler navigasyon sekmesi |
| `nav-item-service` | `<a>` | Servis / İş Emirleri navigasyon sekmesi |
| `nav-item-directory` | `<a>` | Rehber navigasyon sekmesi |
| `nav-item-calls` | `<a>` | Telefon Çağrıları navigasyon sekmesi |
| `nav-item-registers` | `<a>` | Kütükler navigasyon sekmesi |
| `nav-item-reports` | `<a>` | Raporlar navigasyon sekmesi |
| `nav-item-admin` | `<a>` | Sistem Yönetimi sekmesi |
| `user-menu-capabilities` | `<a>` | Kullanıcı yetki ve kapsamlar menü öğesi |
| `user-menu-logout` | `<button>` | Çıkış yap (Logout) butonu |

#### Ortak Paylaşılan Bileşenler (Shared Components)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `app-grid` | `<div>` | TanStack tabanlı genel tablo ızgarası |
| `app-grid-quick-search` | `<input>` | Tablo içi hızlı metin arama |
| `app-grid-clear-search` | `<button>` | Hızlı arama temizleme butonu |
| `app-grid-retry-btn` | `<button>` | Tablo yükleme hatası yeniden deneme butonu |
| `app-grid-page-size` | `<select>` | Sayfa satır boyutu seçimi |
| `app-grid-first-page` | `<button>` | İlk sayfaya git |
| `app-grid-prev-page` | `<button>` | Önceki sayfaya git |
| `app-grid-next-page` | `<button>` | Sonraki sayfaya git |
| `app-grid-last-page` | `<button>` | Son sayfaya git |
| `app-form` | `<form>` | Standart form wrapper konteyneri |
| `form-field-<field>` | `<div>` | Form alanı sarmalayıcısı (örn. `form-field-name`) |
| `autocomplete-chip-input` | `<div>` | Etiket/Çip tabanlı çoklu seçim alanı |
| `chip-tag-<item>` | `<span>` | Eklenmiş çip etiketi |
| `chip-remove-<item>` | `<button>` | Çip kaldırma butonu |
| `chip-input` | `<input>` | Yeni çip arama / ekleme alanı |
| `chip-option-<item>` | `<div>` | Açılır listeden çip seçeneği |
| `searchable-select` | `<div>` | Arama özellikli combobox bileşeni |
| `searchable-select-input` | `<input>` | Combobox arama / filtreleme girişi |
| `searchable-select-clear` | `<button>` | Combobox seçimi temizleme butonu |
| `searchable-select-option-<id>` | `<div>` | Açılır seçenek öğesi |
| `rtf-editor` | `<div>` | Zengin metin (RTF) editörü |
| `rtf-editor-clear` | `<button>` | RTF metnini temizleme butonu |
| `rtf-viewer` | `<div>` | Zengin metin (RTF) görüntüleyicisi |
| `confirm-dialog` | `<div>` | Güvenlikli 3-tier onay modalı |
| `confirm-dialog-close-x` | `<button>` | Onay modalı başlık kapatma butonu |
| `confirm-dialog-input` | `<input>` | Tier-3 onay retype giriş alanı |
| `confirm-dialog-submit` | `<button>` | Onaylama butonu |
| `confirm-dialog-cancel` | `<button>` | İptal / Vazgeç butonu |
| `error-toast` | `<div>` | Hata bildirim kutusu |
| `user-menu-mc` | `<span>` | Kullanıcı menüsünde bağlı izleme merkezi adı |
| `user-menu-font-scale` | `<span>` | Yazı ölçeği yüzdesi |
| `user-menu-font-increase` | `<button>` | Yazıyı büyüt |
| `user-menu-font-decrease` | `<button>` | Yazıyı küçült |
| `user-menu-theme-toggle` | `<button>` | Koyu/açık tema anahtarı (menü içinde) |
| `shift-restricted-indicator` | `<div>` | Vardiya dışı oturum rozeti |
| `open-tabs-guard` / `open-tab-label` | `<div>` / `<li>` | Açık alarm sekmesi uyarısı |
| `toast-copy-correlation-id` | `<button>` | Hata korelasyon ID kopyalama butonu |
| `toast-close-btn` | `<button>` | Hata bildirimini kapat butonu |
| `idle-warning` | `<div>` | Hareketsizlik uyarısı (kilitten önce) |
| `idle-stay` | `<button>` | "Açık kal" — sayacı sıfırlar |
| `idle-lock` | `<div>` | Kilit ekranı örtüsü |
| `idle-still-listening` | `<p>` | "Alarm akışı açık" satırı |
| `idle-lock-form` | `<form>` | Kilit açma şifre formu |
| `idle-password` | `<input>` | Kilit açma şifre alanı |
| `idle-unlock` | `<button>` | Kilidi aç butonu |
| `idle-error` | `<div>` | Yanlış parola bildirimi |

---

### 2.2. Alarmlar Modülü (Alarms Feature)

#### `AlarmSplitLayout.vue` & `AlarmTabBar.vue`
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `alarm-split-layout` | `<div>` | Bölünmüş alarm düzeni ana konteyneri |
| `alarm-queue-container` | `<div>` | Sol taraf alarm kuyruğu paneli |
| `alarm-workspace-container`| `<div>` | Sağ taraf alarm çalışma alanı paneli |
| `alarm-tab-bar` | `<div>` | Çalışma alanı üst sekme çubuğu |
| `alarm-tab-queue` | `<button>` | Kuyruk sekmesine geçiş butonu |
| `alarm-tab-<alarmId>` | `<button>` | Açık alarm çalışma alanı sekmesi |
| `data-row-id` (öznitelik) | `<tr>` | Izgara satırının kayıt kimliği — belirli satırı seçmenin dile bağlı olmayan yolu |
| `quick-complete-context-menu` | `<div>` | Satıra sağ tık ile açılan hızlı tamamlama menüsü |
| `ctx-quick-complete-search` | `<input>` | Sağ tık menüsündeki açıklama araması |
| `ctx-quick-complete-<expId>` | `<button>` | Sağ tık menüsündeki açıklama seçeneği |
| `explanation-context-menu` | `<div>` | İşlem notu kutusunda sağ tık menüsü |
| `explanation-item-<expId>` | `<button>` | Nota eklenecek hazır açıklama |
| `toggle-copilot-panel` | `<button>` | Görüşme panelini açar/kapatır |
| `copilot-conversation-panel` | `<aside>` | Görüşme paneli konteyneri |
| `copilot-live-badge` | `<span>` | Görüşme canlı rozeti |
| `copilot-lines` / `copilot-line-<speaker>` | `<div>` | Konuşma satırları (`operator` / `customer`) |
| `copilot-proposal-<kind>` | `<div>` | Öneri kartı (`info` / `prompt` / `operation`) |
| `copilot-append-action` | `<button>` | Öneri metnini işlem notuna ekler |
| `copilot-run-operation` | `<button>` | Önerilen işlemin penceresini açar (çalıştırmaz) |
| `copilot-summary` | `<div>` | Görüşme özeti |
| `copilot-append-summary` | `<button>` | Özeti işlem notuna ekler |
| `copilot-append-transcript` | `<button>` | Konuşma dökümünü işlem notuna ekler |
| `alarm-summary-inserted` | `<div>` | "Özet eklendi" satırı |
| `alarm-summary-undo` | `<button>` | Eklenen özeti geri alır |
| `alarm-tab-close-<alarmId>`| `<span>` | Alarm sekmesini kapatma butonu |

#### `AlarmQueueView.vue` (Alarm Kuyruğu)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `quick-complete-btn-<id>` | `<button>` | Hızlı alarm tamamlama butonu |
| `alarm-batch-button` | `<button>` | Çoklu/Toplu alarm tamamlama ekranına geçiş |
| `audio-enable-button` | `<button>` | Sesli uyarıları etkinleştirme butonu |
| `alarm-queue-context-menu-backdrop` | `<div>` | Sağ tık bağlam menüsü arka planı |
| `quick-complete-modal` | `<div>` | Hızlı tamamlama açılır modalı |
| `quick-complete-close` | `<button>` | Hızlı tamamlama modalı kapatma |
| `quick-complete-option-<id>`| `<button>` | Önceden tanımlı tamamlama açıklaması seçimi |
| `quick-complete-list` | `<div>` | Açıklama listesi (yazı boyutu bu kapsayıcıya uygulanır) |
| `<önek>-font-decrease` / `<önek>-font-size` / `<önek>-font-increase` | `<button>` / `<span>` / `<button>` | Açıklama listesi yazı boyutu (−, yüzde, +). Tüm açıklama seçicilerinde ortak, `localStorage`'da (`armikom-explanation-font-scale`) saklanır. Önekler: `quick-complete`, `summary-quick-complete`, `alarm-queue-ctx-quick-complete` / `mini-queue-ctx-quick-complete` (sağ tık alt menüsü), `signal-quick-complete`, `explanation-picker`, `explanation-menu` |

#### `AlarmMiniQueue.vue` (Çalışma Alanı Yan Kuyruğu)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `alarm-mini-queue` | `<div>` | Mini kuyruk konteyneri |
| `mini-queue-audio-unavailable` | `<div>` | Ses sistemi tarayıcıda desteklenmiyor uyarısı |
| `mini-queue-audio-blocked` | `<div>` | Ses engellendi uyarısı |
| `mini-queue-enable-audio` | `<button>` | Sesi başlat butonu |
| `mini-queue-loading` | `<p>` | Kuyruk yükleniyor durumu |
| `mini-queue-error` | `<div>` | Kuyruk hata durumu |
| `mini-queue-retry-btn` | `<button>` | Kuyruk yeniden yükleme butonu |
| `mini-queue-empty` | `<p>` | Bekleyen alarm yok durumu |
| `mini-queue-row-<id>` | `<div>` | Mini kuyruk içerisindeki tekil alarm satırı |
| `mini-queue-footer` | `<footer>` | Mini kuyruk alt bilgi çubuğu |

#### `AlarmWorkspaceView.vue` (Alarm Çalışma Alanı)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `alarm-workspace` | `<div>` | Çalışma alanı konteyneri |
| `alarm-workspace-back-btn` | `<button>` | Mobil/dar ekranda kuyruğa geri dön butonu |
| `alarm-take-lock` | `<button>` | Alarm kilidini üzerime al butonu |
| `alarm-locked-by-me` | `<span>` | Kilit bende durum rozeti |
| `open-delay-modal` | `<button>` | Alarmı erteleme modalını aç butonu |
| `open-block-modal` | `<button>` | Alarmı bloke etme modalını aç butonu |
| `open-block-receiver-modal`| `<button>` | Santral bloke modalını aç butonu |
| `alarm-complete-button` | `<button>` | Alarmı sonlandır / tamamla modalını aç butonu |
| `tab-contacts` | `<button>` | Kontak listesi sekmesi |
| `tab-zones` | `<button>` | Bölge (Zone) listesi sekmesi |
| `tab-timetable` | `<button>` | Çalışma saatleri (Timetable) sekmesi |
| `tab-history` | `<button>` | Sinyal geçmişi sekmesi |
| `contact-password-toggle-<rowNo>` | `<button>` | Kontak şifresini gizle/göster butonu |
| `signals-scroll-retry` | `<button>` | Sinyal listesi sonsuz kaydırma hata yeniden deneme |
| `alarm-action-input` | `<textarea>` | Operatör aksiyon notu giriş alanı |
| `alarm-action-error` | `<p>` | Aksiyon notu zorunluluk hatası |
| `explanation-menu-backdrop` | `<div>` | Hazır şablon açıklamaları menü arka planı |
| `delay-modal` | `<div>` | Erteleme modalı |
| `delay-modal-close-btn` | `<button>` | Erteleme modalı kapatma butonu |
| `delay-time-input` | `<input>` | Erteleme süresi |
| `delay-unit-select` | `<select>` | Erteleme zaman birimi (Dakika/Saat) |
| `delay-submit-button` | `<button>` | Ertelemeyi onayla butonu |
| `delay-cancel-button` | `<button>` | Ertelemeyi iptal et butonu |
| `block-modal` | `<div>` | Bloke etme modalı |
| `block-modal-close-btn` | `<button>` | Bloke modalı kapatma butonu |
| `block-time-input` | `<input>` | Bloke süresi |
| `block-unit-select` | `<select>` | Bloke zaman birimi |
| `block-submit-button` | `<button>` | Blokeyi onayla butonu |
| `block-cancel-button` | `<button>` | Blokeyi iptal et butonu |
| `complete-modal` | `<div>` | Sonlandırma / Kapatma onay modalı |
| `complete-modal-close-btn` | `<button>` | Sonlandırma modalı kapatma butonu |
| `complete-modal-action-input` | `<textarea>` | Sonlandırma notu |
| `complete-modal-error` | `<p>` | Sonlandırma hata mesajı |
| `complete-modal-submit-button`| `<button>` | Alarmı kapat butonu |
| `complete-modal-cancel-button`| `<button>` | Kapatmaktan vazgeç butonu |

#### `AlarmBatchView.vue` (Toplu Alarm İşlemleri)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `batch-back-button` | `<button>` | Geri dön butonu |
| `batch-selected-count` | `<span>` | Seçilen alarm adedi göstergesi |
| `batch-fetch-candidates` | `<button>` | Aday sinyalleri getir butonu |
| `batch-select-all` | `<input type="checkbox">`| Tüm adayları seç / kaldır |
| `batch-select-cell` | `<td>` | Tablo seçim hücresi |
| `batch-candidate-<signalCode>` | `<tr>` | Toplu işlem adayı satırı |
| `batch-candidate-check-<signalCode>` | `<input type="checkbox">` | Aday sinyal seçim kutusu |
| `batch-action-input` | `<textarea>` | Toplu tamamlama aksiyon açıklaması |
| `batch-complete-submit` | `<button>` | Toplu sonlandırmayı uygula butonu |
| `batch-delay-input` | `<input>` | Toplu erteleme süresi (dakika) |
| `batch-delay-submit` | `<button>` | Toplu ertelemeyi uygula butonu |

#### `ClosingDelayDialog.vue` (Kapanış Gecikmesi)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `closing-delay-dialog` | `<div>` | Kapanış gecikmesi diyalog konteyneri |
| `closing-delay-close-x` | `<button>` | Başlık kapat butonu |
| `closing-delay-form` | `<form>` | Gecikme formu |
| `closing-delay-zone` | `<p>` | Abonenin IANA zaman dilimi bilgisi |
| `closing-delay-mode-<mode>` | `<input type="radio">`| Gecikme modu seçimi (örn. `FixedTime`, `Relative`) |
| `closing-delay-duration` | `<div>` | Süre giriş bloğu |
| `closing-delay-time` | `<input>` | Süre miktarı |
| `closing-delay-unit` | `<select>` | Süre birimi |
| `closing-delay-date` | `<input type="datetime-local">` | Sabit tarih/saat seçimi |
| `closing-delay-note` | `<textarea>` | Gecikme açıklaması |
| `closing-delay-note-counter` | `<p>` | Karakter sayacı |
| `closing-delay-retry-btn` | `<button>` | Hata yeniden deneme butonu |
| `closing-delay-cancel` | `<button>` | İptal butonu |
| `closing-delay-submit` | `<button>` | Kapanış gecikmesini kaydet butonu |

---

### 2.3. Aboneler Modülü (Subscribers Feature)

#### `SubscribersView.vue` (Abone Listesi & Filtreler)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `subscribers-tab-nav` | `<nav>` | Üst sekme navigasyon çubuğu |
| `subscribers-filter-form` | `<form>` | Abone filtre formu |
| `sides-q` | `<input>` | Abone arama metin kutusu |
| `sides-filter-active` | `<select>` | Aktif / Pasif filtre seçimi |
| `sides-filter-approved` | `<select>` | Onaylı / Onaysız filtre seçimi |
| `sides-filter-submit` | `<button>` | Filtreleri uygula butonu |
| `side-approve-<id>` | `<button>` | Onaysız aboneyi doğrudan onaylama butonu |
| `open-create-side` | `<a>` | Yeni abone oluşturma sihirbazı butonu |
| `open-apply-holidays` | `<a>` | Tatil takvimi toplu uygulama butonu |
| `sides-toggle-advanced-search` | `<button>` | Gelişmiş arama panelini aç / kapat |
| `sides-advanced-search-panel` | `<div>` | Gelişmiş arama paneli |
| `sides-adv-<alan>` | `AutocompleteChipInput` / `<input>` | Gelişmiş arama alanı (`dealer`, `customer`, `brand`, `model`, `protocol`, `city`, `district`, `region`, `accountType`, `sideType`, `center`, `installer`, `name`, `address`, `serialNumber`, `comment`, `phone`) |
| `sides-adv-<metin alanı>-op` | `<select>` | Metin alanı için içerir / içermez seçimi |
| `sides-adv-side-no-from` · `sides-adv-side-no-to` | `<input>` | Abone no aralığı |
| `sides-adv-date-field` · `sides-adv-date-from` · `sides-adv-date-to` | `<select>` / `<input>` | Tarih alanı ve aralığı |
| `sides-adv-is-open` · `sides-adv-never-signalled` · `sides-adv-cloud-alarm` | `<select>` | Sistem / sinyal / bulut durumu filtreleri |
| `sides-clear-advanced-filters` | `<button>` | Gelişmiş filtreleri temizle |
| `sides-adv-mix-hint` | `<p>` | Dahil / hariç kuralını anlatan tek cümle |
| `sides-filter-summary` | `<div>` | Aktif filtrelerin özet satırı |
| `filter-token-<kind>:<id>` · `filter-token-remove-<kind>:<id>` | `<span>` / `<button>` | Tek bir filtre kriteri ve kaldırma butonu |
| `sides-selection-summary` · `sides-clear-selection` | `<div>` / `<button>` | Seçili satır sayısı ve seçimi temizleme |
| `open-side-batch-update` | `<button>` | Toplu güncelleme diyaloğunu açar (`sides:write`) |

#### `SideBatchUpdateDialog.vue` (S-200 Toplu Güncelleme)

| Test ID | Element | Açıklama |
|---|---|---|
| `side-batch-update-dialog` | `<div role="dialog">` | Toplu güncelleme diyaloğu |
| `side-batch-form` | `<form>` | Diyalog formu |
| `side-batch-scope-selected` · `side-batch-scope-matching` | `<input type="radio">` | Kapsam: seçili satırlar veya aramanın tüm sonuçları |
| `side-batch-requires-filter` | `<p>` | Filtre yokken kapsamın neden kapalı olduğunu söyler |
| `side-batch-enable-<alan>` | `<input type="checkbox">` | İlgili alanın değiştirileceğini işaretler |
| `side-batch-value-<alan>` | `SearchableSelect` / `<input>` | Atanacak değer; boş bırakılırsa alan temizlenir |
| `side-batch-no-changes` | `<p>` | Hiçbir alan seçilmediğinde çıkan uyarı |
| `side-batch-failures` | `<div>` | Sunucunun atladığı aboneler ve nedenleri |
| `side-batch-error` | `<div>` | Hata mesajı ve correlation id |
| `side-batch-submit` · `side-batch-cancel` · `side-batch-close` | `<button>` | Uygula / vazgeç / kapat |

#### `CreateSubscriberView.vue` (Yeni Abone Oluşturma)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `create-side-form` | `<form>` | Abone oluşturma sihirbaz formu |
| `create-side-next` | `<button>` | Sonraki adım butonu |
| `create-side-back` | `<button>` | Önceki adım butonu |
| `create-side-submit` | `<button>` | Aboneyi kaydet butonu |

#### `SubscriberDetailView.vue` (Abone Detayı)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `subscriber-tab-nav` | `<nav>` | Abone içi sekme navigasyonu |
| `subscriber-back-button` | `<button>` | Abone listesine geri dön butonu |
| `subscriber-approve-button` | `<button>` | Aboneyi onayla butonu |
| `subscriber-deactivate-button` | `<button>` | Aboneyi pasife al butonunu aç |
| `subscriber-activate-button` | `<button>` | Aboneyi aktife al butonunu aç |
| `deactivate-category` | `<select>` | Pasife alma nedeni kategorisi |
| `deactivate-note` | `<input>` | Pasife alma açıklaması |
| `deactivate-continue-button` | `<button>` | Pasife almayı onayla butonu |
| `deactivate-abort-button` | `<button>` | Pasife almayı iptal et butonu |
| `activate-category` | `<select>` | Aktife alma nedeni kategorisi |
| `activate-note` | `<input>` | Aktife alma açıklaması |
| `activate-continue-button` | `<button>` | Aktife almayı onayla butonu |
| `activate-abort-button` | `<button>` | Aktife almayı iptal et butonu |
| `delete-side` | `<button>` | Aboneyi sil (Tier-3) butonu |
| `open-clone-dialog` | `<button>` | Aboneyi klonla diyalogu |
| `open-partition-dialog` | `<button>` | Yeni partition (bölüm) diyalogu |
| `open-sms-dialog` | `<button>` | SMS gönder diyalogu |
| `open-push-dialog` | `<button>` | Push bildirim gönder diyalogu |
| `open-start-tech-work` | `<button>` | Teknik çalışma başlat butonu |
| `open-create-service` | `<button>` | Servis / İş emri oluştur butonu |
| `suppression-badge` | `<div>` | Aktif teknik çalışma / bastırma uyarısı |
| `end-suppression-button` | `<button>` | Teknik çalışmayı sonlandır butonu |
| `subscriber-delay-close-x` | `<button>` | Sinyal erteleme modalı kapat butonu |
| `subscriber-delay-cancel` | `<button>` | Sinyal erteleme iptal butonu |
| `subscriber-block-close-x` | `<button>` | Sinyal bloke modalı kapat butonu |
| `subscriber-block-cancel` | `<button>` | Sinyal bloke iptal butonu |

#### `SideOverviewForm.vue` (Abone Genel Bilgileri Formu)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `side-overview-form` | `<div>` | Genel bilgiler formu |
| `overview-edit` | `<button>` | Düzenleme modunu aç |
| `overview-save` | `<button>` | Düzenlemeleri kaydet |
| `overview-cancel` | `<button>` | Düzenlemelerden vazgeç |
| `overview-name` | `<input>` | Abone adı |
| `overview-address` | `<input>` | Abone adresi |
| `overview-serial-number` | `<input>` | Panel seri numarası |
| `overview-brand` | `<select>` | Panel markası |
| `overview-model` | `<select>` | Panel modeli |
| `overview-protocol` | `<select>` | Panel iletişim protokolü |
| `overview-city` | `<select>` | İl seçimi |
| `overview-district` | `<select>` | İlçe seçimi |
| `overview-region` | `<select>` | Bölge seçimi |
| `overview-account-type` | `<select>` | Hesap tipi |
| `overview-side-type` | `<select>` | Abone tipi |
| `overview-sys-phone` | `<input>` | Sistem / Panel telefon hattı |
| `overview-mobile-phone` | `<input>` | İrtibat cep telefonu |
| `overview-safe-password` | `<input>` | Güvenlik / Şifre |
| `overview-identity-no` | `<input>` | TC / Vergi Kimlik No |
| `overview-police-station-no`| `<input>` | Bağlı karakol / telsiz kodu |
| `overview-arm-type` | `<input>` | Kurma tipi |
| `overview-time-zone` | `<input>` | IANA Zaman dilimi (örn. `Europe/Istanbul`) |
| `overview-timeout-duration` | `<input>` | Sinyal kesilme zaman aşımı (dk) |
| `overview-gprs-timeout` | `<input>` | GPRS kesilme zaman aşımı (dk) |
| `overview-gprs` | `<input type="checkbox">` | GPRS aktiflik durumu |
| `overview-install-date` | `<input type="date">` | Montaj tarihi |
| `overview-start-date` | `<input type="date">` | Hizmet başlangıç tarihi |
| `overview-end-date` | `<input type="date">` | Hizmet bitiş tarihi |
| `overview-comment` | `<textarea>` | Operatör genel notu |

#### `EntityTableEditor.vue` (Kontaklar, Bölgeler, Notlar Satır İçi Editörü)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `entity-table-editor` | `<div>` | Varlık tablosu editör konteyneri |
| `editor-create` | `<button>` | Yeni satır ekleme butonunu aç |
| `row-<id>` | `<tr>` | Tablo veri satırı |
| `move-up-<id>` | `<button>` | Satır sırasını yukarı taşı |
| `move-down-<id>` | `<button>` | Satır sırasını aşağı taşı |
| `reveal-<id>` | `<button>` | Maskeli şifreyi göster/gizle |
| `edit-<id>` | `<button>` | Satırı düzenleme moduna al |
| `delete-<id>` | `<button>` | Satırı sil (Tier-2/3 onaylı) |
| `editor-submit` | `<button>` | Satır düzenleme/eklemeyi kaydet |
| `editor-cancel` | `<button>` | Satır düzenleme/eklemeyi iptal et |

#### `CloneSideDialog.vue` (Abone / Partition Klonlama)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `clone-side-dialog` | `<div>` | Klonlama diyalog konteyneri |
| `clone-side-close-x` | `<button>` | Başlık kapatma butonu |
| `clone-side-form` | `<form>` | Klonlama formu |
| `partition-part-no` | `<input>` | Yeni partition (bölüm) numarası |
| `clone-name` | `<input>` | Yeni abone adı |
| `clone-section-<key>` | `<input type="checkbox">`| Klonlanacak modül seçimi (kontaklar, bölgeler vs.) |
| `clone-side-cancel` | `<button>` | İptal butonu |
| `clone-submit` | `<button>` | Klonlamayı başlat butonu |

#### `SideNoPicker.vue` (Abone No Seçici & Havuz)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `side-no-picker` | `<div>` | Abone no seçici konteyneri |
| `side-no-input` | `<input>` | Abone numarası giriş alanı |
| `side-no-propose` | `<button>` | Sıradaki boş numarayı öner |
| `side-no-range-start` | `<input>` | Numarataj aralık başlangıcı |
| `side-no-range-end` | `<input>` | Numarataj aralık bitişi |
| `side-no-reload` | `<button>` | Aralık durumlarını yeniden yükle |
| `side-no-retry` | `<button>` | Hata durumunda yeniden dene |
| `side-cell-<no>` | `<button>` | Matris üzerindeki tekil abone numarası hücresi |

#### `EmailRulePivotGrid.vue` & `SmsRulePivotGrid.vue` (Bildirim Matrisleri)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `email-pivot-grid` / `sms-pivot-grid` | `<div>` | Bildirim kuralları pivot matrisi |
| `email-bootstrap-cancel` / `sms-bootstrap-cancel` | `<button>` | İlk kural ekleme sihirbazı iptal butonu |
| `email-pivot-add-category` / `sms-pivot-add-category` | `<button>` | Matrise yeni alarm kategorisi satırı ekle |
| `email-pivot-new-category-select` / `sms-pivot-new-category-select` | `<select>` | Eklenecek kategori seçimi |
| `email-pivot-confirm-add-category` / `sms-pivot-confirm-add-category` | `<button>` | Kategori satırı eklemeyi onayla |
| `email-add-cancel` / `sms-add-recipient-cancel` | `<button>` | Alıcı ekleme iptal butonu |
| `email-add-category-cancel` / `sms-add-category-cancel` | `<button>` | Kategori ekleme iptal butonu |
| `email-cell-<categoryId>-<email>` | `<label>` | E-posta bildirim hücresi tetikleyicisi |
| `cell-<categoryId>-<recipientKey>` | `<label>` | SMS bildirim hücresi tetikleyicisi |
| `remove-email-<email>` / `remove-recipient-<key>` | `<button>` | Alıcı sütununu kaldır |
| `remove-email-category-<id>` / `remove-category-<id>` | `<button>` | Kategori satırını kaldır |

#### `TimetableEditor.vue` (Çalışma Saatleri Haftalık Editörü)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `timetable-editor` | `<div>` | Çalışma saatleri tablosu |
| `timetable-edit` | `<button>` | Düzenleme moduna geç |
| `timetable-save` | `<button>` | Haftalık takvimi kaydet |
| `timetable-cancel` | `<button>` | Düzenlemeyi iptal et |
| `timetable-copy-all` | `<button>` | Pazartesi saatlerini tüm haftaya kopyala |

#### `ZoneBulkDialog.vue` (Toplu Bölge Oluşturma)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `zone-bulk-dialog` | `<div>` | Toplu bölge ekleme modalı |
| `zone-bulk-close-x` | `<button>` | Başlık kapatma butonu |
| `bulk-from` | `<input>` | Başlangıç bölge numarası |
| `bulk-to` | `<input>` | Bitiş bölge numarası |
| `bulk-name-prefix` | `<input>` | Bölge adı ön eki |
| `bulk-event-name` | `<input>` | Alarm olay tanımı |
| `bulk-restore-name` | `<input>` | Reset / Restore olay tanımı |
| `zone-bulk-cancel` | `<button>` | İptal butonu |
| `bulk-submit` | `<button>` | Toplu bölgeleri oluştur |

#### `ApplyHolidaysView.vue` (Tatil Takvimi Toplu Uygulama)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `holiday-row-<index>` | `<div>` | Tatil satırı |
| `holiday-name-<index>` | `<input>` | Tatil adı |
| `holiday-date-<index>` | `<input>` | Tatil tarihi |
| `holiday-recurring-<index>` | `<input type="checkbox">` | Yıllık tekrar onay kutusu |
| `holiday-remove-<index>` | `<button>` | Tatil satırını sil |
| `holiday-add` | `<button>` | Yeni tatil satırı ekle |
| `holiday-apply-import` | `<button>` | Takvimden / tarih aralığından toplu ekle diyaloğunu aç |
| `target-dealer` · `target-sides` · `target-all` | `<input type="radio">` | Hedef seçimi |
| `holiday-dealer-select` | `<select>` | Bayi seçimi |
| `holiday-side-search` | `<input>` | Abone no / ad arama |
| `holiday-side-select-visible` · `holiday-side-clear` | `<button>` | Görünenleri seç / seçimi temizle |
| `holiday-side-<sideId>` | `<input type="checkbox">` | Abone seçimi |
| `holiday-blast-radius` | `<div>` | Etkilenecek abone sayısı |
| `holiday-apply-submit` | `<button>` | Tatil takvimini uygula (Tier-3) |
| `holiday-result` · `holiday-result-summary` | `<section>` · `<p>` | İşlem sonuç raporu |
| `holiday-skip-<sideId>` · `holiday-no-skips` | `<li>` · `<p>` | Atlanan aboneler |
| `holiday-result-side-effects` | `<ul>` | Sunucunun bildirdiği yan etkiler |

#### `HolidayImportDialog.vue` (Toplu Tatil Ekle — abone paneli ve toplu uygulama)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `holiday-import-dialog` | `<div role="dialog">` | Diyalog kökü |
| `holiday-import-mode-calendar` · `holiday-import-mode-range` | `<button>` | Kaynak: takvimden / tarih aralığı |
| `holiday-import-type` | `<select>` | Tatil türü |
| `holiday-calendar-row-<id>` · `holiday-calendar-pick-<id>` · `holiday-calendar-recurring-<id>` | `<tr>` · `<input>` | Takvim satırı, seçim, her yıl |
| `holiday-calendar-select-all` | `<input type="checkbox">` | Tümünü seç |
| `holiday-calendar-duplicate-<id>` | `<span>` | Zaten tanımlı işareti |
| `holiday-range-name` · `holiday-range-from` · `holiday-range-to` · `holiday-range-recurring` | `<input>` | Tarih aralığı alanları |
| `holiday-range-preview` · `holiday-range-duplicates` · `holiday-range-invalid` | `<div>` · `<p>` | Önizleme ve uyarılar |
| `holiday-import-submit` · `holiday-import-cancel` · `holiday-import-close` | `<button>` | Ekle / iptal / kapat |

#### `HolidaysPanel.vue` (Abone çalışma alanı — Tatiller)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `holiday-next` · `holiday-zone` | `<div>` · `<p>` | Sıradaki tatil ve abonenin saat dilimi |
| `holiday-engine-note` | `<div>` | HOP / OPL-CLL davranış notu |
| `holiday-import-open` | `<button>` | Toplu tatil ekle diyaloğu |

#### `HolidayCalendarPanel.vue` (Yönetim — Tatil takvimi, `/admin?tab=holidays`)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `holiday-calendar` · `holiday-calendar-note` | `<div>` | Sekme kökü ve bilgi notu |
| `holiday-type-<id>` · `holiday-type-rename-<id>` · `holiday-type-delete-<id>` | `<button>` | Tatil türü seç / yeniden adlandır / sil |
| `holiday-type-new` · `holiday-type-name` · `holiday-type-save` | `<button>` · `<input>` | Yeni tür |
| `holiday-new` · `holiday-draft-name` · `holiday-draft-date` · `holiday-draft-save` | `<button>` · `<input>` | Tatil ekle / düzenle |
| `holiday-ref-row-<id>` · `holiday-edit-<id>` · `holiday-delete-<id>` | `<tr>` · `<button>` | Tatil satırı |
| `holiday-next-<id>` · `holiday-stale-<id>` | `<td>` · `<span>` | Sonraki tarih ve eski yıl işareti |
| `holiday-apply-type` | `<button>` | Türü abonelere uygula (S-206b'ye geçer) |
| `holiday-dates-error` · `holiday-dates-empty` | `<div>` · `<p>` | Hata / boş durum |

---

### 2.4. Rehber & Saha Servis Modülü (Directory & Service)

#### `DirectoryView.vue` & `DirectoryDetailView.vue` (Rehber / Müşteri & Bayi)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `directory-tab-nav` | `<nav>` | Rehber sekme navigasyonu |
| `directory-filter-form` | `<form>` | Rehber filtre formu |
| `directory-q` | `<input>` | Rehber arama metin kutusu |
| `directory-search-submit` | `<button>` | Rehberde ara butonu |
| `open-create-record` | `<button>` | Yeni kayıt oluştur (Müşteri / Bayi) |
| `directory-back-button` | `<button>` | Rehber listesine geri dön |
| `dealer-logo` | `<img>` | Bayi logo görseli |
| `open-record-edit` | `<button>` | Kaydı düzenleme modalı |
| `linked-side-<id>` | `<button>` | Bağlı abone satırı |
| `delete-record` | `<button>` | Kaydı sil butonu |
| `delete-blocked` | `<p>` | Bağlı aboneler nedeniyle silme engeli uyarısı |
| `delete-error` | `<div>` | Silme işlemi hata alanı |

#### `DirectoryRecordDialog.vue` (Rehber Kayıt Ekle/Düzenle)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `directory-record-dialog` | `<div>` | Müşteri/Bayi düzenleme modalı |
| `directory-record-close-x` | `<button>` | Başlık kapat butonu |
| `directory-record-form` | `<form>` | Kayıt düzenleme formu |
| `directory-record-cancel` | `<button>` | İptal butonu |
| `directory-record-submit` | `<button>` | Kaydet butonu |

#### `MobileUserActions.vue` (Mobil Kullanıcı Yönetimi)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `mobile-user-edit-cancel` | `<button>` | Mobil kullanıcı düzenleme iptal butonu |
| `mobile-user-reset-cancel` | `<button>` | Şifre sıfırlama modalı iptal butonu |

#### `ServiceView.vue` & `ServiceDetailView.vue` (Servis & Teknik Çalışmalar)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `services-tab-nav` | `<nav>` | Servis modülü sekme çubuğu |
| `services-filter-form` | `<form>` | Servis filtre formu |
| `services-filter-status` | `<div>` | Durum çoklu seçim filtresi (Multiselect) |
| `services-filter-priority` | `<div>` | Öncelik çoklu seçim filtresi (Multiselect) |
| `services-filter-active` | `<select>` | Aktif / Kapalı filtre seçimi |
| `services-filter-from` | `<input type="date">` | Başlangıç tarihi |
| `services-filter-to` | `<input type="date">` | Bitiş tarihi |
| `services-filter-limit` | `<select>` | Kayıt limit seçimi (50/100/250) |
| `services-filter-submit` | `<button>` | Servis filtrelerini uygula butonu |
| `service-detail-back-btn` | `<button>` | Servis detayından listeye geri dön |
| `complete-technical-work-btn`| `<button>` | Teknik çalışmayı tamamla butonu |
| `suppression-warning` | `<div>` | Teknik çalışma bastırma uyarısı |
| `open-subscriber-link` | `<button>` | Servisten ilgili aboneye geçiş linki |
| `service-complete-button` | `<button>` | Servis iş emrini tamamla butonu |
| `service-cancel-toggle` | `<button>` | Servis iş emrini iptal et alanını aç |
| `cancel-reason` | `<input>` | İptal gerekçesi |
| `service-cancel-confirm` | `<button>` | İptali onayla butonu |
| `edit-service-fields` | `<button>` | Servis alanlarını düzenle |
| `service-field-cancel` | `<button>` | Servis alanları düzenlemeyi iptal et |

#### `CreateServiceDialog.vue` & `StartTechnicalWorkDialog.vue`
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `create-service-dialog` | `<div>` | İş emri oluşturma diyalogu |
| `create-service-close-x` | `<button>` | Başlık kapat butonu |
| `create-service-form` | `<form>` | İş emri formu |
| `create-service-cancel` | `<button>` | İptal butonu |
| `create-service-submit` | `<button>` | Oluştur butonu |
| `start-technical-work-dialog` | `<div>` | Teknik çalışma başlatma diyalogu |
| `start-technical-work-close-x` | `<button>` | Başlık kapat butonu |
| `start-technical-work-form` | `<form>` | Teknik çalışma formu |
| `start-technical-work-cancel` | `<button>` | İptal butonu |
| `start-technical-work-submit` | `<button>` | Çalışmayı başlat butonu |

---

### 2.5. Sinyaller, Telefon, Kütükler, Raporlar & Sistem Yönetimi

#### `SignalsView.vue` & `SignalDetailDrawer.vue` (Sinyal İzleme & İnceleme)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `signals-tab-nav` | `<nav>` | Sinyal sekme çubuğu |
| `signals-jump-to-top` | `<button>` | Canlı akışta en üste zıpla butonu |
| `signals-filter-form` | `<form>` | Sinyal gezgini filtre formu |
| `explorer-q` | `<input>` | Sinyal arama metin kutusu |
| `signals-filter-from` | `<input type="datetime-local">` | Başlangıç zamanı |
| `signals-filter-to` | `<input type="datetime-local">` | Bitiş zamanı |
| `signals-filter-page-size` | `<select>` | Sayfa boyutu seçimi |
| `signals-filter-submit` | `<button>` | Sinyal filtrelerini uygula butonu |
| `open-export` | `<button>` | Sinyalleri dışa aktar (CSV/Excel) modalı |
| `signal-detail-drawer` | `<aside>` | Sinyal detay çekmecesi |
| `signal-drawer-close` | `<button>` | Detay çekmecesini kapat butonu |
| `signal-raw-copy-btn` | `<button>` | Ham paket verisini kopyala |
| `raw-data-toggle` | `<button>` | Ham paket verisini (Raw Data) aç/kapa |
| `raw-data` | `<pre>` | Ham sinyal paketi içeriği |
| `signal-action-input` | `<textarea>` | Sinyale operatör notu ekleme |
| `signal-action-submit` | `<button>` | Sinyal notunu kaydet butonu |
| `signal-delay-input` | `<input>` | Sinyal erteleme süresi (dakika) |
| `signal-delay-submit` | `<button>` | Sinyali ertele butonu |
| `signal-block-input` | `<input>` | Sinyal bloke süresi (dakika) |
| `signal-block-submit` | `<button>` | Sinyali bloke et butonu |

#### `SignalExportDialog.vue` (Sinyal Dışa Aktarma)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `signal-export-dialog` | `<div>` | Dışa aktarma modalı |
| `signal-export-close-x` | `<button>` | Başlık kapat butonu |
| `signal-export-form` | `<form>` | Dışa aktarma seçenekleri formu |
| `signal-export-cancel` | `<button>` | İptal butonu |
| `signal-export-submit` | `<button>` | Dışa aktarmayı başlat butonu |

#### `CallsView.vue`, `LiveCallDrawer.vue`, `McPickerDialog.vue` (Telefon Modülü)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `calls-filter-form` | `<form>` | Çağrı kayıtları filtre formu |
| `calls-filter-from` | `<input type="datetime-local">` | Başlangıç zamanı |
| `calls-filter-to` | `<input type="datetime-local">` | Bitiş zamanı |
| `calls-filter-extension` | `<input>` | Dahili numara filtresi |
| `calls-filter-direction` | `<select>` | Çağrı yönü (Gelen / Giden) |
| `calls-filter-answered` | `<select>` | Çağrı durumu (Cevaplandı / Cevapsız) |
| `calls-filter-submit` | `<button>` | Çağrı filtrelerini uygula butonu |
| `live-call-drawer` | `<aside>` | Canlı çağrı paneli çekmecesi |
| `live-call-dismiss-btn` | `<button>` | Canlı çağrı panelini gizle |
| `subscriber-single-match` | `<button>` | Eşleşen aboneye doğrudan geçiş |
| `mc-picker-dialog` | `<div>` | Santral seçim diyalogu |
| `mc-picker-close` | `<button>` | Santral diyalogunu kapat |
| `mc-picker-option-<id>` | `<label>` | Santral radyo seçeneği |
| `mc-picker-cancel` | `<button>` | İptal butonu |
| `mc-picker-confirm` | `<button>` | Aramayı başlat butonu |
| `send-push-dialog` | `<div>` | Push bildirim modalı |
| `send-push-close-x` | `<button>` | Başlık kapat butonu |
| `send-push-form` | `<form>` | Push gönderme formu |
| `send-push-cancel` | `<button>` | İptal butonu |
| `send-push` | `<button>` | Push bildirimi gönder |
| `send-sms-dialog` | `<div>` | SMS gönderme modalı |
| `send-sms-close-x` | `<button>` | Başlık kapat butonu |
| `send-sms-form` | `<form>` | SMS gönderme formu |
| `send-sms-cancel` | `<button>` | İptal butonu |
| `send-sms` | `<button>` | SMS kuyruğa ekle |

#### `RegistersView.vue` (Kütükler & Ham Paketler)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `registers-tab-nav` | `<nav>` | Kütük sekme çubuğu |
| `registers-raws-filter-form`| `<form>` | Ham paket filtre formu |

#### `AdminView.vue` (Sistem Yönetimi & Kullanıcılar)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `users-scope-notice` | `<p>` | Kullanıcı yönetim kapsamı bilgilendirmesi |
| `new-user-button` | `<button>` | Yeni operatör kullanıcısı ekle |
| `user-search-input` | `<input>` | Kullanıcı arama alanı |
| `filter-locked-select` | `<select>` | Kilitli kullanıcı filtresi |
| `filter-active-select` | `<select>` | Aktif kullanıcı filtresi |
| `filter-apply-button` | `<button>` | Kullanıcı filtrelerini uygula butonu |
| `user-row-<id>` | `<tr>` | Kullanıcı tablosu satırı |
| `user-edit-btn-<id>` | `<button>` | Kullanıcıyı düzenle butonu |
| `user-reset-pwd-btn-<id>` | `<button>` | Şifre sıfırlama modalını aç butonu |
| `user-lock-toggle-<id>` | `<button>` | Kullanıcı kilitle/kilit aç butonu |
| `operator-user-dialog` | `<div>` | Kullanıcı oluşturma/düzenleme modalı |
| `operator-user-close-x` | `<button>` | Başlık kapat butonu |
| `operator-user-form` | `<form>` | Kullanıcı formu |
| `operator-user-cancel` | `<button>` | İptal butonu |
| `operator-user-submit` | `<button>` | Kaydet butonu |
| `reset-password-dialog` | `<div>` | Şifre sıfırlama modalı |
| `reset-password-close-x` | `<button>` | Başlık kapat butonu |
| `reset-password-form` | `<form>` | Şifre formu |
| `reset-password-cancel` | `<button>` | İptal butonu |
| `reset-password-submit` | `<button>` | Şifreyi sıfırla |
| `role-scope-editor-cancel` | `<button>` | Rol ve kapsam düzenleme iptal butonu |
| `reference-collection-select`| `<select>` | Referans tablosu koleksiyon seçimi |
| `health-overall` | `<p>` | Sistem genel sağlık durumu |

#### `ReportsView.vue` (Raporlar & Faturalandırma)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `reports-tab-nav` | `<nav>` | Raporlar sekme çubuğu |
| `counter-activeAlarms` | `<button>` | Aktif alarmlar sayaç kutusu |
| `counter-liveEventsToday` | `<button>` | Bugün gelen sinyaller sayaç kutusu |
| `counter-activeSignals` | `<button>` | Bekleyen sinyaller sayaç kutusu |
| `stat-noSignalSides` | `<button>` | Sinyal vermeyen aboneler istatistik kutusu |
| `stat-communicationLostSides`| `<button>` | İletişimi kesilen aboneler istatistik kutusu |
| `stat-totalSides` | `<button>` | Toplam abone adedi istatistik kutusu |
| `stat-activeSides` | `<button>` | Aktif abone adedi istatistik kutusu |
| `stat-inactiveSides` | `<button>` | Pasif abone adedi istatistik kutusu |
| `drilldown-side-<id>` | `<tr>` | İstatistik detay listesi abone satırı |
| `invoice-filter-form` | `<form>` | Fatura önizleme formu |
| `invoice-period` | `<input type="month">` | Fatura dönemi seçimi |
| `invoice-dealer-id` | `<input>` | İsteğe bağlı bayi ID filtresi |
| `invoice-preview-button` | `<button>` | Fatura önizleme oluştur butonu |
| `invoice-generate` | `<button>` | Faturalandırmayı çalıştır (Tier-3) butonu |

#### `ReportAssistantPanel.vue` (S-620 Rapor Asistanı)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `report-assistant` | `<div>` | Panel kökü |
| `report-assistant-new` | `<button>` | Yeni sohbet |
| `report-assistant-sessions` | `<ul>` | Sohbet listesi |
| `report-assistant-session-<id>` | `<button>` | Sohbet satırı |
| `report-assistant-suggestion-<n>` | `<button>` | Boş sohbette öneri cümlesi |
| `report-assistant-transcript` | `<div>` | Mesaj akışı |
| `report-msg-<seq>` | `<div>` | Tek mesaj (kullanıcı, adım, önizleme, öneri, hata) |
| `report-preview-export-<seq>` | `<button>` | Önizleme kartından Excel |
| `report-assistant-working` | `<div>` | "Asistan çalışıyor" göstergesi |
| `report-assistant-error` | `<p>` | Gönderim / yükleme hatası |
| `report-assistant-input` | `<textarea>` | Mesaj kutusu (Enter gönderir) |
| `report-assistant-send` | `<button>` | Gönder |
| `report-proposal-card` | `<div>` | Hazır rapor öneri kartı |
| `report-proposal-title` / `report-proposal-visibility` | `<input>` / `<select>` | Rapor adı, görünürlük |
| `report-proposal-parameters` | `<ul>` | Önerilen parametreler |
| `report-proposal-save` | `<button>` | Kaydet / Güncelle |
| `report-proposal-saved` / `report-proposal-open` | `<span>` / `<button>` | Kaydedildi, Hazır Raporlar'da aç |
| `report-result-table` | `<div>` | Sonuç tablosu (her yerde) |

#### `SavedReportsPanel.vue` (S-621 Hazır Raporlar)
| Test ID | Element Tipi | Açıklama |
|---|---|---|
| `saved-reports` | `<div>` | Panel kökü |
| `saved-reports-filter` | `<input>` | Rapor arama |
| `saved-reports-empty` | `<p>` | Kayıtlı rapor yok |
| `saved-report-<id>` | `<button>` | Rapor satırı |
| `saved-report-title` | `<h2>` | Seçili rapor adı |
| `saved-report-edit-button` / `saved-report-delete` | `<button>` | Düzenle / sil (yalnız yöneten) |
| `saved-report-edit` | `<div>` | Düzenleme formu |
| `report-parameter-form` | `<div>` | Otomatik parametre formu |
| `report-param-<name>` | `<label>` | Parametre alanı |
| `report-param-<name>-preset` / `-from` / `-to` | `<select>` / `<input type="date">` | Tarih aralığı |
| `report-param-<name>-lookup` / `-lookup-input` | `<div>` / `<input>` | Kayıt seçici |
| `report-param-<name>-input` | `<input>` | Metin / sayı / tarih |
| `saved-report-run` / `saved-report-export` | `<button>` | Çalıştır / Excel |
| `saved-report-result` / `saved-report-error` | `<div>` / `<p>` | Sonuç / hata |

---

## 3. Örnek Playwright Test Senaryoları

### Senaryo 1: Kullanıcı Girişi (Login Flow)
```typescript
import { test, expect } from '@playwright/test';

test('Operatör sisteme başarılı giriş yapabilmeli', async ({ page }) => {
  await page.goto('/login');

  await page.getByTestId('login-username').fill('admin');
  await page.getByTestId('login-password').fill('P@ssword123!');
  await page.getByTestId('login-submit').click();

  await expect(page).toHaveURL('/alarms');
  await expect(page.getByTestId('nav-item-alarms')).toBeVisible();
});
```

### Senaryo 2: Alarm Kilitleme ve Sonlandırma (Alarm Complete Flow)
```typescript
import { test, expect } from '@playwright/test';

test('Alarm kilidi alınıp aksiyon notu ile sonlandırılabilmeli', async ({ page }) => {
  await page.goto('/alarms');

  // Mini kuyruktan ilk alarmla çalışma alanına geçiş
  const firstRow = page.locator('[data-testid^="mini-queue-row-"]').first();
  await firstRow.click();

  // Kilidi al
  const lockBtn = page.getByTestId('alarm-take-lock');
  if (await lockBtn.isVisible()) {
    await lockBtn.click();
  }
  await expect(page.getByTestId('alarm-locked-by-me')).toBeVisible();

  // Sonlandırma modalını aç
  await page.getByTestId('alarm-complete-button').click();
  await expect(page.getByTestId('complete-modal')).toBeVisible();

  // Açıklama gir ve tamamla
  await page.getByTestId('complete-modal-action-input').fill('Abone arandı, yanlış alarm teyit edildi.');
  await page.getByTestId('complete-modal-submit-button').click();

  // Modalin kapandığını doğrula
  await expect(page.getByTestId('complete-modal')).not.toBeVisible();
});
```

### Senaryo 3: Abone Arama ve Pasife Alma (Subscriber Deactivation Flow)
```typescript
import { test, expect } from '@playwright/test';

test('Abone aranabilmeli ve pasife alınabilmeli', async ({ page }) => {
  await page.goto('/sides');

  await page.getByTestId('sides-q').fill('1001');
  await page.getByTestId('sides-filter-submit').click();

  // Abone detayına git (grid satır çift tıklama veya ilk satır)
  await page.locator('table tbody tr').first().dblclick();

  // Pasife alma akışını başlat
  await page.getByTestId('subscriber-deactivate-button').click();
  await page.getByTestId('deactivate-category').selectOption({ index: 1 });
  await page.getByTestId('deactivate-note').fill('Sözleşme feshi talebi');
  await page.getByTestId('deactivate-continue-button').click();

  // Onay modalını onayla
  await page.getByTestId('confirm-dialog-submit').click();
});
```
