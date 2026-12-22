/* =========================================================
   hareket.js: ikonlar ve animasyonlar.
   Cihazında "hareketi azalt" ayarı açık olanlara animasyon gösterilmez.
   ========================================================= */

const hareketAz = matchMedia("(prefers-reduced-motion: reduce)");
const hareketVar = () => !hareketAz.matches && !document.hidden;

/* ---------- 1. Ada göre ikon ---------- */
Object.assign(IKONLAR, {
  mikrofon: "M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6",
  tik: "M5 12.5l4.5 4.5L19 7.5",
  kupa: "M7 4h10v6a5 5 0 01-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v4M8 20h8",
  takvim: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  cuzdan: "M4 7h15v12H4zM4 7l11-3v3M15 12h4v3h-4z",
  liste: "M4 6l1.5 1.5L8 5M4 13l1.5 1.5L8 12M11 6h9M11 13h9M11 20h9M5 20h1",
  grafik: "M4 20h16M7 16v-5M12 16V6M17 16v-8",
  arti: "M12 5v14M5 12h14",
  gunes: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19",
  ay: "M20 14A8 8 0 0110 4a8 8 0 1010 10z",
  yukari: "M4 17l6-6 4 4 6-8M15 7h5v5",
  asagi: "M4 7l6 6 4-4 6 8M15 17h5v-5",
  para: "M12 3a9 9 0 100 18 9 9 0 000-18zM10 7v10c4 0 6-2 6-5M8 12l5-3",
  kalem: "M4 20l1-4L16 5l3 3L8 19z",
  anahtar: "M8 11a4 4 0 100 8 4 4 0 000-8zM11 12l8-8M16 7l3 3",
  bina: "M6 21V3h12v18M3 21h18M10 7h.01M14 7h.01M10 11h.01M14 11h.01M10 21v-5h4v5",
  kalkan: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4",
  pirilti: "M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v3M17.5 4.5h3",
  koltuk: "M6 11V6h12v5M3 11h3v4h12v-4h3v7H3zM6 18v2M18 18v2",
  simsek: "M13 3L5 14h6l-1 7 8-11h-6z",
  damla: "M12 3s7 7 7 11a7 7 0 01-14 0c0-4 7-11 7-11z",
  alev: "M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 2 2 2 3 2 1-2 1-4 0-7z",
  wifi: "M3 9a13 13 0 0118 0M6 13a8 8 0 0112 0M9 16.5a4 4 0 016 0M12 20h.01",
  telefon: "M7 3h10v18H7zM11 18h2",
  tv: "M3 6h18v11H3zM8 21h8",
  film: "M4 5h16v14H4zM10 9l5 3-5 3z",
  muzik: "M9 18V6l10-2v12M6.5 15.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM16.5 13.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
  halter: "M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10",
  bulut: "M7 18a4 4 0 010-8 5 5 0 0110-1 4.5 4.5 0 010 9z",
  oyun: "M7 8h10a4 4 0 014 5l-1 4c-1 2-3 1-4-1H8c-1 2-3 3-4 1l-1-4a4 4 0 014-5zM8 11v3M6.5 12.5h3M16 12h.01",
  canta: "M5 8h14l1 13H4zM9 8a3 3 0 016 0",
  gazete: "M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2M7 9h7M7 13h7",
  yakit: "M5 21V4h9v17M3 21h13M7 8h5M14 12h3v5a1.5 1.5 0 003 0V9l-3-3",
  otopark: "M4 4h16v16H4zM10 16V8h3a2.5 2.5 0 010 5h-3",
  araba: "M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2",
  kitap: "M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14",
  konusma: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
  hap: "M6 12l6-6a4 4 0 016 6l-6 6a4 4 0 01-6-6zM9 9l6 6",
  gozluk: "M6.5 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM17.5 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 13c1-1 3-1 4 0",
  pati: "M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5zM6 10v.5M9.5 6v.5M14.5 6v.5M18 10v.5",
  hediye: "M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7C10 2 6 4 8 7M12 7c2-5 6-3 4 0",
  ucak: "M3 13l18-9-5 17-4-7zM12 14l9-10",
  bilgisayar: "M5 5h14v11H5zM2 20h20",
  semsiye: "M12 3v2M3 13a9 9 0 0118 0zM12 13v6a2 2 0 01-4 0"
});

// Yazılan adda geçen ilk kelimeye göre ikon seçilir, bulunmazsa kategori ikonu kullanılır
const IKON_KELIMELERI = [
  ["öğrenim", "egitim"], ["konut", "ev"], ["araç sig", "kalkan"], ["sigorta", "kalkan"], ["kira", "anahtar"], ["aidat", "bina"], ["temizli", "pirilti"], ["mobilya", "koltuk"],
  ["elektrik", "simsek"], ["su", "damla", true], ["doğal gaz", "alev"], ["doğalgaz", "alev"], ["internet", "wifi"], ["telefon", "telefon"], ["televizyon", "tv"],
  ["dizi", "film"], ["müzik", "muzik"], ["spor", "halter"], ["bulut", "bulut"], ["oyun", "oyun"], ["yapay", "pirilti"], ["alışveriş", "canta"], ["dergi", "gazete"],
  ["yakıt", "yakit"], ["benzin", "yakit"], ["otopark", "otopark"], ["araç", "araba"], ["araba", "araba"], ["taşıt", "araba"], ["taksi", "araba", true],
  ["dil", "konusma", true], ["kitap", "kitap"], ["kurs", "kalem"], ["okul", "egitim"], ["yurt", "bina", true], ["ilaç", "hap"], ["vitamin", "hap"], ["eczane", "hap"], ["terapi", "konusma"], ["gözlük", "gozluk"],
  ["evcil", "pati"], ["kedi", "pati"], ["köpek", "pati"], ["bağış", "saglik"], ["harçlık", "cuzdan"], ["hediye", "hediye"], ["mont", "giyim"],
  ["tatil", "ucak"], ["gezi", "ucak"], ["seyahat", "ucak"], ["bilgisayar", "bilgisayar"], ["laptop", "bilgisayar"], ["acil", "semsiye"], ["ev", "ev", true], ["düğün", "saglik"]
];

function adIkonu(ad, yedek) {
  const kucuk = ad.toLocaleLowerCase("tr");
  const kelimeler = kucuk.split(/\s+/);
  const eslesen = IKON_KELIMELERI.find(([aranan, , tamKelime]) => (tamKelime ? kelimeler.includes(aranan) : kucuk.includes(aranan)));
  return eslesen ? eslesen[1] : yedek;
}

/* ---------- 2. Akan rakamlar ---------- */
// Büyük tutarlar eski değerden yeni değere akar. İlk açılışta "baslangic"tan başlar.
function sayiAkit(oge, kurus, baslangic = 0) {
  const once = oge.akanDeger ?? baslangic;
  oge.akanDeger = kurus;
  cancelAnimationFrame(oge.akis);
  if (!hareketVar() || once === kurus) {
    oge.textContent = para(kurus);
    return;
  }
  const basla = performance.now();
  const kare = (an) => {
    const t = Math.min(1, Math.max(0, an - basla) / 900);
    const yol = 1 - (1 - t) ** 4;
    oge.textContent = t < 1 ? paraYuvarlak(once + (kurus - once) * yol) : para(kurus);
    if (t < 1) oge.akis = requestAnimationFrame(kare);
  };
  kare(basla);
}

/* ---------- 3. Büyüyen çubuklar ---------- */
// Her çubuğun son boyutu hatırlanır; sayfa yenilenince oradan devam eder
const sonBoyutlar = new Map();

function buyut(oge, yon, yuzde, anahtar) {
  const hedef = yuzde + "%";
  oge.style[yon] = hareketVar() ? sonBoyutlar.get(anahtar) || "0%" : hedef;
  sonBoyutlar.set(anahtar, hedef);
  requestAnimationFrame(() => requestAnimationFrame(() => { oge.style[yon] = hedef; }));
}

/* ---------- 4. Para yağmuru (birikim ve hedefe ulaşma) ---------- */
function paraYagmuru(adet, kap = document.body) {
  if (!hareketVar()) return;
  for (let i = 0; i < adet; i++) {
    const boy = 22 + Math.random() * 22;
    const para = el("img", { sinif: "dusen-para", ozellik: { src: "img/logo.svg", alt: "", width: boy, height: boy } });
    para.style.left = 5 + Math.random() * 90 + "vw";
    kap.append(para);
    const donus = 360 * (1 + Math.random() * 2);
    para.animate(
      [{ transform: "translateY(-60px) rotateY(0)" }, { transform: `translateY(${innerHeight + 60}px) rotateY(${donus}deg)` }],
      { duration: 1100 + Math.random() * 900, delay: Math.random() * 500, easing: "cubic-bezier(.45,.05,.8,.6)", fill: "both" }
    ).finished.then(() => para.remove());
  }
}

/* ---------- 5. İmlece göre eğilen kartlar ---------- */
document.addEventListener("pointermove", (olay) => {
  const kart = olay.target.closest && olay.target.closest(".kart-yuzu");
  if (!kart || olay.pointerType !== "mouse" || !hareketVar()) return;
  const kutu = kart.getBoundingClientRect();
  const x = (olay.clientX - kutu.left) / kutu.width - 0.5;
  const y = (olay.clientY - kutu.top) / kutu.height - 0.5;
  kart.style.transform = `perspective(700px) rotateX(${(-y * 10).toFixed(1)}deg) rotateY(${(x * 12).toFixed(1)}deg)`;
});
document.addEventListener("pointerout", (olay) => {
  const kart = olay.target.closest && olay.target.closest(".kart-yuzu");
  if (kart && !kart.contains(olay.relatedTarget)) kart.style.transform = "";
});

/* ---------- 6. Açılış ---------- */
const MENU_IKONLARI = ["cuzdan", "liste", "borc", "fatura", "grafik", "birikim", "konusma"];

document.documentElement.classList.add("acilis");   // satırlar yalnızca ilk açılışta sırayla gelir
document.querySelectorAll("#menu a").forEach((baglanti, sira) => baglanti.prepend(ikon(MENU_IKONLARI[sira])));
document.querySelectorAll("[data-ikon]").forEach((oge) => oge.prepend(ikon(oge.dataset.ikon)));
setTimeout(() => document.documentElement.classList.remove("acilis"), 1600);
