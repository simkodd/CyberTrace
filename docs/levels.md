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
---

## Level 4 — Vulnerabilities

**Senaryo (paragraf):**
Level 3'te `deploy` hesabını ele geçiren saldırgan (198.51.100.77) aynı kullanıcı adı ve şifreyle şirketin belge portalına da (portal.corp.example.com) giriş yaptı. Portalda ciddi bir hata var: bir belgeyi açan kişinin o belgenin sahibi olup olmadığı kontrol edilmiyor. Adres çubuğundaki `id` sayısını değiştiren herkes başkasının belgesini görebiliyor (IDOR — Insecure Direct Object Reference, OWASP "Broken Access Control"). Saldırgan belgeleri sırayla taradı ve gizli bir proje belgesini indirdi. Oyuncu, portal loglarını ve tarayıcıyı kullanarak hangi belgenin çalındığını bulur. Bu seviye, URL parametrelerini, erişim kontrolünü ve log ile uygulamayı ilişkilendirmeyi öğretir.

**Mission metni (oyunda):**
`With the deploy account, the attacker also logged in to the company document portal. Find out which confidential project they stole.`

**Uygulamalar:** FileExplorer, TextViewer, LogViewer, WebBrowser (yeni), KeywordSubmit

**Dosyalar:**

| Dosya | Amaç |
|---|---|
| `incident-ticket.txt` | Görev: saldırgan IP'si, portal adresi, "çalınan projenin kod adını gir", oyuncu `intern` olarak giriş yapmış |
| `access.log` | Portal logu: normal trafik + saldırganın `docs?id=1001…1012` taraması; 1007'nin yanıtı çok büyük (4930 bayt) ve hemen ardından `download` var; 1011 → 404 |

**Web portalı (`site`):**
- Açılış adresi: `portal.corp.example.com/docs?id=1042` (oyuncunun kendi belgesi, "Intern onboarding")
- 1001–1012 arası belgeler (1011 hariç): sıradan şirket belgeleri
- **1007: CONFIDENTIAL — Codename: NIGHTOWL** (sahibi: cto)
- 1042 ve 1007'nin "View source"unda geliştirici notu: `<!-- TODO (dev): check that the logged-in user owns this document before showing it -->`

**Çözüm yolu:**
1. Bileti oku → saldırgan IP'si 198.51.100.77, aranan şey çalınan projenin kod adı.
2. Logs → `access.log` → IP'yi ara → belgeleri sırayla taradığını gör.
3. Büyük yanıtı (4930) ve `download?id=1007` satırını fark et.
4. WebBrowser → adres çubuğunda `id=1042`'yi `id=1007` yap → gizli belge açılır.
5. Keyword: **`NIGHTOWL`**
6. (Bonus) View source → zafiyetin kendisi: sahiplik kontrolü yapılmıyor.

**İpuçları:**
1. `Open access.log in Logs and search for the attacker's IP address from the ticket.`
2. `One document was much bigger than the others, and the attacker downloaded it. Note its id.`
3. `Open the Web Browser and change id=1042 in the address bar to that id.`

**WebBrowser için (Somia):**
- `level.site.home` ile açılır; `level.site.pages[adres]` sayfayı verir (`title`, `body[]`, isteğe bağlı `source`).
- Adres karşılaştırırken başındaki `https://` / `http://` ve sondaki `/` yok sayılsın.
- Listede olmayan adres → 404 sayfası.
- `source` yoksa başlık ve paragraflardan basit bir HTML üretilsin.
- `body` düz metin; gerçek HTML çalıştırılmaz.
- Tipler `levelRunner.ts`'te: `SitePage`, `LevelSite`, `LevelData.site`.
- `GameContext.tsx`'te `LAST_LEVEL` → 4.

**Level 5 bağlantısı:** Final seviyesinde oyuncu ağ trafiğinde aynı IP'nin `nightowl-customers.xlsx` dosyasını dışarı nereye gönderdiğini bulur.
## 4. Kararlar (3 Kasım)
- [x] Cipher Tool kaydırıcısı çözme yönünde çalışır: 5'e gelince metin okunur.
- [x] Level 2'de işaretleme yok, sadece keyword girilir.
- [x] `apps` adları bileşen adlarıyla aynı.



## 5. Level 3 — Log Analysis

**Senaryo (paragraf):**
Oltalama saldırısı fark edildi ama saldırgan başka bir yol buldu. Gece 02:40 ile 02:50 arasında srv01 sunucusunda olağandışı SSH hareketleri var. İzleme ekibi bir olay kaydı (ticket) açtı ve sunucunun `auth.log` dosyasını oyuncuya verdi. Logda hem normal çalışan girişleri hem de saldırganın denemeleri karışık hâlde duruyor. Oyuncu, aynı IP adresinden art arda gelen başarısız girişleri (brute-force), bunların ardından gelen tek başarılı girişi ve saldırganın sonra yaptıklarını bulmalı. Bu seviye, log satırlarını okumayı, gürültüyü ayıklamayı ve brute-force kalıbını tanımayı öğretir.

**Mission metni (oyunda):**
`The attacker found another way in. Read the server logs and find which account was taken over.`

**Keyword: `DEPLOY`**

**Dosyalar:**

| Dosya | Amaç |
|---|---|
| `incident-ticket.txt` | Görevi anlatır; seda ve somia'nın ofis ağından (10.0.0.x) giriş yaptığını söyler (yanıltıcıları elemek için). |
| `auth.log` | 33 satır SSH ve sistem logu. |

**auth.log içindeki kişiler:**

| IP | Ne yapıyor | Rolü |
|---|---|---|
| 10.0.0.15 | seda, anahtarla giriş yapıyor | Normal (ofis) |
| 10.0.0.22 | somia 1 kez yanlış, sonra doğru şifre | Normal (yazım hatası), çeldirici |
| 192.0.2.50 | root için 3 deneme, sonra vazgeçiyor | Tarayıcı, başarısız; çeldirici |
| **198.51.100.77** | **16 başarısız deneme** (admin, test, oracle, guest, root, ubuntu, deploy) → **Accepted password for deploy** → sudo ile `/etc/shadow` okuyor, `support2` adında yeni kullanıcı açıyor | **Saldırgan** |

**Çözüm yolu (kodla doğrulandı):**
1. `incident-ticket.txt` okunur: "hangi hesap ele geçirildi?"
2. `auth.log` açılır; aynı IP'den çok sayıda `Failed password` satırı fark edilir → 198.51.100.77 (16 kez).
3. Bu IP'ye filtrelenir; başarısızlıkların ardından `Accepted password for deploy` görülür.
4. Keyword: **`DEPLOY`**

**İpuçları:**
1. `Look for an IP address that fails to log in again and again.`
2. `Filter the log by that IP address. What happens after all the failures?`
3. `The keyword is the username in the "Accepted password" line from the attacker's IP.`

**Jüriye anlatılacak fikir:** Tek bir başarısız giriş normaldir (somia). Başarısız denemeler ve sonra vazgeçmek bir taramadır (192.0.2.50). Aynı IP'den çok sayıda başarısız deneme ve **ardından bir başarı**, bir brute-force saldırısının işe yaradığını gösterir. Bundan sonraki `sudo` satırları da saldırganın yetki aldığını ve kalıcılık için yeni bir hesap açtığını gösterir.

**IP adresleri:** 198.51.100.x, 192.0.2.x ve 203.0.113.x belgeleme için ayrılmış aralıklardır; 10.0.0.x özel (iç) ağdır. Hiçbiri gerçek bir kişiye ait değildir.

## 7. Level 5 — Network Security (final)

### Sözleşme (Somia + Seda, 3. buluşma)

`level5.json` iki yeni alan getiriyor. Tipler `levelRunner.ts`'e eklenecek:

```ts
export type Packet = {
  id: number;          // 1'den başlayan sıra no
  time: string;        // "03:00:00"
  src: string;         // kaynak IP
  dst: string;         // hedef IP
  port: number;        // hedef ya da hizmet portu (53, 443, 4444…)
  protocol: string;    // "DNS" | "HTTPS" | "SMTP" | "IMAPS" | "NTP" | "TCP"
  size: number;        // bayt
  info: string;        // tek satırlık özet (tabloda görünür)
  payload?: string;    // ayrıntı panelinde görünür; düz metin, kopyalanabilir olmalı
};

export type NetworkDevice = {
  id: string;
  label: string;
  ip: string;          // "internet" için boş
  kind: "gateway" | "server" | "workstation" | "internet";
};

export type LevelNetwork = {
  devices: NetworkDevice[];
  links: [string, string][];   // cihaz id çiftleri
  compromised: string;         // seviye bitince kırmızı yanacak cihazın id'si
};

// LevelData'ya:
packets?: Packet[];
network?: LevelNetwork;
finalMessage?: string;        // MissionComplete ekranında gösterilir
```

**PacketViewer (Seda) için beklenenler**
- Must: tablo (No, Time, Source, Destination, Port, Protocol, Size, Info); satıra tıklayınca ayrıntı paneli, `payload` varsa seçilip kopyalanabilir metin olarak.
- Should: Time, Size, Port sütunlarına göre sıralama; arama/filtre kutusu (IP ya da port).
- Not: `payload` metin olarak gösterilir, asla HTML olarak işlenmez.

**NetworkMap (Seda, Could/Should)**: `network.devices` ve `network.links` ile basit SVG; seviye bitince `compromised` cihaz kırmızı.

### Senaryo

Saldırgan (198.51.100.77) portaldan çaldığı müşteri listesini şirketin eski bir geliştirme bilgisayarı **dev-ws23 (10.0.0.23)** üzerinden dışarı çıkarıyor. Gece 03:00'te bu makine, alışılmadık **4444** portundan saldırganın IP'sine art arda büyük paketler gönderiyor. İlk veri paketinin içeriği Base64: Level 1'deki Cipher Tool ile çözülünce saldırganın takma adı ortaya çıkıyor. Oyun böylece ilk seviyeye dönerek kapanıyor.

**Mission metni (oyunda):**
`The stolen customer list is leaving the company. Inspect the night's network traffic, find the machine sending it out and decode what it sent.`

**Keyword: `SHADOWFOX`**

**Uygulamalar:** FileExplorer, TextViewer, **PacketViewer (yeni)**, **NetworkMap (yeni)**, CipherTool, KeywordSubmit

**Dosya:** `incident-ticket.txt`: görev, normal portların listesi (53, 443, 587, 993, 123), keyword'ün "AGENT" adı olduğu.

### Paket kaydı (35 paket, 02:50–03:05)

| Tür | Paketler | Rolü |
|---|---|---|
| DNS (53) | Seda, Somia, srv01, gateway sorguları | Normal |
| HTTPS (443) | Seda → portal, srv01 → güncelleme sunucusu, Somia → web | Normal (bazıları 1460 bayt, ama **içeri** gelen) |
| IMAPS (993), SMTP (587) | Somia posta okuyor; Seda ekli bir e-posta gönderiyor | Normal. **Çeldirici:** Seda'nın SMTP paketinde de Base64 var, çözülünce "Cafeteria menu…" çıkıyor. Base64 tek başına saldırı değil. |
| NTP (123) | Gateway saat eşitliyor | Normal |
| DNS (02:58) | dev-ws23 `cdn.example.net` soruyor → cevap **198.51.100.77** | İlk iz: masum görünen bir ad saldırganın IP'sine çıkıyor |
| **TCP 4444 (02:59–03:00)** | dev-ws23 → 198.51.100.77: el sıkışma, **182 baytlık ilk veri paketi (imza)**, ardından **5 × 1460 bayt** "part 2/6…6/6" | **Sızıntı** |

İlk veri paketinin `payload` alanı:
`QUdFTlQ9U0hBRE9XRk9YO0ZJTEU9bmlnaHRvd2wtY3VzdG9tZXJzLnhsc3g7UEFSVD0xLzY=`
→ Base64 çözülünce: `AGENT=SHADOWFOX;FILE=nightowl-customers.xlsx;PART=1/6`

### Çözüm yolu (kodla doğrulandı)
1. Bileti oku → normal portlar listesi, aranan şey AGENT adı.
2. PacketViewer → bilinen portlar dışında tek port var: **4444**, yalnızca 10.0.0.23 ↔ 198.51.100.77 arasında.
3. Hedef IP tanıdık: Level 3 ve 4'teki saldırgan. 10.0.0.23 dışarı 5 tane 1460 baytlık paket gönderiyor.
4. İlk veri paketini (No. 22) aç → `payload`'ı kopyala → Cipher Tool → Base64 decode.
5. Keyword: **`SHADOWFOX`**

### İpuçları
1. `Normal traffic uses well-known ports (53, 443, 587, 993, 123). Look for a port that does not fit.`
2. `Which internal machine sends many big packets to that port, and have you seen the destination IP before?`
3. `Copy the payload of the first Data packet to 198.51.100.77:4444 into Cipher Tool and decode the Base64. The keyword is the AGENT name.`

### Final mesajı (`finalMessage`)
> Case closed. You traced the whole attack: a phishing campaign, a brute-forced SSH account (deploy), a broken access check on the document portal (#1007) and, finally, the stolen customer list leaving through dev-ws23 to 198.51.100.77 on port 4444. dev-ws23 has been isolated, the attacker's IP is blocked and the deploy password has been reset. Trust nothing, trace everything.

### Jüriye anlatılacak fikir
Ağda olağan trafik **bilinen portlar** üzerinden akar: 53 DNS, 443 web, 587/993 e-posta. Olağandışı olanı yakalamak için "ne normal?" sorusunun cevabını bilmek gerekir. Burada üç işaret üst üste biniyor: **gece saati**, **alışılmadık port (4444)** ve **içeriden dışarıya büyük veri**. Hedef IP'nin önceki olaylarla aynı olması, saldırının baştan sona tek bir zincir olduğunu gösterir. Son adımda Level 1'deki Base64 bilgisi yeniden kullanılır: kodlama gizlemez, sadece taşır.