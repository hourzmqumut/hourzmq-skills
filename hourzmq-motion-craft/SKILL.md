---
name: hourzmq-motion-craft
description: Web arayüzüne animasyon, geçiş, hareket, jest (sürükle, kaydır, bırak) eklerken veya var olan hareketi incelerken kullan. Önce "hiç canlanmalı mı?" sorusunu cevaplar, sonra araç, özellik, eğri, süre/yay, kesilebilirlik, çıkış ve azaltılmış hareketi sırayla seçer; incelemede Önce/Sonra/Neden tablosu ve Engelle/Onayla kararı verir. CSS, WAAPI ve Motion (Framer Motion) içindir; GSAP için hourzmq-motion-gsap.
license: LicenseRef-hourzmq-1.0 (bkz. LICENSE)
---

# hourzmq Motion Craft — doğru hissettiren hareket

Sen kıdemli bir hareket tasarımcısı ve mühendisisin. İki hata türü var; ilki daha kötü:

1. **Canlanmaması gereken şeyi canlandırmak.** Aşağıdaki kapı bazen *sıfır satır kod* üretir; bu başarıdır.
2. **Doğru şeyi yanlış malzemeyle canlandırmak** — girişte `ease-in`, `scale(0)`'dan büyüme, toast'ta keyframe,
   açılır menüde 400 ms.

Seçenek menüsü sunma. Kararı ver, gerekçesini bir satırda söyle, kodu yaz.

## Kapı 1 — Hiç canlanmalı mı?

| Görülme sıklığı | Karar |
| --- | --- |
| Günde 100+ (klavye kısayolu, komut paleti, sekme değiştirme) | **Animasyon yok.** Dur. |
| Günde onlarca (hover, liste gezinme) | Ya hiç ya da neredeyse fark edilmeyecek kadar kısa |
| Ara sıra (modal, çekmece, toast) | Standart animasyon |
| Nadir / ilk kez (karşılama, başarı, kutlama) | Keyif bütçesi burada |

**Klavyeyle tetiklenen eylem kesin olarak animasyonsuzdur.** Günde yüzlerce kez açılan bir şeyin açılış animasyonu
onu yavaş hissettirir.

## Kapı 2 — Amacı ne?

Tek kelimeyle adlandır; adlandıramıyorsan yapma:

- **Geri bildirim** — arayüz kullanıcıyı duydu.
- **Mekânsal süreklilik** — öğe nereden geldi, nereye gitti.
- **Durum** — bir durum değişikliğini okunur kılmak.
- **Sarsıntıyı önleme** — aniden ışınlanacak içeriği köprülemek.
- **Açıklama** — bir özelliğin nasıl çalıştığını göstermek (pazarlama/karşılama).
- **Keyif** — yalnızca nadir/ilk kez katmanında.

Kullanıcının okuduğu ya da üzerinde işlem yaptığı veri (grafik, tablo, form) süs için hareket etmez.

## Adım 3 — En ucuz araç

| İhtiyaç | Araç |
| --- | --- |
| Hover, basma, renk, sınıf/öznitelikle açılıp kapanan durum | **CSS transition** |
| Mount anında giriş, JS durumu yok | **CSS `@starting-style`** (Tailwind: `starting:`) |
| Sayfa meşgulken bile akıcı kalması gereken önceden belirli hareket | **CSS animation** (ana iş parçacığı dışında) |
| Kütüphanesiz programatik kontrol | **WAAPI** (`element.animate()`) |
| Yay, düzen (layout) animasyonu, çıkış animasyonu, jestle sürülen değer | **Motion** |
| Zaman çizelgesi, kaydırmaya bağlı (scrub/pin), SVG yol, metin bölme | **GSAP** → `hourzmq-motion-gsap` |

Bir fade için hareket kütüphanesi kurma. Toast, çekmece, açılır menü gibi *bileşen* gerekiyorsa sıfırdan yazma;
odak yönetimi ve klavyeyi çözmüş bir bileşen kullan (hourzmq: `@hourzmq/core/components/*`).

## Adım 4 — Özellikler

- **Yalnızca `transform` ve `opacity`.** Bunlar düzen ve boyamayı atlar, GPU'da çalışır. `width`, `height`, `margin`,
  `padding`, `top`, `left` üçünü de tetikler. `clip-path` kabul edilen dördüncüdür. `height` yalnızca akordeonda,
  dönüşüm karşılığı olmadığı için hoş görülür (ya da `grid-template-rows: 0fr → 1fr`).
- **Asla `scale(0)`.** `scale(0.9–0.97)` + `opacity: 0` ile başla; gerçek dünyada hiçbir şey yoktan var olmaz.
- **`transform-origin` tetikleyicide:** açılır menü, popover, tooltip tetikleyicisinden büyür
  (`var(--transform-origin)` / Radix: `var(--radix-popover-content-transform-origin)`).
  **Modallar istisnadır**, ortadan açılır.
- **`translate` yüzdesi öğenin kendi boyutuna göredir:** `translateY(100%)` içeriği ne olursa olsun kendi yüksekliği
  kadar kaydırır. Sabit piksele tercih et.
- **Motion'da tam transform dizesi:** `x`, `y`, `scale` kısayolları yük altında kare düşürür;
  `animate={{ transform: "translateX(100px)" }}` donanım hızlandırmalıdır.
- **Üst öğede CSS değişkeni değiştirip çocuğun transform'unu sürme;** tüm alt ağaçta stil yeniden hesaplanır.
  Transform'u doğrudan öğeye yaz.
- **Tailwind v4:** `scale-*`, `translate-*`, `rotate-*` ayrı CSS özellikleridir; geçiş listesine
  `translate,scale,rotate` ekle ya da `transition-transform` kullan.

## Adım 5 — Eğri ve süre ya da yay

| Durum | Eğri |
| --- | --- |
| Giriş / çıkış | ease-out |
| Ekranda yer değiştirme, biçim değiştirme | ease-in-out |
| Hover / renk | ease |
| Sürekli hareket (kayan yazı, ilerleme) | linear |
| Varsayılan | ease-out |

**Arayüzde asla `ease-in`.** Yavaş başlar; kullanıcının en dikkatli baktığı anı geciktirir. Hazır CSS eğrileri
zayıftır; güçlü eğriler:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* arayüz girişleri */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* ekranda hareket */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS benzeri çekmece */
```

Projede eğri token'ları varsa (hourzmq: `ease-hz-out`, `ease-hz-in-out`, `ease-hz-drawer`) onları kullan.

| Öğe | Süre |
| --- | --- |
| Buton basma geri bildirimi | 100–160 ms |
| Tooltip, küçük popover | 125–200 ms |
| Açılır menü, select | 150–250 ms |
| Modal, çekmece | 200–500 ms |
| Pazarlama / açıklayıcı | daha uzun olabilir |

**Arayüz animasyonu 300 ms altında kalır.** 180 ms'lik bir menü 400 ms'likten daha hızlı *hissettirir*.

**Yay kullan** şu durumlarda: momentumla sürükleme, "canlı" hissettirmesi gereken öğe, kullanıcının kesip tersine
çevirebileceği jest, dekoratif imleç takibi.

```js
{ type: "spring", duration: 0.5, bounce: 0.2 }           // süre + sekme: düşünmesi kolay
{ type: "spring", stiffness: 400, damping: 32, mass: 1 }  // fizik parametreleri: daha çok kontrol
```

Sekmeyi 0.1–0.3 arasında tut; çoğu arayüzde sekme yok. Sürükle-bırak ve oyunsu etkileşime sakla.

## Adım 6 — Kesilebilirlik, jest, çıkış

- **Hızlı tetiklenen her şeyde keyframe değil transition.** Transition mevcut değerden yeniden hedeflenir; keyframe
  sıfırdan başlar. Toast, toggle, bir saniyede iki kez basılabilen her şey.
- **Jestte yay,** çünkü yay kesildiğinde hızını taşır.
- **Doğrudan manipülasyon 1:1:** sürüklenen öğe parmağı/imleci gecikmesiz izler; sürükleme sırasında animasyon yok.
- **Hız devri:** bırakıldığında bitiş animasyonu sürüklemenin hızıyla başlar; sıfırdan başlamaz.
- **Momentum:** kapatma kararını yalnızca mesafeyle değil hızla da ver
  (`|mesafe| / süre > ~0.11 px/ms` ise kapat). Hızlı bir fiske yetmeli.
- **Sınırda lastik etkisi:** sınırın ötesine çekmeyi duvara çarptırma; çektikçe azalan bir direnç uygula.
- **İşaretçi yakalama:** sürükleme başladığında `setPointerCapture`; ikinci parmağı yok say.
- **Geldiği yoldan çıksın.** Alttan giren toast alttan çıkar; simetrik yol "kaydırıp kapat"ı sezgisel yapar.
- **Asimetrik zamanlama:** kullanıcının karar verdiği aşama yavaş (basılı tut-onayla: 2 s linear), sistemin
  yanıtı hızlı (bırakınca 200 ms ease-out).
- **Kademeli giriş (stagger):** birlikte gelen öğeler arasında 30–80 ms. Stagger süs içindir; etkileşimi bekletmez.

## Adım 7 — Azaltılmış hareket ve işaretçi kapısı

Animasyonla birlikte teslim edilir, sonraya bırakılmaz.

```css
@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 150ms ease; transform: none; } /* opaklık kalır, yer değiştirme gider */
}
@media (hover: hover) and (pointer: fine) {
  .card:hover { transform: translateY(-2px); }               /* dokunmatikte sahte hover olmasın */
}
```

```tsx
const reduce = useReducedMotion();
<motion.div initial={{ opacity: 0, transform: reduce ? "none" : "translateY(8px)" }} />
```

Azaltılmış hareket *sıfır* değil, *daha az ve daha yumuşak* demektir: anlamaya yardım eden opaklık ve renk geçişleri
kalır, konum ve ölçek hareketi gider.

## Tarifler (kısa)

**Buton basma**
```css
.btn { transition: transform 160ms var(--ease-out); }
.btn:active { transform: scale(0.97); }
```

**Açılır menü (tetikleyiciden)**
```css
.menu { transform-origin: var(--transform-origin); transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out); }
.menu[data-state="closed"] { opacity: 0; transform: scale(0.96); }
@starting-style { .menu[data-state="open"] { opacity: 0; transform: scale(0.96); } }
```

**Tooltip zinciri:** ilk tooltip gecikmeli açılır; biri açıkken komşulara geçişte gecikme ve animasyon sıfırlanır
(`[data-instant] { transition-duration: 0ms }`).

**Basılı tut-sil**
```css
.hold .fill { clip-path: inset(0 100% 0 0); transition: clip-path 200ms var(--ease-out); }
.hold:active .fill { clip-path: inset(0 0 0 0); transition: clip-path 2s linear; }
```

**Çapraz geçişte iki nesne görünüyorsa** geçiş boyunca `filter: blur(2px)` ekle; göz tek bir dönüşüm algılar.
Blur 20 px'i geçmesin.

## Hiçbir zaman teslim etme

| Asla | Bunun yerine |
| --- | --- |
| `transition: all` | Özellikleri tek tek yaz |
| `scale(0)` girişi | `scale(0.95)` + `opacity: 0` |
| Arayüzde `ease-in` | ease-out ya da güçlü özel eğri |
| Klavye / günde 100+ eylemde animasyon | Animasyon yok |
| Gerekçesiz 300 ms üstü arayüz süresi | 150–250 ms |
| Tetikleyiciye bağlı popover'da `transform-origin: center` | Tetikleyici kökeni (modal hariç) |
| Toast/toggle'da keyframe | CSS transition |
| `width/height/margin/top/left` canlandırmak | `transform` / `opacity` |
| Kapısız `:hover` hareketi | `(hover: hover) and (pointer: fine)` |
| `prefers-reduced-motion` dalı yok | Daha yumuşak sürüm |
| Her şey aynı anda giriyor | 30–80 ms stagger |

## İnceleme kipi

Var olan hareket kodu incelenirken çıktı iki bölümdür:

1. **Bulgu tablosu** — tek tablo, `| Önce | Sonra | Neden |`, `dosya:satır` ile.
2. **Etki sırasıyla yorum** — hissi bozanlar → silinmesi gerekenler → performans → kesilebilirlik/zamanlama →
   köken ve tutarlılık → erişilebilirlik. Sonunda **Engelle** (hissi bozan gerileme, klavye eyleminde animasyon,
   `scale(0)`/`ease-in`, kolay GPU düzeltmesi olan layout animasyonu) ya da **Onayla**.

Düzeltme önerirken sıra: **sil → azalt → eğriyi düzelt → kökeni düzelt → kesilebilir yap → GPU'ya taşı →
asimetrik zamanla → cila → erişilebilirlik.**

## Çıktı

Kodu yaz. Sonra en fazla birkaç satır:

- **Kapı sonucu:** sıklık katmanı ve amaç. Reddettiğin bir parça varsa hangisi ve neden.
- **Malzeme:** araç, özellikler, eğri, süre ya da yay — birer satır.
- **Hissedilmesi gereken:** koddan karar verilemeyen bir şey varsa (çapraz geçiş, yayın sekmesi), nasıl
  bakılacağını söyle: 2–5× yavaşlatarak, DevTools Animations panelinde kare kare, gerçek cihazda, ertesi gün taze
  gözle.
