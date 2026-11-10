# CyberTrace — Elle Test Listesi

Her PR'ı merge etmeden önce **inceleyen kişi** kendi bilgisayarında bu listeyi uygular.
Başlamadan önce oyunu sıfırla: `/debug` → **RESET**
(ya da F12 → Console: `localStorage.removeItem("cybertrace-game"); location.reload();`)

## 0. Build
- [ ] `npm run dev` çalışıyor, F12 → Console'da kırmızı hata yok
- [ ] `npm run build` hatasız

## 1. Landing
- [ ] `/` açılıyor, yükleme ekranı bitiyor, özel imleç görünüyor
- [ ] Header → **Mission** en başa, **Levels** Level 1'e kaydırıyor; aktif link değişiyor
- [ ] **Accept the Mission** ve header'daki **Play** → `/play`
- [ ] Tarayıcı geri tuşu → landing, özel imleç geri geliyor

## 2. Oyun ekranı (/play)
- [ ] Normal fare imleci görünüyor
- [ ] HUD: Level 1/5, Score 0, süre her saniye artıyor
- [ ] Solda 5 ikon; Mail "(locked)"
- [ ] İkona çift tık → pencere açılıyor, görev çubuğunda sekme çıkıyor
- [ ] Pencere sürükleniyor, küçültülüyor, kapanıyor; tıklanan pencere öne geliyor
- [ ] Görev çubuğunda sekmeye tıklayınca o pencere öne geliyor

## 3. Seviye motoru
- [ ] **Yanlış keyword** (`abc`) → "Access denied", puanda −25
- [ ] **Boş keyword** → uyarı, ceza yok
- [ ] **İpucu** → metni görünüyor, −100; sıradaki ipucu açılabilir hale geliyor
- [ ] **Doğru keyword**, Türkçe ı ve boşlukla (` fırewall `) → kabul ediliyor
- [ ] Puan = 1000 − 100×ipucu − 25×yanlış + max(0, 300 − saniye)
- [ ] Seviye tamamlanınca puan ekranı görünüyor, "Next level" → Level 2
- [ ] Level 2'de Mail kilidi açılıyor

## 4. Kayıt
- [ ] Oyun ortasında **F5** → seviye, puan, süre, ipuçları korunuyor
- [ ] **RESET** → her şey baştan

## 5. Tarayıcılar
- [ ] Chrome
- [ ] Edge