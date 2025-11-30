# Discord DM Duyuru Botu

Bu proje, belirli bir role sahip kullanıcılara DM üzerinden duyuru göndermek için yazılmış bir **Discord.js v14** botudur.

> **Uyarı:** Toplu DM işlemleri, yanlış kullanılırsa Discord'un spam kurallarını ihlal edebilir. Bu botu sadece kendi sunucunda, gönüllü olarak rol alan kullanıcılara duyuru göndermek için kullan.

---

## Özellikler

- `!dm-duyuru <mesaj> <@dmRol>`
  - Belirtilen rolü taşıyan tüm üyelere DM ile duyuru yollar.
  - İşlem sonunda kaç kişiye gitti / kaç kişide hata oldu bilgisini kanala ve log kanalına yazar.
- `!dm-durdur`
  - DM duyuru sistemini kapatır. Kapalıyken yeni `!dm-duyuru` komutları çalışmaz.
- `!dm-devam`
  - `!dm-durdur` sonrası sistemi tekrar açar.
- `!dm-iptal`
  - O anda devam eden DM gönderimini durdurmaya çalışır.
- `!sunucu-id`
  - Komutu yazdığın sunucunun ID bilgisini gösterir.
- `!test-dm`
  - Botun sana DM atıp atamadığını test eder ve sonucu log kanalına yazar.

Tüm yönetim komutlarını sadece:
- `.env` içindeki `BOT_OWNER_ID` kullanıcısı (bot owner), **veya**
- `ManageGuild` yetkisine sahip kullanıcılar
kullanabilir.

---

## Kurulum

### 1. Depoyu klonla

```bash
git clone <repo-url>
cd <klonlanan-klasor>
```

### 2. Gerekli paketler

Node.js yüklü olmalı (önerilen: 18+).

```bash
npm install
```

Bu proje `discord.js` ve `dotenv` paketlerini kullanır.

### 3. .env dosyası

Proje kök dizininde `.env` dosyası oluştur ve şu değişkenleri doldur:

```env
TOKEN=DISCORD_BOT_TOKENIN
BOT_OWNER_ID=DISCORD_KULLANICI_IDN
GUILD_ID=SUNUCU_IDN
LOG_CHANNEL_ID=LOG_KANAL_IDSI
```

- **TOKEN**: Bot tokenin (Discord Developer Portal > Bot).
- **BOT_OWNER_ID**: Senin kullanıcı ID'n (Geliştirici modu açıkken profile sağ tık > `ID'yi Kopyala`).
- **GUILD_ID**: Botun çalışacağı sunucu ID'si.
- **LOG_CHANNEL_ID**: DM sonuçlarının ve test loglarının atılacağı metin kanalının ID'si.

### 4. Discord Developer Portal ayarları

Uygulamanın **Bot** sekmesinde:

- `MESSAGE CONTENT INTENT`
- `SERVER MEMBERS INTENT`

seçeneklerini **açtığından** (tick işaretli) emin ol.

### 5. Botu başlatma

Windows için proje ile birlikte gelen `start.bat` dosyasını çift tıklayarak botu çalıştırabilirsin. Alternatif olarak:

```bash
node index
```

komutuyla da başlatabilirsin.

Bot başarılı şekilde giriş yaptığında konsolda şöyle bir log göreceksin:

```text
Bot giriş yaptı: BOT_ADIN#0000
```

---

## Kullanım

### DM duyurusu

```text
!dm-duyuru Bu akşam 21:00'de etkinlik var! @EtkinlikDM
```

- `@EtkinlikDM`: DM gönderilecek kullanıcıların taşıdığı rol.
- Bot:
  - Komutun yazıldığı kanala bilgilendirme mesajı atar.
  - Rolü taşıyan herkese sırayla DM göndermeye çalışır.
  - Sonuçları hem komut kanalına hem de `LOG_CHANNEL_ID` kanalına raporlar.

### DM sistemini kontrol etme

- `!dm-durdur` → DM duyuru sistemini kapatır.
- `!dm-devam` → Sistemi tekrar açar.
- `!dm-iptal` → Devam eden bir duyuruyu yarıda keser.

### Test ve yardımcı komutlar

- `!test-dm` → Komutu yazan kullanıcıya test DM yollar ve sonucu loglar.
- `!sunucu-id` → Mevcut sunucunun ID'sini gösterir.
- `!help` → Tüm komutların kısa açıklamasını listeler.

---

## Güvenlik ve Discord Kuralları

- Bu bot, yalnızca **rol almış ve DM almayı kabul etmiş** kullanıcılara duyuru göndermek için tasarlanmıştır.
- Sunucundaki herkese izinsiz toplu DM atmak, Discord'un **spam ve kötüye kullanım** kurallarına aykırı olabilir.
- Botu kullanırken mutlaka Discord'un Hizmet Şartları ve Topluluk Kuralları'na uygun davrandığından emin ol.

---

## Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Detaylar için `LICENSE` dosyasına bak.

