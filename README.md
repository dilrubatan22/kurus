# Kuruş: Kişisel Bütçe Takibi

- **Canlı site:** https://dilrubatan22.github.io/kurus/
- **GitHub deposu:** https://github.com/dilrubatan22/kurus

CEN303 Web Mobil Programlama final projesi. Framework ve kütüphane kullanılmadan HTML, CSS ve JavaScript ile yazıldı.

## Amaç

Aylık gelirini yazıp ödemelerini listelersin; her satırda gelirinden ne kaldığını görürsün. Kartlarını, borçlarını, aboneliklerini ve en küçük harcamanı bile kaydeder, ayları kıyaslar ve birikim hedeflerini takip eder.

Uygulama bankalara bağlanmaz. Kart numarası, şifre ya da CVV istemez; borç ödeme bir takip kaydıdır.

## Sayfalar

| Sayfa | Ne yapar? |
|---|---|
| `index.html` | İlk kurulum; bugün harcanabilecek tutar, "Bunu alsam ne olur?", sıradaki ödemeler, son hareketler |
| `plan.html` | Gelirden tek tek düşen ödeme listesi, ödeme takvimi, abonelikler, gelecek 12 ayın planı |
| `kartlar.html` | Banka hesapları ve kredi kartları, limit, borç, borç ödeme |
| `harcamalar.html` | Bütün kayıtlar; arama, kategori ve kart filtresi, silme |
| `analiz.html` | Önceki ayla kıyas, son 6 ay, kategori değişimleri, otomatik tespitler |
| `hedefler.html` | Birikim hedefleri ve ayda ayrılması gereken tutar, rozetler |
| `iletisim.html` | Aranabilen sık sorulan sorular, proje bilgisi, e-posta alanlı mesaj formu |

## Öne çıkan özellikler

- **Bugün ne kadar harcayabilirim?** Ay sonunda kalacak paradan hedeflerin payı ayrılır, gerisi ayın kalan günlerine bölünür, bugün harcanan düşülür (`js/depo.js`, `bugunOzeti`).
- **Bunu alsam ne olur?** Fiyat ve taksit yazılınca ay sonunu, günlük hakkı ve hedeflerin kaç gün gecikeceğini hesaplar; hiçbir şey kaydetmez (`js/alsam.js`).
- **Sesle hızlı ekleme:** "Markete 250 lira verdim" cümlesinden tutarı, kategoriyi, kartı, tarihi ve taksiti bulur (`js/hizli.js`). Tarayıcının Web Speech API'si kullanılır; Chrome sesi yazıya çevirmek için Google'a gönderir ve internet ister. Desteklemeyen tarayıcıda aynı cümle yazılarak eklenir.
- **Ödeme takvimi:** Ödemeler ve kart son ödeme günleri ay takviminde görünür (`js/takvim.js`).
- **Her sayfanın kendi rengi:** Renkler `body` üzerindeki `data-sayfa` değerine göre CSS değişkenleriyle değişir (`css/style.css`). Kumbara, halka, kart ve harita çizimleri `js/gorsel.js` içindedir.
- **Rozetler:** 10 başarı rozeti kayıtlı verilerden hesaplanır (`js/rozet.js`).

## Ay sonu kutlaması

Ayın son günü ya da yeni ayın ilk açılışında o ayın birikimini gösteren tam ekran kutlama bir kez çıkar (`js/kutlama.js`). Ay bitmeden görmek için ana sayfadaki "Ay özetimi göster" düğmesi kullanılır.

## Hesaplama kuralları

- **Kalan** = gelir − aylık ödemeler − günlük harcamalar − birikim − eski kart borcu ödemesi.
- Kartla yapılan harcama, yapıldığı gün düşülür. Kart borcu ödenince aynı para ikinci kez düşülmez. Yalnızca kart eklenirken girilen eski borç ödendikçe düşülür.
- Taksitli alışverişte kart borcu hemen artar, bütçeden her ay o ayın taksiti düşer.
- Bir ödemenin tutarı değişince geçmiş aylar olduğu gibi kalır.
- Süren ay, önceki ayın aynı gününe kadarki kısmıyla kıyaslanır.
- Asgari ödeme, BDDK'nın 19.11.2026 tarihli kararındaki oranlarla **yaklaşık** hesaplanır: limiti 100 bin TL'ye kadar %20, 200 bin TL'ye kadar %30, üzerinde %40. ([Kaynak](https://www.haberler.com/guncel/bddk-karariyla-kredi-kartlarinin-asgari-odeme-20446488-haberi/)) Faiz hesaplanmaz.
- Tutarlar kuruş cinsinden tam sayı olarak saklanır, böylece ondalık hatası oluşmaz.

## Gereksinimler nerede?

| Gereksinim | Dosya ve satır |
|---|---|
| En az 3 sayfa ve ortak menü | 7 HTML sayfası; menü: `index.html`, 30. satır |
| Anlamsal etiketler | header, nav, main, section, footer: `plan.html`, 50. satır; article: `iletisim.html`, 65. satır ve `js/kartlar.js`, 19. satır |
| Meta viewport | `index.html`, 5. satır (bütün sayfalarda) |
| Doğrulama nitelikli form | required, type="email", minlength, maxlength: `iletisim.html`, 82. satır ve `iletisim.html`, 92. satır; min, max: `plan.html`, 103. satır |
| Görsellerde alt metni | `index.html`, 73. satır |
| Tek harici stil dosyası | `css/style.css` |
| Flexbox | `css/style.css`, 170. satır |
| CSS Grid | `css/style.css`, 493. satır |
| Kırılma noktaları | 640px: `css/style.css`, 710. satır; 960px: `css/style.css`, 740. satır |
| Mobilde açılıp kapanan menü | `css/style.css`, 189. satır; `js/arayuz.js`, 352. satır |
| CSS değişkenleri | `css/style.css`, 8. satır |
| Geçiş ve animasyon | transition: `css/style.css`, 143. satır; @keyframes: `css/style.css`, 375. satır |
| :hover ve :focus | `css/style.css`, 145. satır; `css/style.css`, 386. satır |
| addEventListener ile en az 3 olay | click: `js/arayuz.js`, 356. satır; submit: `js/plan.js`, 202. satır; input: `js/harcamalar.js`, 44. satır; change: `js/harcamalar.js`, 45. satır |
| createElement ile dinamik öğe | `js/arayuz.js`, 9. satır; liste: `js/harcamalar.js`, 15. satır |
| Arama ve filtreleme | `js/harcamalar.js`, 3. satır; `js/iletisim.js`, 21. satır |
| classList | `js/arayuz.js`, 353. satır |
| fetch ve async/await | `js/depo.js`, 367. satır (`data/data.json`); `js/iletisim.js`, 10. satır (`data/sorular.json`) |
| Yükleniyor ve hata durumu | yükleniyor: `js/iletisim.js`, 32. satır ve `js/anasayfa.js`, 100. satır; hata: `js/iletisim.js`, 38. satır ve `js/anasayfa.js`, 107. satır |
| localStorage | `js/depo.js`, 54. satır (bütçe); `js/arayuz.js`, 346. satır (tema); `js/iletisim.js`, 101. satır (form taslağı) |
| preventDefault ve JS doğrulama | `js/iletisim.js`, 115. satır ve `js/plan.js`, 203. satır; kurallar: `js/iletisim.js`, 76. satır, `js/arayuz.js`, 134. satır |
| Hata mesajı alanın yanında | `js/arayuz.js`, 109. satır |
| Başarılı gönderimde geri bildirim | `js/iletisim.js`, 124. satır; bütün sayfalarda kısa bildirim: `js/arayuz.js`, 94. satır |
| textContent ile güvenli yazım | `js/arayuz.js`, 11. satır; `innerHTML` hiç kullanılmadı |

## Kullanılan API ve veri

Dış veri API'si ve API anahtarı kullanılmadı; veri, proje içindeki JSON dosyalarından `fetch` ile okunur. İletişim sayfasındaki sorular `data/sorular.json` dosyasındadır. Sitenin sunucusu olmadığı için mesaj formu bir yere e-posta göndermez, mesajı tarayıcıda saklar. "Örnek verilerle dene" düğmesi `data/data.json` dosyasını `fetch` ile okur; bu veriler kurgusaldır. Kullanıcının verileri yalnızca kendi tarayıcısında (localStorage) durur.

## Klasör yapısı

- `*.html`: sayfalar
- `css/style.css`: tek stil dosyası
- `js/`: `depo.js` (veri ve hesaplar), `arayuz.js` (ortak arayüz) ve her sayfanın kendi dosyası
- `data/`: `data.json` (örnek bütçe), `sorular.json` (sık sorulan sorular)
- `img/`: logo, desenler ve ekran görüntüleri

## Yerelde çalıştırma

VS Code **Live Server** ile `index.html` dosyasını aç. Dosyaya çift tıklayınca site açılır ve kendi bütçeni kurabilirsin; yalnızca örnek veriler ve sık sorulan sorular yüklenmez, çünkü tarayıcı `fetch` ile yerel dosya okumaya izin vermez.

## Ekran görüntüleri

![Bu ay, masaüstü](img/screenshots/index-masaustu.png)
![Bu ay, telefon](img/screenshots/index-telefon.png)
![Plan, masaüstü](img/screenshots/plan-masaustu.png)
![Plan, telefon](img/screenshots/plan-telefon.png)
![Kartlar, masaüstü](img/screenshots/kartlar-masaustu.png)
![Kartlar, telefon](img/screenshots/kartlar-telefon.png)
![Harcamalar, masaüstü](img/screenshots/harcamalar-masaustu.png)
![Harcamalar, telefon](img/screenshots/harcamalar-telefon.png)
![Analiz, masaüstü](img/screenshots/analiz-masaustu.png)
![Analiz, telefon](img/screenshots/analiz-telefon.png)
![Hedefler, masaüstü](img/screenshots/hedefler-masaustu.png)
![Hedefler, telefon](img/screenshots/hedefler-telefon.png)
![İletişim, masaüstü](img/screenshots/iletisim-masaustu.png)
![İletişim, telefon](img/screenshots/iletisim-telefon.png)
![Ay sonu kutlaması, masaüstü](img/screenshots/kutlama-masaustu.png)
![Ay sonu kutlaması, telefon](img/screenshots/kutlama-telefon.png)
![Ödeme takvimi, masaüstü](img/screenshots/takvim-masaustu.png)
![Ödeme takvimi, telefon](img/screenshots/takvim-telefon.png)
![Bu ay, koyu tema](img/screenshots/index-koyu.png)
![Bunu alsam ne olur?](img/screenshots/alsam-masaustu.png)

## Yapay zekâ kullanımı beyanı

Bu projede Claude (Anthropic) yapay zekâ asistanından yararlanıldı. Proje fikri ve istenen özellikler (kayıtlı kartlar, gelirden tek tek düşen ödeme listesi, borç ödeme, aylık kıyas, birikim hedefleri, ay sonu kutlaması) bana ait. Günlük harcama hakkı, "Bunu alsam ne olur?", sesle ekleme, ödeme takvimi ve rozet fikirlerini asistan önerdi, ben seçtim. Sayfa yapısı, CSS, JavaScript kodu, görseller ve örnek veriler bu fikre göre asistan tarafından hazırlandı.
