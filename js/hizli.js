/* =========================================================
   hizli.js: sesle ya da tek cümleyle harcama ekleme.
   "Markete 250 lira verdim" → 250 ₺, Market
   Ses tanıma olmayan tarayıcıda yalnızca yazı kutusu görünür.
   ========================================================= */

const SesTanima = window.SpeechRecognition || window.webkitSpeechRecognition;

// [kelimenin başı, harcama adı, kategori]. "=" ile başlayan kelime birebir aranır.
const HARCAMA_KELIMELERI = [
  ["market", "Market", "market"], ["bakkal", "Bakkal", "market"], ["manav", "Manav", "market"], ["=pazara", "Pazar alışverişi", "market"], ["=pazardan", "Pazar alışverişi", "market"], ["kasap", "Kasap", "market"],
  ["kahve", "Kahve", "yemek"], ["yeme", "Yemek", "yemek"], ["restoran", "Restoran", "yemek"], ["lokanta", "Lokanta", "yemek"], ["dürüm", "Dürüm", "yemek"], ["döner", "Döner", "yemek"], ["pizza", "Pizza", "yemek"], ["burger", "Burger", "yemek"], ["hamburger", "Hamburger", "yemek"], ["simit", "Simit", "yemek"], ["simid", "Simit", "yemek"], ["kafe", "Kafe", "yemek"], ["tatlı", "Tatlı", "yemek"], ["=çay", "Çay", "yemek"], ["=çaya", "Çay", "yemek"], ["tost", "Tost", "yemek"],
  ["taksi", "Taksi", "ulasim"], ["otobüs", "Otobüs", "ulasim"], ["metro", "Metro", "ulasim"], ["dolmuş", "Dolmuş", "ulasim"], ["benzin", "Benzin", "ulasim"], ["yakıt", "Yakıt", "ulasim"], ["yakıd", "Yakıt", "ulasim"], ["otopark", "Otopark", "ulasim"], ["ulaşım", "Ulaşım", "ulasim"],
  ["eczane", "Eczane", "saglik"], ["ilaç", "İlaç", "saglik"], ["ilac", "İlaç", "saglik"], ["doktor", "Doktor", "saglik"], ["hastane", "Hastane", "saglik"], ["dişçi", "Dişçi", "saglik"],
  ["ayakkabı", "Ayakkabı", "giyim"], ["mont", "Mont", "giyim"], ["pantolon", "Pantolon", "giyim"], ["kazak", "Kazak", "giyim"], ["kazağ", "Kazak", "giyim"], ["elbise", "Elbise", "giyim"], ["tişört", "Tişört", "giyim"], ["kıyafet", "Kıyafet", "giyim"],
  ["sinema", "Sinema", "eglence"], ["konser", "Konser", "eglence"], ["tiyatro", "Tiyatro", "eglence"], ["oyun", "Oyun", "eglence"],
  ["kitap", "Kitap", "egitim"], ["kitab", "Kitap", "egitim"], ["kurs", "Kurs", "egitim"], ["kırtasiye", "Kırtasiye", "egitim"],
  ["kuaför", "Kuaför", "kisisel"], ["berber", "Berber", "kisisel"], ["kozmetik", "Kozmetik", "kisisel"], ["kozmetiğ", "Kozmetik", "kisisel"], ["parfüm", "Parfüm", "kisisel"],
  ["elektrik", "Elektrik", "fatura"], ["elektriğ", "Elektrik", "fatura"], ["doğalgaz", "Doğal gaz", "fatura"], ["internet", "İnternet", "fatura"], ["fatura", "Fatura", "fatura"], ["telefon", "Telefon", "fatura"],
  ["kira", "Kira", "ev"], ["aidat", "Aidat", "ev"], ["hediye", "Hediye", "diger"]
];

const SAYILAR = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };

/* ---------- 1. Cümleyi anlama ---------- */
// Yan yana duran sayı kelimelerini toplar: "iki bin beş yüz" → 2500
function sayiGrubu(kelimeler, bas) {
  let butun = 0, parca = 0, i = bas;
  for (; i < kelimeler.length; i++) {
    const k = kelimeler[i];
    if (/^\d/.test(k)) {
      const deger = tutarOku(k) / 100;
      if (Number.isNaN(deger)) break;
      parca += deger;
    } else if (SAYILAR[k]) parca += SAYILAR[k];
    else if (k === "yüz") parca = (parca || 1) * 100;
    else if (k === "bin") { butun += (parca || 1) * 1000; parca = 0; }
    else if (k === "buçuk" && i > bas) parca += kelimeler[i - 1] === "bin" ? 500 : 0.5;
    else break;
  }
  return i > bas ? { deger: butun + parca, son: i } : null;
}

function cumleCoz(cumle) {
  const kelimeler = cumle.toLocaleLowerCase("tr")
    .replace(/doğal gaz/g, "doğalgaz")
    .replace(/['’](\p{L}+)/gu, "")               // 250'ye → 250
    .replace(/(\d)(?=\p{L}|₺)/gu, "$1 ")         // 250tl → 250 tl
    .replace(/[.,!?;](?=\s|$)/g, "")
    .split(/\s+/).filter(Boolean);

  let lira = 0, kurus = 0, taksit = 1, birimsiz = 0;
  for (let i = 0; i < kelimeler.length; i++) {
    const grup = sayiGrubu(kelimeler, i);
    if (!grup) continue;
    const birim = kelimeler[grup.son] || "";
    if (/^(lira|tl|₺)/.test(birim)) lira = grup.deger;
    else if (birim.startsWith("kuruş")) kurus = grup.deger;
    else if (birim.startsWith("taksi") && birim !== "taksi" && birim !== "taksiye") taksit = grup.deger;
    else birimsiz = Math.max(birimsiz, grup.deger);
    i = grup.son - 1;
  }
  const tutar = Math.round((lira || (kurus ? 0 : birimsiz)) * 100 + kurus);

  const eslesen = HARCAMA_KELIMELERI.find(([kok]) => kelimeler.some((k) =>
    kok[0] === "=" ? k === kok.slice(1) : k.startsWith(kok) && !(kok === "taksi" && k.startsWith("taksit"))));
  const kucuk = kelimeler.join(" ");
  const hesap = durum.hesaplar.find((h) => kucuk.includes(h.ad.toLocaleLowerCase("tr")));
  const gunOnce = kelimeler.includes("dün") ? 1 : /evvelsi|önceki gün/.test(kucuk) ? 2 : 0;
  const tarih = new Date();
  tarih.setDate(tarih.getDate() - gunOnce);
  return {
    tutar, taksit, tarih: tarihMetni(tarih),
    aciklama: eslesen ? eslesen[1] : "",
    kategori: eslesen ? eslesen[2] : "",
    hesapId: /nakit/.test(kucuk) ? "" : hesap ? hesap.id : sonKullanilanHesap(),
    gelir: /maaş|kazandım|yattı|gelir/.test(kucuk)
  };
}

function sonKullanilanHesap() {
  const son = durum.islemler.filter((i) => i.tur === "harcama" && !i.planId && i.tarih <= bugun() && (!i.hesapId || hesapBul(i.hesapId)))
    .sort((a, b) => a.tarih.localeCompare(b.tarih)).pop();
  return son ? son.hesapId : durum.hesaplar.length ? durum.hesaplar[0].id : "";
}

/* ---------- 2. Kaydetme ---------- */
// Her şey anlaşıldıysa hemen kaydeder, eksik varsa dolu formu açar
function cumleyiKaydet(cumle) {
  const c = cumleCoz(cumle);
  const hesap = hesapBul(c.hesapId);
  const limitYetmez = hesap && hesap.tur === "kredi" && hesap.borc + c.tutar > hesap.limit;
  const taksitUygun = c.taksit === 1 || ([2, 3, 4, 6, 9, 12].includes(c.taksit) && hesap && hesap.tur === "kredi");
  if (!c.tutar || !c.kategori || c.gelir || limitYetmez || !taksitUygun) {
    harcamaPenceresi({
      tutar: c.tutar ? para(c.tutar).replace(" ₺", "") : "", aciklama: c.aciklama || cumle.slice(0, 40),
      kategori: c.gelir ? "ekgelir" : c.kategori || "diger", hesap: c.gelir && hesap && hesap.tur === "kredi" ? "" : c.hesapId, taksit: String(c.taksit), tarih: c.tarih
    });
    bildir(c.tutar ? "Eksik kalan yerleri tamamla" : "Tutarı anlayamadım, sen yazar mısın?");
    return;
  }
  const oncekiler = new Set(durum.islemler.map((i) => i.id));
  harcamaEkle({ tarih: c.tarih, aciklama: c.aciklama, kategori: c.kategori, tutar: c.tutar, hesapId: c.hesapId }, c.taksit);
  const yeni = durum.islemler.find((i) => !oncekiler.has(i.id));
  yenile();
  bildir(`${c.aciklama}, ${para(c.tutar)}, ${hesapAdi(c.hesapId)}`, ["Geri al", () => { islemSil(yeni.id); yenile(); bildir("Geri alındı"); }]);
}

/* ---------- 3. Pencere ve mikrofon ---------- */
const SES_HATALARI = {
  "not-allowed": "Mikrofon izni verilmedi. Adres çubuğundan izin ver ya da aşağıya yaz.",
  "service-not-allowed": "Bu tarayıcı ses tanımaya izin vermiyor. Aşağıya yazabilirsin.",
  "audio-capture": "Mikrofon bulunamadı. Aşağıya yazabilirsin.",
  "no-speech": "Ses duyamadım. Yeniden dene ya da aşağıya yaz.",
  network: "Ses tanıma için internet gerekiyor. Aşağıya yazabilirsin."
};

function hizliPencere() {
  let tanima = null;
  const durumYazisi = el("p", { sinif: "ses-durum", ozellik: { "aria-live": "polite" } });
  const girdi = el("input", { ozellik: { id: "hizliCumle", name: "cumle", type: "text", autocomplete: "off", maxlength: 120, placeholder: "Markete 250 lira verdim" } });
  const form = el("form", { ozellik: { novalidate: "" } },
    el("div", { sinif: "alan" }, el("label", { metin: SesTanima ? "Ya da yaz" : "Harcamanı bir cümleyle yaz", ozellik: { for: "hizliCumle" } }), girdi,
      el("p", { sinif: "hata", ozellik: { "aria-live": "polite" } })));
  const mikrofon = SesTanima && el("button", { sinif: "mikrofon", ozellik: { type: "button", "aria-label": "Dinlemeyi başlat veya durdur" }, tikla: () => (tanima ? tanima.stop() : dinle()) }, ikon("mikrofon"));
  const pencere = pencereAc("Hızlı ekle", "Tutarı ve nereye harcadığını söyle. Kart adı, “dün” ya da “6 taksit” de diyebilirsin.",
    mikrofon, SesTanima && durumYazisi, form,
    SesTanima && el("small", { sinif: "soluk", metin: "Chrome, sesini yazıya çevirmek için Google'a gönderir. Kuruş ses kaydı tutmaz." }));
  form.append(el("div", { sinif: "pencere-dugmeler" },
    el("button", { sinif: "dugme cizgili", metin: "Vazgeç", ozellik: { type: "button" }, tikla: () => pencere.close() }),
    el("button", { sinif: "dugme", metin: "Kaydet", ozellik: { type: "submit" } })));
  const bitir = (cumle) => { pencere.close(); cumleyiKaydet(cumle); };

  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    if (!girdi.value.trim()) { alanHatasi(girdi, "Bir cümle yaz, örneğin “kahve 90 lira”."); return; }
    bitir(girdi.value.trim());
  });
  pencere.addEventListener("close", () => { if (tanima) { tanima.onresult = null; tanima.abort(); } });

  function dinle() {
    let cumle = "";
    tanima = new SesTanima();
    tanima.lang = "tr-TR";
    tanima.interimResults = true;
    mikrofon.classList.add("dinliyor");
    durumYazisi.textContent = "Dinliyorum…";
    tanima.onresult = (olay) => {
      cumle = [...olay.results].map((r) => r[0].transcript).join(" ").trim();
      durumYazisi.textContent = `“${cumle}”`;
    };
    tanima.onerror = (olay) => { durumYazisi.textContent = SES_HATALARI[olay.error] || "Ses alınamadı. Yeniden dene ya da aşağıya yaz."; };
    tanima.onend = () => {
      tanima = null;
      mikrofon.classList.remove("dinliyor");
      if (cumle && pencere.open) bitir(cumle);
      else if (durumYazisi.textContent === "Dinliyorum…") durumYazisi.textContent = SES_HATALARI["no-speech"];
    };
    try {
      tanima.start();
    } catch {
      tanima = null;
      mikrofon.classList.remove("dinliyor");
      durumYazisi.textContent = "Mikrofon açılamadı. Aşağıya yazabilirsin.";
    }
  }
  if (SesTanima) { durumYazisi.textContent = "Konuşmak için mikrofona bas."; mikrofon.focus(); } else girdi.focus();
}

document.addEventListener("DOMContentLoaded", () => bul("#sesDugme").addEventListener("click", hizliPencere));
