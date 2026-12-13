# hourzmq skill'leri

Claude (Claude.ai, Claude Code, Claude Agent SDK) için beş skill. Her biri kendi klasöründe `SKILL.md`, `LICENSE`
ve `NOTICE.md` ile gelir.

| Skill | Tür | Ne zaman |
| --- | --- | --- |
| [`hourzmq-visual-craft`](hourzmq-visual-craft/SKILL.md) | Görsel | Yeni arayüz, sayfa, bileşen kurarken: yön, tipografi, renk, yüzey, boşluk, durumlar, mobil |
| [`hourzmq-visual-audit`](hourzmq-visual-audit/SKILL.md) | Görsel | Var olan arayüzü denetlerken, en kötü durum verisiyle kırarken, "premium" hale getirirken |
| [`hourzmq-motion-craft`](hourzmq-motion-craft/SKILL.md) | Animasyon | CSS / WAAPI / Motion ile hareket, jest, geçiş yazarken ya da incelerken |
| [`hourzmq-motion-gsap`](hourzmq-motion-gsap/SKILL.md) | Animasyon | React/Next.js'te GSAP, ScrollTrigger, Flip, SplitText; GSAP hatalarını düzeltirken |
| [`hourzmq-security-guard`](hourzmq-security-guard/SKILL.md) | Güvenlik | Web uygulaması, npm paketi, CLI, MCP sunucusu, GitHub Actions denetimi ve sertleştirme |

Bu beş skill herhangi bir projede kullanılabilir; hourzmq ui kütüphanesine bağlı değildir.

## Kurulum

**Paketleri üret** (Node.js 22+, ek bağımlılık yok):

```bash
node scripts/pack-skills.mjs   # dist-skills/<ad>.skill dosyaları
```

Hazır paketler ayrıca bu deponun **Releases** sayfasında da bulunur.

**Claude.ai / Claude masaüstü:** Ayarlar → Yetenekler (Capabilities) → Skills → "Skill yükle" → `.skill` dosyasını
seçin. (Kuruluş hesaplarında bu seçenek yöneticinin izniyle görünür.)

**Claude Code (kişisel):**

```bash
# macOS / Linux
cp -r hourzmq-* ~/.claude/skills/
# Windows PowerShell
Copy-Item -Recurse hourzmq-* $env:USERPROFILE\.claude\skills\
```

**Claude Code (proje):** klasörleri projenizin `.claude/skills/` dizinine kopyalayın ve commit'leyin; ekipteki
herkes aynı skill'leri kullanır.

## Lisans

Tüm skill'ler **LicenseRef-hourzmq-1.0** ile lisanslıdır (kök dizindeki `LICENSE` ile aynı metin): kişisel ve
ticari projelerde ücretsiz kullanım ve değişiklik serbest; skill'lerin kendisi ya da türevleri **satılamaz** ve
ücretli skill/prompt paketi olarak dağıtılamaz. Paylaşırken `LICENSE` ve `NOTICE.md` korunur.

Telif sahibi: **Copyright (c) 2026 HourZmq and HourZmq Contributors.** Katkı verenler eklendikçe "Contributors"
kapsamına girer; HourZmq proje sahibidir ve lisans koşullarını belirler.

## GitHub'a yükleme

```powershell
git init -b main
git add -A
git commit -m "hourzmq skills 1.0"
git remote add origin https://github.com/kullanici-adiniz/hourzmq-skills.git
git push -u origin main

node scripts/pack-skills.mjs
gh release create v1.0.0 dist-skills/*.skill --title "hourzmq skills 1.0" --notes "5 skill: 2 görsel, 2 animasyon, 1 güvenlik"
```

`gh` yoksa GitHub → Releases → Draft a new release → etiket `v1.0.0` → `dist-skills` içindeki 5 `.skill`
dosyasını sürükleyip Publish.
