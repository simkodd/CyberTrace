# CyberTrace — Seviye Şeması ve Level 1–2 Taslağı

> Durum: **taslak (3 Kasım)** · Hazırlayan: Somia · İnceleyen: Seda
> Bu dosya `src/game/levels/levelX.json` dosyalarının nasıl yazılacağını tanımlar.
> 7 Kasım'da `level1.json`, 8 Kasım'da `level2.json` bu şemaya göre yazılacak.

---

## 1. Seviye JSON şeması

Her seviye tek bir JSON dosyasıdır. Oyun içi metinler **İngilizce**, bu doküman Türkçe.

```json
{
  "id": 1,
  "title": "Cryptography",
  "mission": "Görev panelinde görünen kısa metin",
  "files": [
    { "name": "dosya-adi.txt", "type": "text", "content": "..." }
  ],
  "emails": [],
  "apps": ["FileExplorer", "TextViewer", "CipherTool", "KeywordSubmit"],
  "keyword": "FIREWALL",
  "hints": ["ipucu 1", "ipucu 2", "ipucu 3"]
}
```

| Alan | Tip | Zorunlu | Açıklama |
|---|---|---|---|
| `id` | number | evet | 1–5. `currentLevel` ile eşleşir. |
| `title` | string | evet | HUD'da ve seviye ekranında görünen ad. |
| `mission` | string | evet | `MissionPanel`'de gösterilen görev metni (1–2 cümle). |
| `files` | array | evet (boş olabilir) | `FileExplorer`'da listelenen dosyalar. Her biri `name`, `type`, `content`. Şimdilik `type` yalnızca `"text"`. |
| `emails` | array | hayır | Sadece mail içeren seviyeler (Level 2) için. Yapısı aşağıda. |
| `apps` | string[] | evet | Masaüstünde ikonu görünecek uygulamalar. Adlar bileşen adlarıyla birebir aynı olmalı. |
| `keyword` | string | evet | Doğru cevap. **BÜYÜK HARF, boşluksuz, sadece A–Z.** Motor karşılaştırırken kullanıcı girdisini kırpar ve `toLocaleUpperCase("en-US")` ile büyütür. |
| `hints` | string[3] | evet | Tam olarak 3 ipucu, kolaydan açığa doğru. Her ipucu 100 puan cezası. |

**E-posta nesnesi (`emails[]`):**

```json
{
  "id": "m1",
  "from": "IT Support <it-support@corp-examp1e.test>",
  "subject": "...",
  "date": "2026-11-02 09:14",
  "body": "...",
  "link": { "text": "https://portal.example.com/login", "href": "https://portal-examp1e.test/steal" },
  "headers": "Return-Path: ...\nReceived: ...",
  "isPhishing": true,
  "clues": ["domain", "urgency", "link"]
}
```

- `link.text` = e-postada görünen adres, `link.href` = üzerine gelince görünen gerçek adres.
- `clues` yalnızca bizim kontrolümüz için (oyuncuya gösterilmez). Değerler: `domain`, `urgency`, `link`, `headers`.

**Kurallar**
- Alan adları yalnızca `example.com`, `example.org` veya `.test`. Gerçek marka, gerçek kişi, gerçek adres yok.
- Puan alanı JSON'a yazılmaz; puan motorda hesaplanır (1000 taban, ipucu −100, yanlış cevap −25, süre bonusu `max(0, 300 − saniye)`).

---

## 2. Level 1 — Cryptography

**Senaryo (paragraf):**
CyberTrace Corp.'un sunucusunda gece 03:12'de yetkisiz bir oturum açıldı. Saldırgan kaçmadan önce `intercepted.txt` adında tuhaf bir dosya bıraktı ve güvenlik ekibinden biri masasına bir yapışkan not iliştirmiş. Oyuncu, dosyanın önce *kodlanmış* (encoding) sonra *şifrelenmiş* (encryption) olduğunu fark etmeli, Cipher Tool ile iki katmanı da çözmeli ve gizli kelimeyi bulmalı. Bu seviye, encoding ile encryption arasındaki farkı ve Sezar şifresini öğretir.

**Mission metni (oyunda):**
`An attacker left an encrypted note on the server. Decode it and find the keyword.`

**Dosyalar:**

| Dosya | İçerik | Amaç |
|---|---|---|
| `intercepted.txt` | `WU1KIFBKREJUV0kgTlggS05XSkJGUVE=` | Base64 → çözülünce `YMJ PJDBTWI NX KNWJBFQQ` (Sezar) çıkar |
| `sticky-note.txt` | `Shift = number of levels in CyberTrace` | Kaydırma değeri → **5** |
| `auth.log` | Aşağıdaki parça | Hikâyeyi destekler, saati ve IP'yi gösterir (çeldirici) |

`auth.log` içeriği:
```
Nov 02 03:11:58 srv01 sshd[2211]: Failed password for admin from 203.0.113.42 port 51122
Nov 02 03:12:04 srv01 sshd[2211]: Accepted password for admin from 203.0.113.42 port 51122
Nov 02 03:14:37 srv01 sshd[2211]: admin created file /tmp/intercepted.txt
```
(203.0.113.x belgeleme için ayrılmış IP aralığıdır, gerçek bir adres değildir.)

**Çözüm yolu (doğrulandı):**
1. `intercepted.txt` → Cipher Tool → Base64 decode → `YMJ PJDBTWI NX KNWJBFQQ`
2. Sezar kaydırıcısı **5 geri** → `THE KEYWORD IS FIREWALL`
3. Keyword: **`FIREWALL`**

> ⚠ Seda ile netleştir: Cipher Tool'daki kaydırıcı "çözme" yönünde mi çalışıyor? Kaydırıcı 5'e gelince metin okunur hale gelmeli (yani harfler 5 geri kaymalı).

**İpuçları:**
1. `Text ending with "=" is often Base64. Try decoding it first.`
2. `The sticky note gives you the shift. How many levels does CyberTrace have?`
3. `Set the Caesar slider to 5 and read the message.`

---

## 3. Level 2 — Phishing

**Senaryo (paragraf):**
Saldırgan sunucudan atıldı ama pes etmedi: şimdi şirket çalışanlarını kandırmaya çalışıyor. Oyuncu, bir çalışanın gelen kutusuna erişiyor. Kutuda 6 e-posta var ve bunların 3'ü oltalama. Oyuncu gönderen alan adlarını, aciliyet dilini ve bağlantıların gerçek adreslerini inceleyerek sahte e-postaları ayırmalı. Sahte e-postaların konu satırlarında, kelimenin ortasında duran tuhaf büyük harfler var; bunlar sırayla birleşince keyword ortaya çıkar. Bu seviye, gönderen adresini ve bağlantıyı kontrol etmeyi ve sosyal mühendislik dilini tanımayı öğretir.

**Mission metni (oyunda):**
`The attacker is targeting employees now. Find the phishing emails and uncover the hidden keyword.`

**Keyword: `PHISH`**
Kural: sahte e-postaların konu satırlarında **kelimenin başında olmayan** büyük harfler, e-posta tarih sırasıyla birleştirilir.

| # | Sahte e-posta konusu | Gizli harfler |
|---|---|---|
| 1 | `Your account will be susPended - act witHin 24 hours` | P, H |
| 2 | `Payroll update: confIrm your bank detailS today` | I, S |
| 3 | `Shared file from your manager - cHeck before 5 pm` | H |

→ **PHISH**. Gerçek (güvenli) 3 e-postanın konularında kelime ortasında büyük harf olmamalı — 8 Kasım'da kontrol et.

**E-posta listesi (taslak; tam metinleri Seda 8 Kasım'da yazacak):**

| # | Gönderen | Tür | İpuçları |
|---|---|---|---|
| 1 | `it-support@corp-examp1e.test` | Oltalama | benzer alan adı (1↔l), 24 saat aciliyeti, link farklı |
| 2 | `payroll@corp.example.com.verify-now.test` | Oltalama | alan adı aslında `verify-now.test`, banka bilgisi istiyor |
| 3 | `manager.share@example.org` | Oltalama | yönetici şirket alan adından yazmıyor, link `.test` sitesine gidiyor |
| 4 | `hr@corp.example.com` | Güvenli | yemekhane menüsü, link yok |
| 5 | `it-support@corp.example.com` | Güvenli | planlı bakım duyurusu, şifre istemiyor |
| 6 | `seda.y@corp.example.com` | Güvenli | toplantı notları |

**İpuçları:**
1. `Check who really sent each email. Look closely at the domain.`
2. `Hover over links. Check the differences.`
3. `In the phishing subjects, look for capital letters in the middle of words.`

---

## 4. Kararlar (3 Kasım)
- [x] Cipher Tool kaydırıcısı çözme yönünde çalışır: 5'e gelince metin okunur.
- [x] Level 2'de işaretleme yok, sadece keyword girilir.
- [x] `apps` adları bileşen adlarıyla aynı.