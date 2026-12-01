# Eğitim Videoları — `data-testid` Sözleşmesi

> [`EGITIM-AKISI.md`](EGITIM-AKISI.md) (operatör, Modül 1–11) ve
> [`EGITIM-YONETICI-KAPSAMI.md`](EGITIM-YONETICI-KAPSAMI.md) (yönetici, Y1–Y2) modülleri
> Playwright spec'leriyle çekiliyor. Bu
> doküman, o spec'lerin tutunduğu kancaların listesidir: **hangi modül hangi kancaya
> muhtaç, hangisi bugün var, hangisi eklenecek.**
>
> Durum: **✅ var** · **➕ eklenecek** · **🔁 var ama adı değişti**
>
> Sayım (`grep -rho 'data-testid="[^"]*"' src | sort -u | wc -l`): **896** ayrı kanca.
>
> **Güncelleme (2026-08-28):** materyal mutlu yol planına göre yeniden kuruldu (13 modül,
> hata senaryoları ayrı materyale taşındı) ve arayüzdeki değişiklikler bu belgeye işlendi.
> Bu turda değişenler:
>
> - Tema ve dil seçicisi **kullanıcı menüsünün içine** taşındı: `theme-toggle` artık yok,
>   yerine `user-menu-theme-toggle` var (🔁). Yazı ölçeği kancaları yeni.
> - Alarm ekranı **bölünmüş düzene** geçti: `alarm-split-layout`, `alarm-mini-queue`,
>   `alarm-tab-bar` ve sekme kancaları.
> - Görüşme paneli (`copilot-*`) ve özet ekleme kancaları eklendi.
> - Izgara satırlarına **`data-row-id`** eklendi — belirli bir satırı seçmenin dile
>   bağlı olmayan tek yolu buydu (§1).
> - `user-menu-mc` eklendi: izleme merkezi adı artık kancalı.
>
> Ayrıca üründe bir kanca kataloğu var: [`docs/PLAYWRIGHT_TEST_IDS.md`](docs/PLAYWRIGHT_TEST_IDS.md).
> **İkisi çeliştiğinde kaynak kod kazanır** — §0.1'e bak.

---

## 0. Neden bu bir sözleşme, "iyi olurdu" listesi değil

Tek cümle:

> **Bir `data-testid` silindiğinde test yeşil kalır ve video bozulur.**

Bir kanca kaybolduğunda spec çoğu zaman patlamaz — başka bir öğeye tutunur, ya da beklediği
sahne hiç oluşmaz ve seslendirme **yanlış ekranın üstünde** okunur. Bunu ancak videoyu
izleyen biri fark eder, o da genellikle yayınlandıktan sonra olur.

Bu yüzden:

1. **Bu dosyadaki kancalar üründen kaldırılmaz**, yeniden adlandırılmaz ve taşınmaz —
   bu dosya da aynı commit'te güncellenmeden.
2. Kanca **anlamsal** öğeye konur, sarmalayıcı `div`'e değil.
3. Kanca **CSS sınıfı yerine geçmez.** Görsel bir şey anlatıyorsan sınıf kullan; bir şeye
   *tutunuyorsan* testid kullan.
4. **Metne göre seçici kullanma.** Arayüz altı dilde render edilecek —
   `getByText('Tamamla')` Almanca render'da düşer. Çok dilli üretimin tek çalışan seçici
   stratejisi testid'dir. Aynı sebeple **demo verisi de dile göre değişir**
   ([`src/composables/mockDemo.ts`](src/composables/mockDemo.ts)): spec'te abone adı yazma,
   kadrodan oku.

---

## 0.1 Kaynağı doğrula, dokümanı değil

**Kural: kancayı yazmadan önce `grep -rn 'data-testid' src` ile kaynaktan doğrula.**
Katalog yardımcı bir dizindir, sözleşme değil; sözleşme bu dosya ve kaynak koddur.

---

## 1. Adlandırma kuralı

```
<ekran|bileşen>-<öğe>[-<durum|alt-öğe>]
```

- Yalnızca küçük harf, kelimeler `-` ile. Türkçe karakter ve `_` kullanma.
- Listelerde satır kimliği şablonla: `` :data-testid="\`alarm-tab-\${tab.alarmId}\`" ``.
- **Izgara satırları:** `AppGrid` her satıra `data-testid="grid-row"` **ve**
  `:data-row-id="row.original.id"` koyar. Belirli bir satırı seçmenin yolu budur:
  ```ts
  const row = (page, id) => page.locator(`[data-row-id="${id}"]`);
  await row(page, 'a1').dblclick();
  ```
  Satır sırasına göre `nth()` kullanma: mock'ta yaş hesabı yükleme anına göredir, sıralama
  değişebilir.
- Durum göstergeleri **ayrı kanca ya da veri özniteliği** ister, sınıf kontrolü değil:
  `realtime-indicator[data-status]`, `scope-row-<scope>[data-held]`.
- Var olan kancalar kural dışı kalsa bile **yeniden adlandırılmaz.**

---

## 2. Modül 1 — Ekran anatomisi ve oturum

| Kanca | Durum | Nereye |
|---|---|---|
| `login-form` · `login-username` · `login-password` · `login-remember-me` · `login-submit` | ✅ | Giriş formu |
| `primary-nav` · `nav-item-<name>` | ✅ | `alarms`, `signals`, `subscribers`, `service`, `directory`, `calls`, `registers`, `reports`, `admin` |
| `alarm-badge` · `nav-toggle-alarm-badge` | ✅ | Bekleyen alarm rozeti |
| `global-search-trigger` · `global-search` · `global-search-input` · `search-result-<id>` · `search-hint` | ✅ | Genel arama |
| `realtime-indicator` + `[data-status]` | ✅ | `live` / `polling` / `offline` / `too-many-connections`. Dile bağlı değil |
| `user-menu-button` · `user-menu-mc` · `user-menu-capabilities` · `user-menu-logout` | ✅ | Kullanıcı menüsü |
| `user-menu-font-scale` · `user-menu-font-increase` · `user-menu-font-decrease` | ✅ | Yazı ölçeği |
| `user-menu-theme-toggle` | 🔁 | Eski adı `theme-toggle`; artık menü içinde |
| `language-selector-trigger` · `language-selector-dropdown` · `language-option-<code>` | ✅ | Kullanıcı menüsü içinde. Çok dilli render'ın anahtarı |
| `shift-restricted-indicator` | ✅ | Vardiya dışı oturum rozeti (Modül 13'te anlatılır) |
| `nav-drawer` · `nav-drawer-toggle` · `nav-drawer-item-<name>` · `nav-drawer-mc` | ✅ | Dar ekran |
| `capabilities-panel` · `capabilities-session` · `capabilities-group-<group>` · `scope-row-<scope>` + `[data-held]` | ✅ | Yetkilerim |
| `idle-warning` · `idle-stay` · `idle-lock` · `idle-still-listening` · `idle-password` · `idle-unlock` | ✅ | Boşta kilidi |
| `toast-container` · `toast-item` · `toast-copy-correlation-id` | ✅ | Bildirimler (kimlik kopyalama hata eğitiminde kullanılacak) |
| `login-clock` | ✅ | Giriş ekranı marka paneli: saat ve sunucu durumu |
| `user-menu-profile` · `profile-dialog` · `profile-sound-toggle` · `profile-extension` · `profile-password-form` · `profile-close` | ✅ | Hesabım penceresi |

---

## 3. Modül 2 — Alarm kuyruğunu okumak

| Kanca | Durum | Nereye |
|---|---|---|
| `alarm-split-layout` · `alarm-queue-container` | ✅ | Bölünmüş düzen |
| `app-grid-container` · `app-grid-table` · `grid-row` + `data-row-id` · `grid-footer` | ✅ | Kuyruk ızgarası |
| `grid-header-sort-<column>` | ✅ | `status`, `time`, `subscriber`, `zone`, `signal`, `receiver`, `center`, `dealer`, `action` |
| `quick-complete-btn-<alarmId>` | ✅ | Satır sonundaki şimşek |
| `quick-complete-modal` · `quick-complete-search` · `quick-complete-option-<expId>` · `quick-complete-close` | ✅ | Hızlı tamamlama penceresi |
| `quick-complete-context-menu` · `ctx-quick-complete-search` · `ctx-quick-complete-<expId>` · `alarm-queue-context-menu-backdrop` | ✅ | Sağ tık menüsü |
| `grid-density-selector` · `grid-density-compact\|normal\|comfortable` | ✅ | Yoğunluk |
| `grid-columns-toggle-btn` · `grid-columns-dropdown` · `grid-column-toggle-<colId>` | ✅ | Sütun görünürlüğü |
| `alarm-batch-button` | ✅ | Toplu işlemlere geçiş (Modül 6) |
| `audio-blocked-banner` · `audio-enable-button` · `audio-unavailable-banner` | ✅ | **Hata eğitiminde** kullanılacak; mutlu yolda geçmez |
| `alarm-queue-ctx-menu` · `alarm-queue-ctx-quick-complete` · `alarm-queue-ctx-quick-complete-submenu` · `alarm-queue-ctx-qc-search` · `alarm-queue-ctx-qc-<expId>` | ✅ | Yeni sağ tık menüsü (ertele / SMS / hızlı tamamla); eski `quick-complete-context-menu` kalktı |
| `quick-complete-font-size` · `quick-complete-font-increase` · `quick-complete-font-decrease` | ✅ | Açıklama listesi yazı boyutu |
| `alarm-summary-panel` · `alarm-summary-resize-handle` · `summary-open-workspace` · `summary-close` · `summary-contacts-table` | ✅ | Tek tıkla açılan özet paneli |

---

## 4. Modül 3 — Bir alarmı baştan sona işlemek

| Kanca | Durum | Nereye |
|---|---|---|
| `alarm-workspace` · `alarm-workspace-container` · `alarm-workspace-back-btn` | ✅ | Çalışma alanı |
| `alarm-tab-bar` · `alarm-tab-<alarmId>` · `alarm-tab-close-<alarmId>` · `alarm-tab-queue` | ✅ | Sekme çubuğu |
| `alarm-tab-popups-toggle` · `alarm-tab-sound-toggle` · `alarm-tab-toggle-toast` | ✅ | Açılır bildirim ve alarm sesi düğmeleri (`aria-pressed` durumu taşır) |
| `alarm-mini-queue` · `mini-queue-row-<alarmId>` · `mini-queue-footer` | ✅ | Daralmış kuyruk |
| `alarm-hover-preview` · `alarm-hover-preview-error` | ✅ | Mini kuyrukta satırın üzerinde durunca açılan önizleme kartı (düzeni `alarm-preview`) |
| `alarm-locked-by-me` · `alarm-take-lock` | ✅ | Kilit durumu |
| `workspace-open-subscriber` | ✅ | Abone kartına köprü |
| `tab-contacts` · `tab-notes` · `tab-zones` · `tab-timetable` · `tab-history` | ✅ | Çalışma alanı sekmeleri |
| `panel-contacts` › `reveal-<id>` · `row-<id>` · `edit-<id>` · `edit-row` · `editor-cancel` · `editor-create-fab` | ✅ | Kişiler paneli: satır içi düzenleyici (eski `contact-password-toggle-<rowNo>` kalktı) |
| `panel-notes` › `notes-panel-quick-insert-btn` · `note-explanation-context-menu` · `note-explanation-item-<id>` | ✅ | Notlar: hazır metin ekle |
| `timetable-table` · `signal-history-footer` · `signal-history-sentinel` | ✅ | Çalışma saatleri ve geçmiş |
| `alarm-action-input` · `alarm-action-error` | ✅ | İşlem notu |
| `explanation-context-menu` · `explanation-search` · `explanation-item-<expId>` · `explanation-menu-backdrop` | ✅ | Not kutusunda sağ tık |
| `alarm-complete-button` · `complete-modal` · `complete-modal-action-input` · `complete-modal-submit-button` | ✅ | Tamamlama |
| `open-delay-modal` · `open-block-modal` · `open-closing-delay` · `open-block-receiver-modal` | ✅ | Modül 3'te yalnızca gösterilir, Modül 7'de kullanılır |
| `open-tabs-guard` · `open-tab-label` | ✅ | Açık sekme koruması |
| `tab-dealers` · `technicians-table` | ✅ | Çalışma alanı Bayi sekmesi |
| `open-sms-dialog` · `workspace-create-service` | ✅ | Üst çubuktaki SMS ve Servis düğmeleri |

---

## 5. Modül 4 — Telefon

| Kanca | Durum | Nereye |
|---|---|---|
| `incoming-call` · `incoming-call-stack` · `caller-number` · `dismiss-call` | ✅ | Gelen arama kartı |
| `active-alarm-chip` · `suppression-chip` · `open-alarm` · `open-subscriber` · `call-subscriber-pick` | ✅ | Kart rozetleri ve düğmeleri |
| `toggle-copilot-panel` | ✅ | Görüşme panelini açar |
| `copilot-conversation-panel` · `copilot-live-badge` · `copilot-customer-number` · `copilot-side-match` | ✅ | Panel başlığı |
| `copilot-lines` · `copilot-line-operator` · `copilot-line-customer` · `copilot-listening` · `copilot-empty` | ✅ | Konuşma satırları |
| `copilot-insights` · `copilot-proposal-info\|prompt\|operation` · `copilot-append-action` · `copilot-run-operation` | ✅ | Öneri kartları |
| `copilot-summary` · `copilot-append-summary` · `copilot-summary-in-note` · `copilot-append-transcript` | ✅ | Özet |
| `alarm-summary-inserted` · `alarm-summary-undo` | ✅ | Not kutusundaki "özet eklendi · geri al" |
| `calls-filter-form` · `calls-filter-from\|to\|direction\|extension\|answered` · `calls-filter-submit` | ✅ | Aramalar ekranı |

> **Ön koşul:** bu modül mock'un senaryolu demo çağrısını gerektirir —
> `bootstrapModule(..., { demoScenario: true })`. Bkz. EGITIM-AKISI.md §2.3.

---

## 6. Modül 5 — Sinyaller

| Kanca | Durum | Nereye |
|---|---|---|
| `signals-tab-nav` · `tab-live` · `tab-explorer` | ✅ | İki sekme |
| `last-received` · `pending-pill` · `signals-jump-to-top` | ✅ | Canlı akış |
| `signals-filter-form` · `explorer-q` · `signals-date-range` · `signals-filter-page-size` · `signals-filter-submit` | ✅ | Arşiv filtresi |
| `toggle-advanced-search` · `advanced-search-panel` · `adv-event-code` · `adv-action` · `clear-advanced-filters` | ✅ | Gelişmiş arama |
| `signal-detail-drawer` · `signal-drawer-close` · `raw-data-toggle` · `raw-data` · `signal-raw-copy-btn` · `open-subscriber-link` | ✅ | Detay çekmecesi |
| `open-export` · `signal-export-dialog` · `export-filter-summary` · `export-format` · `export-timezone` · `export-timezone-note` · `export-synchronous-note` · `export-submit` · `signal-export-cancel` | ✅ | Dışa aktarma |
| `adv-operator` · `adv-mix-hint` | ✅ | Gelişmiş aramanın etiketli alanları ve birleştirme kuralı |
| `signal-workspace-overlay` · `signal-mode-badge` · `signal-action-save` · `signal-workspace-close` | ✅ | Çift tıkla açılan sinyal çalışma alanı (tek tık: `signal-detail-drawer`) |

---

## 7. Modül 6 — Toplu alarm işlemleri

| Kanca | Durum | Nereye |
|---|---|---|
| `batch-fetch-candidates` · `batch-refresh-candidates` | ✅ | Grup listesi |
| `batch-candidate-<signalCode>` · `batch-candidate-check-<signalCode>` · `batch-select-all` · `batch-select-cell` · `batch-selected-count` | ✅ | Grup seçimi |
| `batch-action-input` · `batch-complete-submit` · `batch-delay-input` · `batch-delay-submit` | ✅ | Toplu tamamla / ertele |
| `confirm-dialog` · `confirm-subject-card` · `confirm-side-effects` · `tier-3-input-container` · `type-to-confirm-input` · `confirm-button` | ✅ | Üçüncü seviye onay |
| `batch-stale-banner` | ✅ | **Hata eğitimi**; mutlu yolda geçmez |
| `batch-sms-card` · `batch-sms-open` · `bulk-sms-dialog` · `bulk-sms-alarm-scope` · `bulk-sms-alarm-dealer` · `bulk-sms-mode-first-contact` · `bulk-sms-cancel` | ✅ | Toplu SMS |

---

## 8. Modül 7 — Ertele, engelle ve kayıt defterleri

| Kanca | Durum | Nereye |
|---|---|---|
| `delay-modal` · `delay-time-input` · `delay-unit-select` · `delay-submit-button` | ✅ | Erteleme penceresi |
| `block-modal` · `block-time-input` · `block-unit-select` · `block-submit-button` | ✅ | Engelleme penceresi |
| `registers-tab-nav` · `tab-blocks` · `tab-waiting` · `tab-passive` · `tab-raw` | ✅ | Kayıtlar sekmeleri |
| `blocks-explainer` · `waiting-explainer` · `passive-explainer` · `raw-explainer` | ✅ | Sekme açıklama kutuları |
| `cancel-block-<id>` · `cancel-waiting-<id>` · `cancel-waiting-bulk` · `select-waiting-<id>` · `expiry-<id>` | ✅ | Satır eylemleri |
| `active-only` · `receiver-filter` · `raw-refresh` · `registers-raws-filter-form` | ✅ | Filtreler |
| `tab-sms` · `sms-drawer` · `sms-drawer-detail` · `sms-drawer-last-error` · `sms-drawer-close` | ✅ | SMS kaydı |
| `tab-closing` · `closing-explainer` | ✅ | Kapanış ertelemeleri |

---

## 9. Modül 8 — Servis ve teknik çalışma

| Kanca | Durum | Nereye |
|---|---|---|
| `services-tab-nav` · `services-filter-form` · `services-filter-status\|priority\|from\|to\|active` · `services-filter-submit` | ✅ | Servis listesi |
| `open-create-service` · `service-fields-form` · `service-field-planned-date\|priority\|statement\|estimated` · `service-fields-save` | ✅ | Servis kaydı |
| `service-complete-button` · `service-cancel-toggle` · `cancel-reason` · `service-cancel-confirm` | ✅ | Tamamla / iptal |
| `open-start-tech-work` · `workspace-start-tech-work` · `workspace-suppression-badge` · `suppression-badge` · `end-suppression-button` · `suppression-warning` | ✅ | Teknik çalışma |
| `open-sms-dialog` | ✅ | SMS penceresi |
| `subscriber-closing-delay-button` · `closing-delay-mode-<option>` | ✅ | Kapanış ertelemesi |
| `services-tab-nav` · `tab-services` · `tab-technical-work` | ✅ | İki sekme |
| `service-detail-back-btn` · `service-fields-form` · `service-field-planned-date\|priority\|statement` · `service-fields-save` | ✅ | Servis detayı |
| `start-technical-work-dialog` · `scope-site` · `scope-zone` · `scope-site-card` · `whole-site-warning` · `tech-work-technician-name` · `tech-work-duration` · `tech-work-time-unit` · `tech-work-ends-at` · `tech-work-submit` | ✅ | Teknik çalışma penceresi |
| `complete-technical-work-btn` | ✅ | Teknik çalışmayı bitir (satır düğmesi, kimlik eki yok) |
| `scope-zone` · `tech-work-zone-list` · `tech-work-zone-<zoneId>` · `tech-work-zone-count` · `tech-work-person` · `tech-work-time-unit` | ✅ | Seçili bölgelerle teknik çalışma, kayıtlı teknisyen, süre birimi |

---

## 10. Modül 9 — Aboneler: liste ve detay

| Kanca | Durum | Nereye |
|---|---|---|
| `subscribers-tab-nav` · `subscribers-filter-form` · `sides-q` · `sides-filter-active\|approved` · `sides-filter-submit` | ✅ | Liste ve onay bekleyen |
| `sides-toggle-advanced-search` · `sides-advanced-search-panel` · `sides-adv-<alan>` · `sides-clear-advanced-filters` · `sides-filter-summary` | ✅ | Gelişmiş arama: dahil/hariç etiketler, metin alanları için içerir/içermez, abone no ve tarih aralıkları. Aktif kriterler ızgaranın üstünde tek tek kaldırılabilir olarak yazılır. |
| `open-side-batch-update` · `side-batch-update-dialog` · `side-batch-scope-selected\|matching` · `side-batch-enable-<alan>` · `side-batch-value-<alan>` · `side-batch-submit` | ✅ | Toplu güncelleme: arama sonucunun tamamına ya da seçili satırlara marka/model/protokol/şehir/ilçe vb. atar. `sides:write` ister, 3. seviye onay alır. |
| `subscriber-tab-nav` · `tab-<panelId>` | ✅ | Sekme bölgesi ve sekmeler. 23 panel: `overview`, `contacts`, `users`, `zones`, `timetable`, `holidays`, `notes`, `sms`, `email`, `agreements`, `documents`, `location`, `signals`, `services`, `technical-work`, `sim-cards`, `controls`, `mails`, `invoices`, `status-history`, `mobile-users`, `signal-types`, `signal-relations`. Ekran düzeni yöneticinin belgesinden geldiği için hangi panelin sekme olduğu müşteriye göre değişir; `tab-<panelId>` sözleşmesi değişmez (L9). |
| `app-form` · `form-submit-button` · `form-reset-button` · `unsaved-badge` · `field-<key>` · `error-<key>` | ✅ | Sekme formları |
| `subscriber-approve-button` · `subscriber-activate-button` · `subscriber-deactivate-button` | ✅ | Durum eylemleri |
| `open-clone-dialog` · `clone-section-<section>` · `open-partition-dialog` | ✅ | Klonlama ve bölüm |
| `edit-st-<signalTypeId>` · `clear-st-<signalTypeId>` | ✅ | Sinyal tipi geçersiz kılma |
| `opening-<day>` · `closing-<day>` | ✅ | Çalışma saatleri |
| `cell-<categoryId>-<recipientKey>` · `email-cell-<categoryId>-<email>` | ✅ | SMS / e-posta kuralları |
| `side-overview-form` · `overview-edit` · `overview-save` · `overview-cancel` · `overview-<alan>` | ✅ | Genel sekmesi |
| `entity-table-editor` · `row-<id>` · `edit-<id>` · `delete-<id>` · `move-up-<id>` · `move-down-<id>` · `reveal-<id>` · `editor-save` | ✅ | Kişiler, kullanıcılar, bölgeler, notlar |
| `timetable-editor` · `timetable-edit` · `timetable-save` · `timetable-cancel` · `copy-day-<gün>` · `paste-day-<gün>` | ✅ | Çalışma saatleri (gün 1 = Pazartesi … 7 = Pazar) |
| `note-quick-insert-btn` · `note-quick-insert` · `note-explanation-<id>` · `create-row` · `editor-create-save` · `editor-create-cancel` | ✅ | Notlar: hazır metin ekle |
| `signal-types-tab` · `only-overridden` · `st-save` · `st-cancel` | ✅ | Sinyal tipleri |
| `clone-side-dialog` · `clone-select-all` · `clone-preview` · `clone-submit` · `clone-side-cancel` | ✅ | Klonlama |
| `sides-toggle-advanced-search` · `open-side-batch-update` · `open-bulk-sms` · `open-apply-holidays` · `open-side-export` | ✅ | Liste araç çubuğu; toplu düğmeler filtre ya da seçim ister |
| `tab-signal-relations` · `side-relations-tab` · `tab-guard-tours` · `side-guard-tours-tab` | ✅ | Sinyal İlişkileri ve Bekçi Takip sekmeleri |

---

## 11. Modül 10 — Yeni abone ve toplu tatil

| Kanca | Durum | Nereye |
|---|---|---|
| `open-create-side` · `create-side-form` · `create-side-steps` · `create-side-step-<n>` · `create-side-panel-<n>` | ✅ | Sihirbaz iskeleti |
| `create-side-next` · `create-side-back-step` · `create-side-submit` · `create-side-step-error` | ✅ | Adım gezinme |
| `error-sideNo` · `error-dealerId` | ✅ | Numara denetimi |
| `create-side-draft-restored` · `create-side-discard` | ✅ | Taslak |
| `open-apply-holidays` · `holiday-row-<i>` · `holiday-date-<i>` · `holiday-name-<i>` · `holiday-recurring-<i>` · `holiday-add` | ✅ | Tatil satırları |
| `target-sides` · `target-dealer` · `target-all` · `holiday-blast-radius` | ✅ | Patlama yarıçapı |
| `holiday-apply-submit` · `holiday-result` · `holiday-result-summary` · `holiday-skip-<sideId>` · `holiday-no-skips` | ✅ | Sonuç raporu |
| `holiday-apply-import` · `holiday-import-dialog` · `holiday-import-mode-calendar` · `holiday-import-mode-range` · `holiday-import-type` · `holiday-import-submit` | ✅ | Takvimden / tarih aralığından toplu ekle |
| `holiday-side-search` · `holiday-side-select-visible` · `holiday-side-clear` · `holiday-result-side-effects` | ✅ | Abone arama ve sunucu yan etkileri |
| `holiday-next` · `holiday-engine-note` · `holiday-import-open` | ✅ | Abone tatil paneli |
| `holiday-calendar` · `holiday-type-<id>` · `holiday-new` · `holiday-ref-row-<id>` · `holiday-stale-<id>` · `holiday-apply-type` | ✅ | Yönetim — tatil takvimi |
| `create-side-mc` · `create-side-dealer` · `create-side-customer` · `create-side-city` · `create-side-district` · `create-side-brand` · `create-side-model` · `create-side-protocol` | ✅ | Açılır listeler — tetikleyici kanca, seçenek `select-option-<id>` |
| `side-no-picker` · `side-no-input` · `side-no-propose` · `side-no-summary` · `side-no-cell-<no>` · `side-no-taken` | ✅ | Numara havuzu |
| `apply-holidays-dialog` · `apply-holidays-scope-matching` · `apply-holidays-name-<i>` · `apply-holidays-date-<i>` · `apply-holidays-start-time-<i>` · `apply-holidays-end-time-<i>` · `apply-holidays-add` · `apply-holidays-engine-note` · `apply-holidays-blast-radius` · `apply-holidays-submit` · `apply-holidays-result` · `apply-holidays-result-summary` · `apply-holidays-result-close` | ✅ | Abone listesinden toplu tatil (S-206b); eski `holiday-*` kancaları `/sides/holidays/apply` sayfasında kaldı |

---

## 12. Modül 11 — Rehber

| Kanca | Durum | Nereye |
|---|---|---|
| `directory-tab-nav` · `tab-customers` · `tab-dealers` · `tab-mobile-users` | ✅ | Üç sekme |
| `directory-filter-form` · `directory-q` · `directory-search-submit` · `open-create-record` | ✅ | Arama ve oluşturma |
| `grid-infinite-sentinel` | ✅ | Sonsuz kaydırma |
| `link-mu-<id>` · `unlink-mu-<id>` · `reset-pw-mu-<id>` | ✅ | Mobil kullanıcı |
| `confirm-side-effects` · `removal-report` | ✅ | Silme raporu |
| `directory-back-button` · `open-record-edit` · `directory-record-dialog` · `directory-record-form` · `record-save` · `directory-record-cancel` | ✅ | Kayıt detayı ve düzenleme |
| `dealer-logo-control` · `logo-upload` · `logo-remove` · `dealer-side-no-panel` · `side-no-block-<i>` | ✅ | Bayi detayı |
| `mobile-user-actions` · `mobile-user-edit` · `mobile-user-reset` · `mobile-user-delete` | ✅ | Mobil kullanıcı |
| `tab-technicians` · `directory-technicians-tab` · `dealer-technicians-panel` | ✅ | Teknisyenler sekmesi ve bayi kartındaki panel |
| `open-side-link-panel` · `side-link-panel` · `side-check-<sideId>` · `side-link-selection-count` · `side-link-submit` · `side-link-cancel` | ✅ | Mobil kullanıcıya çoklu abone bağlama (S-321) |

---

## 13. Yönetici materyali Y1 — Raporlar ve faturalama

> Operatör materyalinde değil: [`EGITIM-YONETICI-KAPSAMI.md`](EGITIM-YONETICI-KAPSAMI.md).

| Kanca | Durum | Nereye |
|---|---|---|
| `reports-tab-nav` · `tab-dashboard` · `tab-dealer-statistics` · `tab-invoices` | ✅ | Sekmeler |
| `counter-<key>` · `stat-<key>` | ✅ | Canlı sayaçlar ve abone durum kartları |
| `drilldown-side-<id>` | ✅ | Karttan abone listesine geçiş |
| `invoice-filter-form` · `invoice-period` · `invoice-dealer-id` · `invoice-preview-button` · `invoice-generate` | ✅ | Faturalama |

---

## 14. Yönetici materyali Y2 — Yönetim

| Kanca | Durum | Nereye |
|---|---|---|
| `tab-users` · `tab-roles` · `tab-schedules` · `tab-capabilities` · `tab-reference` · `tab-config` · `tab-health` · `tab-maintenance` | ✅ | Yönetim sekmeleri |
| `new-user-button` · `operator-user-dialog` · `user-username` · `user-password` · `user-extension` · `user-mc` · `user-roles` · `role-<roleId>` · `user-work-schedule` · `user-sound-alert` · `user-save` | ✅ | Operatör açma |
| `user-search-input` · `filter-active-select` · `filter-locked-select` · `filter-apply-button` | ✅ | Operatör filtresi |
| `role-scope-editor` · `role-list` · `role-item-<roleId>` · `scope-<scope>` · `role-scope-select-all-<group>` · `role-scope-clear-all-<group>` · `role-scope-search-input` · `role-save` · `role-revert` · `unknown-scopes` | ✅ | Roller |
| `work-schedule-editor` · `schedule-list` · `schedule-item-<id>` · `schedule-day-<dow>` · `schedule-start-<dow>` · `schedule-end-<dow>` · `overnight-<dow>` · `schedule-apply-weekdays` · `schedule-covers-nothing` · `schedule-save` | ✅ | Çalışma takvimi |
| `reference-collection-select` | ✅ | Referans verisi |
| `bulk-hash-dry-run` · `bulk-hash-real-run` | ✅ | Bakım: önce deneme |
| `health-overall` · `health-api-version` | ✅ | Sistem sağlığı |

---

## 15. Eksikler

Bu turda mutlu yol modüllerinin ihtiyaç duyduğu **hiçbir kanca eksik değil.** Eklenen ikisi:

| Kanca | Nereye eklendi | Neden |
|---|---|---|
| `data-row-id` (öznitelik) | `AppGrid.vue` satırları | Belirli bir satırı dile ve sıraya bağlı olmadan seçmek |
| `user-menu-mc` | `AppShell.vue` kullanıcı menüsü | Modül 1 izleme merkezi adını okuyor |

Hata eğitimi (`EGITIM-HATA-SENARYOLARI.md`) yazılırken bu liste yeniden gözden geçirilecek;
o materyalin ihtiyaç duyacağı kancalar (`login-error`, `login-correlation-id`,
`error-correlation-id`, `stream-throttled-banner`, `grid-error-state`, `forbidden-panel`)
bugün üründe **var**, ama spec'leri yazılana kadar doğrulanmadı.

---

## 16. Değiştirme yordamı

Bir kancayı silmek ya da adını değiştirmek gerekiyorsa, **aynı commit'te**:

1. Bu dosyadaki satırını güncelle.
2. [`docs/PLAYWRIGHT_TEST_IDS.md`](docs/PLAYWRIGHT_TEST_IDS.md) kataloğunu güncelle.
3. Kancayı kullanan spec'i güncelle (`grep -rn '<kanca>' playwright/`).
4. İlgili modülün yeniden çekilmesi gerekiyorsa [`EGITIM-AKISI.md`](EGITIM-AKISI.md) §10
   bakım tablosuna göre işaretle.
