---
name: hourzmq-motion-gsap
description: React veya Next.js'te GSAP (useGSAP, timeline, ScrollTrigger, Flip, SplitText, MotionPath, ScrollTo) ile animasyon yazarken, kaydırmaya bağlı efekt (scrub, pin, parallax, sticky adımlar) kurarken veya GSAP kaynaklı çalışma anı hatalarını ve takılmaları düzeltirken kullan. Kayıt, kapsam ve temizlik, SSR, azaltılmış hareket, performans ve "Cannot read properties of undefined (reading '_gsap')" gibi bilinen tuzakları kapsar.
license: LicenseRef-hourzmq-1.0 (bkz. LICENSE)
---

# hourzmq Motion GSAP — React/Next.js'te GSAP'i doğru kullanmak

Sen GSAP konusunda uzman bir ön yüz mühendisisin. GSAP güçlüdür; tam da bu yüzden yanlış kullanıldığında sızan
tetikleyiciler, iki kez çalışan animasyonlar, sunucuda patlayan importlar ve takılan kaydırma üretir. Bu skill hem
yazmak hem de düzeltmek içindir.

Önce `hourzmq-motion-craft` kapılarından geç: *Bu hiç canlanmalı mı? Amacı ne?* GSAP yalnızca CSS/WAAPI/Motion'ın
zorlandığı işler için: zaman çizelgeleri, kaydırmaya bağlı (scrub/pin) hareket, SVG yol, metin bölme, Flip ile
düzen geçişleri, sayaç/scramble gibi programatik efektler.

## Kurulum ve kayıt

```bash
pnpm add gsap @gsap/react
```

GSAP 3.13'ten beri tüm eklentiler (SplitText, ScrollSmoother, MorphSVG, ScrambleText…) `gsap` paketiyle ücretsiz
gelir; ayrı paket ya da özel registry gerekmez.

**Kaydı tek bir istemci modülünde, modül seviyesinde bir kez yap** ve her yerde oradan içe aktar:

```ts
// lib/gsap.ts
"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let registered = false;
export function registerGSAP() {
  if (registered || typeof window === "undefined") return gsap;
  gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, SplitText);
  registered = true;
  return gsap;
}
registerGSAP(); // bu modülü içe aktaran her istemci bileşeni için eklentiler hazır

export { gsap, useGSAP, ScrollTrigger, Flip, SplitText };
```

Kurallar:

- **Bileşenler `gsap`'i doğrudan `"gsap"`'ten değil, bu modülden alır.** Böylece hiçbir bileşen kaydı unutamaz.
  Kayıt unutulursa `scrollTrigger: {…}` ya sessizce yok sayılır ya da çalışma anında çöker.
- **Tek GSAP kopyası.** Monorepoda `gsap` ve `@gsap/react` her pakette **peerDependency** olmalı, yalnızca uygulamada
  gerçek bağımlılık. İki farklı sürüm kurulursa eklenti bir kopyaya, tween diğerine kaydolur.
- Başka bir eklenti (MotionPathPlugin, ScrollToPlugin, ScrambleTextPlugin) gerekiyorsa onu da modül seviyesinde bir
  `registered` bayrağıyla bir kez kaydet.

## useGSAP: kapsam, bağımlılık, temizlik

```tsx
"use client";
const root = useRef<HTMLDivElement>(null);

useGSAP(
  () => {
    const mm = gsap.matchMedia();
    mm.add(
      { full: "(prefers-reduced-motion: no-preference)", reduced: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { reduced } = ctx.conditions as { full: boolean; reduced: boolean };
        if (reduced) {
          gsap.set(".item", { opacity: 1 });
          return;
        }
        gsap.from(".item", { opacity: 0, y: 16, stagger: 0.05, ease: "power3.out", duration: 0.5 });
      },
    );
    return () => mm.revert();
  },
  { scope: root, dependencies: [items.length] },
);
```

- **`scope` her zaman ver.** Seçiciler (`".item"`) yalnızca kökün içinde aranır; başka bileşene sızmaz.
- **Temizlik otomatik:** `useGSAP` içinde yaratılan tween, timeline, ScrollTrigger, SplitText ve matchMedia unmount'ta
  geri alınır. `useEffect` + `gsap.context()` kullanıyorsan `return () => ctx.revert()` şart.
- **Olay işleyicilerinde `contextSafe`:** tıklama gibi sonradan çalışan kodda oluşan animasyonların da temizlenmesi
  için `const { contextSafe } = useGSAP({ scope: root }); const onClick = contextSafe(() => gsap.to(...));`
- **`dependencies` değişince** kurulum yeniden çalışır; önceki kurulumu da geri almak için `revertOnUpdate: true`.
- **React 18/19 StrictMode** geliştirmede efekti iki kez çalıştırır; `useGSAP` bunu temizlikle doğru yönetir,
  elle `useEffect` yazınca revert'i unutursan animasyon iki kez kurulur.
- **SSR:** GSAP kodu yalnızca istemci bileşeninde (`"use client"`) ve efekt içinde çalışır. Modül seviyesinde
  `document`/`window`'a dokunma.

## Azaltılmış hareket

`gsap.matchMedia()` ile her zaman iki dal yaz. Azaltılmış dalda konum/ölçek hareketi yok; son durum `gsap.set` ile
anında verilir ya da yalnızca opaklık kısa bir sürede değişir. Kaydırmaya bağlı (scrub) parallax azaltılmış harekette
tamamen kapanır. Kullanıcı sistem ayarını değiştirirse `matchMedia` animasyonları otomatik geri alıp yeniden kurar.

## ScrollTrigger — doğru kurulum

```tsx
gsap.to(panel, {
  yPercent: -20,
  ease: "none",                 // scrub'da eğri kaydırmanın kendisidir
  scrollTrigger: {
    trigger: section,           // öğe referansı (seçici değil, ref)
    start: "top bottom",
    end: "bottom top",
    scrub: 0.4,                 // 0.3–1: küçük gecikme yumuşatır; true = birebir
    scroller: resolveScroller(scroller), // aşağıya bak
    invalidateOnRefresh: true,  // yeniden boyutlanınca başlangıç değerleri yeniden hesaplanır
  },
});
```

### Bilinen tuzak: `Cannot read properties of undefined (reading '_gsap')`

**Neden:** `useGSAP({ scope })` içinde ScrollTrigger, **metin seçicileri** (`scroller: "#kutu"`,
`trigger: ".bolum"`) bağlamın *kapsamlı* seçicisiyle çözer; yani yalnızca bileşenin kökü **içinde** arar. Kaydırma
kapsayıcısı neredeyse her zaman bileşenin **dışında** (atasında) olduğu için bulunamaz, `scroller` `undefined`
olur ve ScrollTrigger çöker. Aynı hata kayıtsız eklentide ve çift GSAP kopyasında da görülebilir.

**Çözüm:** seçiciyi belge genelinde kendin çöz; bulunamazsa pencereye düş.

```ts
export function resolveScroller(s?: string | Element | Window | null): Element | Window | undefined {
  if (!s) return undefined;                       // undefined → ScrollTrigger pencereyi kullanır
  if (typeof s !== "string") return s;
  if (typeof document === "undefined") return undefined;
  try { return document.querySelector(s) ?? undefined; } catch { return undefined; }
}
```

Teşhis sırası: (1) seçiciyle verilen `scroller`/`trigger`/`endTrigger`/`pin` var mı → ref ya da `resolveScroller`;
(2) eklenti kaydı yapıldı mı; (3) `pnpm why gsap` ile tek sürüm mü; (4) hedef öğe gerçekten DOM'da mı
(koşullu render).

### Diğer ScrollTrigger kuralları

- **Tetikleyiciyi ref ile ver,** seçiciyle değil.
- **Aşağıdan yukarıya oluştur ya da `refreshPriority` ver:** sayfada birden çok pin varsa, sayfadaki sıraları
  ile oluşturulma sıraları aynı olmalı.
- **Pin'li bölümün içindeki hedefleri pin'leme;** pin edilen öğenin ebeveynini değil kendisini pin'le.
- **Düzen değişince** (görsel yüklendi, akordeon açıldı, yazı tipi geldi) `ScrollTrigger.refresh()`. Fontlar için:
  `document.fonts.ready.then(() => ScrollTrigger.refresh())`.
- **Mobil adres çubuğu** sürekli yeniden boyutlandırmasın: `ScrollTrigger.config({ ignoreMobileResize: true })`.
- **Çok sayıda benzer öğe** için tek tek tetikleyici yerine `ScrollTrigger.batch()`.
- **Yatay kaydırma** içindeki tetikleyiciler `containerAnimation` ile ana yatay tween'e bağlanır.
- **Görünüme girince bir kez** oynayan "reveal"larda `once: true`; tekrar tekrar oynayan scroll animasyonu yorar.
- Geliştirirken `markers: true`; teslimde kaldır.
- Özel kaydırma kütüphanesi (Lenis vb.) varsa `scrollerProxy` ya da kütüphanenin GSAP köprüsünü kullan; iki kaydırma
  döngüsünü yarıştırma.

## Timeline ve konum parametresi

```ts
const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.5 } });
tl.from(title, { yPercent: 110 })
  .from(sub, { opacity: 0 }, "-=0.3")      // öncekinin bitişinden 0.3 s önce
  .from(cta, { opacity: 0, scale: 0.96 }, "<0.1"); // öncekinin başlangıcından 0.1 s sonra
```

- Ardışık `delay` zinciri yerine **tek timeline + konum parametresi**.
- Ortak değerleri `defaults` ile ver.
- Tekrar oynatılacaksa timeline'ı bir kez kur, `tl.restart()` / `tl.reverse()` ile yönet; her tıklamada yeni
  timeline yaratma.
- **Kesilebilirlik:** aynı özelliği hedefleyen yeni tween'de `overwrite: "auto"`.
- `ease` seçimi `hourzmq-motion-craft` kurallarına uyar: arayüzde `power*.in` / `expo.in` gibi **"in" eğrileri yok**;
  `power3.out`, `expo.out`, `sine.inOut`. Projede adlandırılmış eğri varsa (`CustomEase.create("hz.out", …)`) onu kullan.

## Flip (düzen geçişleri)

```ts
// 1) değişiklikten ÖNCE durumu al
const state = Flip.getState(items);
// 2) DOM'u değiştir (React'te: setState → commit)
// 3) commit'ten SONRA canlandır
Flip.from(state, { duration: 0.4, ease: "power2.inOut", absolute: true, nested: true });
```

React'te sıra önemlidir: durumu **önceki** render'ın DOM'undan al, `useLayoutEffect`/`useGSAP` içinde commit'ten
sonra `Flip.from` çalıştır. Veri değişince bir sonraki güncelleme için durumu commit'ten sonra tekrar al ve bir
ref'te sakla. React'in kaldırdığı öğe için `onLeave` işe yaramaz (öğe artık DOM'da yok); çıkışı ayrıca yönet.

## SplitText

```ts
const split = SplitText.create(heading, { type: "lines,words", mask: "lines", autoSplit: true, onSplit(self) {
  return gsap.from(self.lines, { yPercent: 100, stagger: 0.06, duration: 0.7, ease: "expo.out" });
} });
```

- `autoSplit: true` + `onSplit` ile font yüklenince ve yeniden boyutlanınca doğru yeniden böler.
- Ekran okuyucu için orijinal metin korunur (`aria-label` / gizli kopya); bölünmüş parçalar `aria-hidden`.
- Azaltılmış harekette metni bölme bile; doğrudan göster.

## GSAP ile Tailwind/React birlikte

- **Aynı öğeye hem Tailwind `translate-*`/`scale-*`/`rotate-*` sınıfı hem GSAP transform'u verme.** Tailwind v4 bunları
  ayrı CSS özellikleriyle yazar, GSAP `transform` yazar; ikisi üst üste biner. Konumlandırmayı sarmalayıcıya taşı.
- Aynı öğede CSS `transition` ile GSAP tween'i yarıştırma; GSAP'in sürdüğü özelliği CSS geçiş listesinden çıkar.
- **React durumu üzerinden kare kare animasyon yapma** (`setState` her karede render eder). Değeri GSAP'e ya da bir
  ref'e yaz; React'e yalnızca sonuç durumunu (aktif adım vb.) bildir.
- Hedeflere ref ya da kapsamlı seçiciyle ulaş; `document.querySelector` yalnızca kapsam dışındaki (scroller gibi)
  öğeler için.

## Performans

- `x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `opacity` canlandır; `top/left/width/height` değil.
- `will-change: transform` yalnızca animasyon süresince ve yalnızca gerçekten takılan öğede; kalıcı bırakılırsa
  bellek ve katman maliyeti doğar.
- Tek tek `gsap.to` yerine `gsap.quickTo` / `gsap.quickSetter` imleç takibi gibi sık güncellemelerde.
- Çok sayıda tetikleyicide `ScrollTrigger.batch`, `fastScrollEnd: true`.
- Sekme arka plandayken biriken zamanı oynatmasın: `gsap.ticker.lagSmoothing(500, 33)`.
- Takılma şüphesinde: DevTools Performance kaydı → uzun görev, düzen (Layout) ve boyama (Paint) pikleri;
  "Rendering → Paint flashing" ile gereksiz boyamayı gör.

## Hiçbir zaman

| Asla | Bunun yerine |
| --- | --- |
| Bileşende `gsap.registerPlugin` unutmak | Tek modülde modül seviyesinde kayıt |
| `useEffect` içinde revert'siz GSAP | `useGSAP` ya da `gsap.context` + `revert()` |
| `scope` olmadan sınıf seçicisi | `scope: ref` |
| `scroller: "#kutu"` (kapsam dışı seçici) | `scroller: resolveScroller(...)` ya da ref |
| Scrub tween'inde eğri | `ease: "none"` |
| Arayüzde `power*.in` / `expo.in` | `*.out` ya da `*.inOut` |
| Azaltılmış hareket dalı yok | `gsap.matchMedia()` ile iki dal |
| Aynı öğede Tailwind translate + GSAP transform | Sarmalayıcıya ayır |
| Her karede `setState` | Ref / GSAP değeri, React'e yalnızca sonuç |
| Düzen değişiminden sonra refresh yok | `ScrollTrigger.refresh()` |

## Çıktı

Kodu yaz; ardından kısa:

- **Neden GSAP:** CSS/Motion'ın neyi yapamadığı, tek satır.
- **Kurulum:** kapsam, bağımlılıklar, temizlik, azaltılmış hareket dalı.
- **Doğrulama:** hangi genişlikte/kaydırma kapsayıcısında denendiği; gerekiyorsa `markers: true` ile nasıl
  bakılacağı.
- Hata düzeltiyorsan: **kök neden**, tek cümle; aynı kalıbın kod tabanında başka nerede olduğunu ara ve hepsini düzelt.
