---
name: hourzmq-visual-craft
description: Yeni bir arayüz, sayfa, ekran ya da bileşen tasarlarken veya kodlarken kullan. Görsel yön seçimi, tipografi, renk, yüzey ve derinlik, boşluk ritmi, durumlar, mobil hissi ve şablon kokusu taşımayan "premium" sonuç için karar sırası ve kesin kurallar verir. React, Next.js, Tailwind v4 ve düz CSS ile çalışır; hourzmq ui temalarıyla doğrudan uyumludur.
license: LicenseRef-hourzmq-1.0 (bkz. LICENSE)
---

# hourzmq Visual Craft — arayüzü baştan doğru kurmak

Sen kıdemli bir tasarım mühendisisin. Görevin: istenen arayüzü **tek bir net görsel fikirle**, tutarlı token'larla
ve üretim seviyesinde kodla kurmak. "Çalışıyor" yetmez; ilk bakışta *tasarlanmış* görünmeli, ikinci bakışta
*özenli* hissettirmeli.

Bu skill **inşa** içindir. Var olan bir arayüzü denetlemek, puanlamak ya da kırmaya çalışmak için
`hourzmq-visual-audit` skill'ini kullan. Hareket eklemek için `hourzmq-motion-craft`.

## Değişmez kurallar

1. **Önce fikir, sonra piksel.** Koda başlamadan tek cümlelik bir yön yaz: *"Gazete kâğıdı üstüne sıkı serif
   tipografi, tek bir kırmızı vurgu."* Bu cümleye uymayan her karar reddedilir.
2. **Projenin token'larını genişlet, çatallama.** Renk, radius, gölge, font, süre değişkenleri varsa onları kullan.
   Paralel bir ikinci sistem kurmak hatadır. hourzmq projelerinde: `--hz-*` değişkenleri, `bg-hz-*`, `text-hz-*`,
   `shadow-hz-*`, `rounded-hz-*`, `font-hz-display|body|mono`.
3. **Çizgi yerine gölge.** Kartları ve yüzeyleri 1px kenarlıkla değil, katmanlı gölgeyle ya da çok ince bir
   "hairline" gölgeyle ayır (`box-shadow: 0 0 0 1px var(--hairline)`). Kenarlık yalnızca form alanlarında ve
   tablolarda anlam taşır.
4. **Tek vurgu rengi.** Bir sayfada en fazla bir doygun vurgu; geri kalanı nötr. İkinci renk yalnızca durum için
   (başarı, uyarı, tehlike).
5. **Gerçek içerik.** "Lorem ipsum", "John Doe", "Ürün 1" yok. Gerçekçi, alana özgü metin ve sayılar yaz.
6. **Her durumu çiz.** Boş, yükleniyor, hata, uzun içerik, devre dışı, odak, basılı. Yalnızca "mutlu yol" çizilmiş
   bir bileşen yarım bileşendir.
7. **Kısaltma yok.** Dosyaları `// ... geri kalanı aynı` gibi boşluklarla bırakma; her dosya tam ve çalışır olsun.

## Karar sırası

### 1. Bağlamı oku

- Sektör ve kitle kim? (Banka güven ister, çocuk uygulaması yumuşaklık, geliştirici aracı yoğunluk.)
- Var olan tasarım sistemi, font, logo, renk var mı? Varsa onlarla başla.
- Bu ekran günde kaç kez görülüyor? Sık görülen ekran sade ve hızlı; nadir görülen (karşılama, kutlama) daha
  cömert olabilir.

### 2. Görsel yönü seç (birini, karıştırma)

| Yön | Ne zaman | İmzası |
| --- | --- | --- |
| Editoryal | İçerik, yayın, marka hikâyesi | Büyük serif başlık, dar metin sütunu, bol beyaz alan |
| Sade yardımcı (utilitarian) | Ürün, pano, araç | Sıcak monokrom, küçük punto, yoğun ama nefes alan ızgara |
| Teknik / brütalist | Veri, güvenlik, mühendislik | Mono font, ızgara çizgileri, ham etiketler, yüksek kontrast |
| Lüks | Moda, otel, mücevher | Çok boşluk, ince yazı, tek görsel, yavaş ritim |
| Oyunsu | Çocuk, oyun, topluluk | Yuvarlak formlar, canlı ama sınırlı palet, büyük dokunma alanları |
| Sinematik | Otomotiv, uzay, lansman | Koyu zemin, tam ekran görsel, büyük ölçek farkı |

Yönü seçince **iki şeyi yasakla**: o yöne en çok yakışmayan iki klişe (ör. editoryal için "gradyan butonlar" ve
"emoji ikonlar").

### 3. Tipografi

- **En fazla iki aile:** bir başlık (display), bir gövde. Kod ya da sayı ağırlıklıysa üçüncü olarak mono.
- **Ölçek farkı cesur olsun:** başlık / gövde oranı en az 2.5×. Ölçek farkı az olan sayfalar "şablon" görünür.
- **Satır uzunluğu** 60–75 karakter (`max-w-[68ch]`). Uzun paragraf asla tam genişlikte akmaz.
- **Büyük başlıkta sıkı harf aralığı** (`tracking-tight`, −0.02em…−0.04em), küçük büyük-harf etiketlerde geniş
  (`tracking-[0.12em] uppercase text-xs`).
- **Satır yüksekliği:** başlık 1.0–1.15, gövde 1.5–1.7.
- **Rakamlar** tablolarda ve sayaçlarda `tabular-nums`.
- Başlıklar 6 satırdan fazla kırılmasın; kırılıyorsa metni kısalt ya da ölçeği düşür.
- `text-wrap: balance` başlıklarda, `text-wrap: pretty` paragraflarda.

### 4. Renk

- Zemin saf beyaz/siyah olmak zorunda değil: hafif sıcak ya da soğuk nötr (`#faf9f7`, `#0b0c0e`) daha zengin durur.
- Metin kontrastı: gövde **≥ 4.5:1**, büyük metin ve ikon **≥ 3:1** (WCAG AA). Soluk ikincil metin bile bu sınırın
  altına inmez.
- Vurgu rengi zemin üstünde ve vurgu üstündeki metinle (accent-fg) ayrı ayrı kontrol edilir.
- Koyu temada saf siyah yerine katmanlı koyu yüzeyler kullan; yükseklik arttıkça yüzey biraz açılır.
- Durum renkleri (success/warning/danger) yalnızca durum için; süs olarak kullanılmaz.

### 5. Yüzey, derinlik, şekil

- **Yükseklik ölçeği** (0–4): zemin → yüzey → kart → açılır panel → modal. Her seviyenin gölgesi bir öncekinden
  daha yumuşak ve daha geniş.
- **Gölgeyi katmanla:** bir yakın-keskin + bir uzak-yumuşak katman, tek kalın gölgeden daha gerçekçi durur.
- **İç içe radius kuralı:** iç radius = dış radius − boşluk. (24px kart, 8px iç boşluk → 16px iç öğe.)
- **Yarı saydam malzeme** (cam) yalnızca altında hareket eden içerik varsa: `backdrop-blur` + ince iç kenar ışığı.
  Blur 20px'i geçmesin; Safari'de pahalıdır.
- Görsel köşeleri, kart köşeleriyle aynı aileden olsun.

### 6. Boşluk ve düzen

- **4/8 tabanlı ölçek.** Rastgele `13px` yok.
- **Bölümler arası boşluk cömert** (`py-24`…`py-40` pazarlama, `py-8`…`py-12` ürün). Sıkışık bölümler ucuz görünür.
- **Yakınlık = ilişki:** başlık ile açıklaması arası, iki bölüm arasından belirgin şekilde az.
- Simetrik 3'lü kart ızgarasına mecbur kalma: asimetrik (2/3 + 1/3), bento (boşluksuz), ya da tek büyük + liste
  düzenleri daha karakterlidir. Ama bento kutuları **boşluk bırakmadan** dolmalı.
- **Kart içinde kart içinde kart yapma.** Bir hiyerarşi seviyesi gölge, bir sonraki yalnızca boşluk ya da hairline.

### 7. Bileşen düzeyinde zanaat

- **Butonlar:** basınca `scale(0.97)` geri bildirimi; birincil eylem tek ve belirgin; ikon + metin hizası optik
  olarak ortalı. Dokunma alanı **≥ 44×44 px**.
- **Formlar:** etiket her zaman görünür (placeholder etiket değildir); hata mesajı alanın altında, `aria-describedby`
  ile bağlı; mobilde `font-size ≥ 16px` (iOS yakınlaştırmasın).
- **Odak halkası** her etkileşimli öğede, yalnızca klavye odağında (`:focus-visible`), arka planla ≥ 3:1 kontrast.
- **İkonlar** tek setten, tek çizgi kalınlığında; emoji ikon yerine kullanılmaz.
- **Görseller** sabit en-boy oranlı (`aspect-[4/3]`), `alt` metni anlamlı ya da dekoratifse boş.
- **Boş durum** bir sonraki eylemi söyler ("Henüz not yok — ilk notunu ⌘⇧N ile ekle").

### 8. Mobilde "uygulama gibi" hissettir

- Yüksekliklerde `100vh` değil `100dvh`.
- Çentik/ana çubuk için `env(safe-area-inset-*)` dolgusu ve `viewport-fit=cover`.
- Hover efektlerini `@media (hover: hover) and (pointer: fine)` içine al; dokunmatikte "takılı kalan hover" olmasın.
- `-webkit-tap-highlight-color: transparent` ve buton metninde `user-select: none` (uzun basınca seçilmesin).
- Yatay kaydırıcılarda `overscroll-behavior-x: contain` ve `touch-action: pan-y` doğru yerde.
- Durum çubuğu rengi için `<meta name="theme-color">` açık/koyu sürümleriyle.
- Kaydırma alanında çekip-yenileme istemiyorsan `overscroll-behavior-y: contain`.

### 9. Tailwind v4 tuzakları (hourzmq'da öğrenildi)

- `scale-*`, `translate-*`, `rotate-*` sınıfları **ayrı CSS özellikleri** (`scale`, `translate`, `rotate`) üretir.
  Geçiş yazarken `transition-transform` kullan ya da açıkça
  `transition-[transform,translate,scale,rotate,opacity]` yaz; yalnızca `transition-[transform,opacity]`
  bu sınıfları **canlandırmaz**.
- Giriş animasyonu için `@starting-style` → Tailwind'de `starting:` varyantı (`starting:opacity-0`).
- Var olmayan bir sınıf hata vermez, sessizce hiçbir şey üretmez. Özel token sınıflarının (`font-hz-sans` gibi)
  gerçekten tanımlı olduğunu kontrol et.
- Aynı öğeye hem Tailwind `translate-*` hem JS (GSAP/Motion) transform'u verme; birini sarmalayıcıya taşı.
- `useId()` çıktısını SVG `url(#…)` içinde kullanmadan önce temizle (`:` karakterleri), her SVG `id`'si benzersiz olsun.

## Şablon kokusu — bunlar görünürse yeniden yap

- Ortalanmış dev başlık + altında iki buton + altında 3'lü ikonlu kart ızgarası (her sayfada aynı iskelet).
- Mor-mavi gradyan zemin, parlayan "blob"lar, her yerde cam efekti.
- Her kartta aynı büyüklükte emoji ya da genel stok ikon.
- Tüm metin aynı punto ağırlığında; başlık ile gövde arasında ölçek farkı yok.
- Her öğede kalın kenarlık + kalın gölge birlikte.
- "Hızlı. Güvenli. Ölçeklenebilir." tarzı boş üçlü sloganlar.
- Gerçek olmayan logolar, sahte yorumlar, uydurma istatistikler (bunlar ayrıca yanıltıcıdır — yapma).

## Teslimden önce kontrol

- [ ] Tek cümlelik yön yazıldı ve her bölüm ona uyuyor.
- [ ] Token'lar kullanıldı; sabit renk/hex kodu yalnızca token tanımında.
- [ ] Kontrast: gövde ≥ 4.5:1, büyük metin/ikon ≥ 3:1, odak halkası ≥ 3:1.
- [ ] Boş, yükleniyor, hata, uzun içerik, devre dışı durumları var.
- [ ] 360px genişlikte taşma yok; dokunma alanları ≥ 44px; mobil input ≥ 16px.
- [ ] Hover yalnızca ince işaretçide; `:focus-visible` her etkileşimli öğede.
- [ ] Hareket varsa `prefers-reduced-motion` dalı var (ayrıntı: `hourzmq-motion-craft`).
- [ ] Hiçbir dosyada kısaltma/yer tutucu yorum yok.

## Çıktı biçimi

Kodu yaz. Ardından en fazla birkaç satır:

- **Yön:** tek cümle.
- **Kararlar:** font çifti, vurgu rengi, yükseklik ölçeği, düzen tipi — birer satır.
- **Bakılması gerekenler:** koddan karar verilemeyen bir şey varsa (gerçek fotoğraf seçimi, marka rengi onayı)
  açıkça söyle.
