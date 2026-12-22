/* =========================================================
   arayuz.js: bütün sayfaların ortak parçaları.
   Öğe oluşturma, biçimlendirme, üst menü, tema, pencereler.
   Ekrana yazılan her metin textContent ile yazılır.
   ========================================================= */

/* ---------- 1. Öğe oluşturma ---------- */
function el(etiket, secenek = {}, ...cocuklar) {
  const oge = document.createElement(etiket);
  if (secenek.sinif) oge.className = secenek.sinif;
  if (secenek.metin !== undefined) oge.textContent = secenek.metin;
  Object.entries(secenek.ozellik || {}).forEach(([ad, deger]) => oge.setAttribute(ad, deger));
  if (secenek.tikla) oge.addEventListener("click", secenek.tikla);
  oge.append(...cocuklar.filter(Boolean));
  return oge;
}

function svgEl(etiket, ozellikler = {}, ...cocuklar) {
  const oge = document.createElementNS("http://www.w3.org/2000/svg", etiket);
  Object.entries(ozellikler).forEach(([ad, deger]) => oge.setAttribute(ad, deger));
  oge.append(...cocuklar);
  return oge;
}

const bul = (secici) => document.querySelector(secici);

// 24x24 çizgi ikonlar
const IKONLAR = {
  ev: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  fatura: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  market: "M3 4h2l2.5 11h10L20 7H6M9 20h.01M16 20h.01",
  yemek: "M7 3v7M4 3v4a3 3 0 006 0V3M7 10v11M17 3c-2 1-3 4-3 7h3v11",
  ulasim: "M5 17V6a2 2 0 012-2h10a2 2 0 012 2v11zM5 11h14M8 17v3M16 17v3M8 14h.01M16 14h.01",
  abonelik: "M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5",
  saglik: "M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z",
  giyim: "M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 01-8 0z",
  eglence: "M4 7h16v4a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v11",
  egitim: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  kisisel: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2",
  kredi: "M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8",
  diger: "M5 12h.01M12 12h.01M19 12h.01",
  gelir: "M12 4v14M6 12l6 6 6-6M5 21h14",
  borc: "M3 6h18v12H3zM3 10h18M7 15h4",
  birikim: "M5 21V4M5 5h13l-3 4 3 4H5"
};

// renk: kategori adı, ikonun zemin rengini belirler
function ikon(ad, renk = "") {
  return el("span", { sinif: "ikon" + (renk ? " renkli r-" + renk : ""), ozellik: { "aria-hidden": "true" } },
    svgEl("svg", { viewBox: "0 0 24 24" }, svgEl("path", { d: IKONLAR[ad] || IKONLAR.diger })));
}

/* ---------- 2. Biçimlendirme ---------- */
const paraBicimi = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2 });
const tamBicimi = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });

// Kuruş varsa gösterilir, yoksa ",00" yazılmaz
function para(kurus) {
  const deger = Math.abs(kurus) / 100;
  const metin = kurus % 100 === 0 ? tamBicimi.format(deger) : paraBicimi.format(deger);
  return `${kurus < 0 ? "−" : ""}${metin} ₺`;
}

const paraYuvarlak = (kurus) => para(Math.round(kurus / 100) * 100);

function ayAdi(ay, yilli = true) {
  const secenek = yilli ? { month: "long", year: "numeric" } : { month: "long" };
  return new Date(ay + "-01T00:00").toLocaleDateString("tr-TR", secenek);
}

const kisaAy = (ay) => new Date(ay + "-01T00:00").toLocaleDateString("tr-TR", { month: "short" });
const gunAdi = (tarih) => new Date(tarih + "T00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" });

function kacGun(tarih) {
  const fark = gunFarki(tarih);
  if (fark === 0) return "bugün";
  if (fark === 1) return "yarın";
  return fark > 0 ? `${fark} gün kaldı` : `${-fark} gün geçti`;
}

/* ---------- 3. Sayfayı yenileme ---------- */
let sayfaCiz = () => {};   // her sayfa kendi çizim fonksiyonunu buraya yazar

function yenile() {
  ornekSeridi();
  sayfaCiz();
  rozetKontrol();
}

/* ---------- 4. Kısa bildirim ---------- */
let bildirimZamani;

// eylem: ["Geri al", fonksiyon] verilirse bildirimde düğme çıkar
function bildir(metin, eylem) {
  let kutu = bul(".bildirim");
  if (!kutu) {
    kutu = el("div", { sinif: "bildirim", ozellik: { role: "status" } });
    document.body.append(kutu);
  }
  kutu.replaceChildren(el("img", { ozellik: { src: "img/logo.svg", alt: "", width: 24, height: 24 } }), el("span", { metin }),
    ...(eylem ? [el("button", { metin: eylem[0], ozellik: { type: "button" }, tikla: eylem[1] })] : []));
  kutu.classList.add("acik");
  clearTimeout(bildirimZamani);
  bildirimZamani = setTimeout(() => kutu.classList.remove("acik"), eylem ? 7000 : 3200);
}

/* ---------- 5. Form yardımcıları ---------- */
// Hata mesajını ilgili alanın hemen altına yazar; boş mesaj hatayı temizler
function alanHatasi(girdi, mesaj) {
  const alan = girdi.closest(".alan");
  const kutu = alan.querySelector(".hata");
  kutu.textContent = mesaj;
  alan.classList.toggle("hatali", Boolean(mesaj));
  girdi.setAttribute("aria-invalid", mesaj ? "true" : "false");
}

// Hataları gösterir, ilk hatalı alana odaklanır. Hata yoksa true döner.
function hatalariGoster(form, hatalar) {
  let ilk = null;
  form.querySelectorAll(".alan input, .alan select, .alan textarea").forEach((girdi) => {
    const mesaj = hatalar[girdi.name] || "";
    alanHatasi(girdi, mesaj);
    if (mesaj && !ilk) ilk = girdi;
  });
  if (ilk) ilk.focus();
  return !ilk;
}

function metinHatasi(metin, enAz = 2) {
  if (!metin.trim()) return "Bu alanı doldur.";
  return metin.trim().length < enAz ? `En az ${enAz} karakter yaz.` : "";
}

function tutarHatasi(metin, sifirOlur = false) {
  if (!metin.trim()) return "Bir tutar yaz.";
  const tutar = tutarOku(metin);
  if (Number.isNaN(tutar)) return "Tutarı 1250, 1.250,50 ya da 20 bin gibi yaz.";
  if (tutar === 0 && !sifirOlur) return "Tutar sıfırdan büyük olmalı.";
  if (tutar > 1e12) return "Bu tutar çok büyük.";
  return "";
}

function gunHatasi(metin) {
  const gun = Number(metin);
  return Number.isInteger(gun) && gun >= 1 && gun <= 31 ? "" : "1 ile 31 arasında bir gün yaz.";
}

function secenekDoldur(secim, secenekler, secili) {
  secim.replaceChildren(...secenekler.map(([deger, metin]) => el("option", { metin, ozellik: { value: deger } })));
  if (secili !== undefined && secenekler.some(([deger]) => deger === secili)) secim.value = secili;
}

const kategoriSecenekleri = () => KATEGORILER.map((k) => [k.id, k.ad]);

function hesapSecenekleri({ kartlar: kartDahil = true } = {}) {
  const liste = bankalar().map((h) => [h.id, `${h.ad} (${paraYuvarlak(h.bakiye)})`]);
  if (kartDahil) kartlar().forEach((k) => liste.push([k.id, `${k.ad} (kredi kartı)`]));
  liste.push(["", "Nakit"]);
  return liste;
}

/* Form içeren bir pencere açar.
   alanlar: [{ ad, etiket, tur: "metin" | "tutar" | "sayi" | "tarih" | "secim", deger, secenekler, ipucu, ozellik }]
   dogrula(degerler) → { alanAdi: "hata" },  gonder(degerler) */
function formPenceresi({ baslik, aciklama, alanlar, dugme, dogrula, gonder, hazir }) {
  const form = el("form", { ozellik: { novalidate: "" } });
  alanlar.forEach((alan) => {
    const id = "p-" + alan.ad;
    const girdi = alan.tur === "secim"
      ? el("select", { ozellik: { id, name: alan.ad } })
      : el("input", { ozellik: {
          id, name: alan.ad, autocomplete: "off",
          type: { sayi: "number", tarih: "date" }[alan.tur] || "text",
          ...(alan.tur === "tutar" ? { inputmode: "text", placeholder: "Örneğin 1.250,50" } : {}),
          ...alan.ozellik
        } });
    if (alan.tur === "secim") secenekDoldur(girdi, alan.secenekler, alan.deger);
    else if (alan.deger !== undefined) girdi.value = alan.deger;
    form.append(el("div", { sinif: "alan" },
      el("label", { metin: alan.etiket, ozellik: { for: id } }),
      girdi,
      alan.ipucu && el("small", { metin: alan.ipucu }),
      el("p", { sinif: "hata", ozellik: { "aria-live": "polite" } })));
  });
  const pencere = pencereAc(baslik, aciklama, form);
  form.append(el("div", { sinif: "pencere-dugmeler" },
    el("button", { sinif: "dugme cizgili", metin: "Vazgeç", ozellik: { type: "button" }, tikla: () => pencere.close() }),
    el("button", { sinif: "dugme", metin: dugme, ozellik: { type: "submit" } })));
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    const degerler = Object.fromEntries(new FormData(form));
    if (!hatalariGoster(form, dogrula(degerler))) return;
    pencere.close();
    gonder(degerler);
    yenile();
  });
  if (hazir) hazir(form);
  form.querySelector("input, select").focus();
}

function pencereAc(baslik, aciklama, ...icerik) {
  const pencere = el("dialog", { sinif: "pencere", ozellik: { "aria-label": baslik } },
    el("h2", { metin: baslik }),
    aciklama && el("p", { sinif: "soluk", metin: aciklama }),
    ...icerik);
  pencere.addEventListener("close", () => pencere.remove());
  document.body.append(pencere);
  pencere.showModal();
  return pencere;
}

function onayPenceresi(baslik, aciklama, dugme, onayla) {
  const pencere = pencereAc(baslik, aciklama, el("div", { sinif: "pencere-dugmeler" },
    el("button", { sinif: "dugme cizgili", metin: "Vazgeç", tikla: () => pencere.close() }),
    el("button", { sinif: "dugme tehlike", metin: dugme, tikla: () => { pencere.close(); onayla(); yenile(); } })));
}

/* ---------- 6. Her sayfadan harcama veya gelir ekleme ---------- */
// onceden: { tutar, aciklama, kategori, hesap, taksit, tarih } formu dolu açar
function harcamaPenceresi(onceden = {}) {
  const kartVar = durum.hesaplar.length > 0;
  formPenceresi({
    baslik: "Harcama ekle",
    aciklama: kartVar ? "" : "Kart ya da hesap eklersen harcaman oradan da düşülür.",
    dugme: "Kaydet",
    alanlar: [
      { ad: "tutar", etiket: "Tutar", tur: "tutar", deger: onceden.tutar },
      { ad: "aciklama", etiket: "Nereye harcadın?", tur: "metin", deger: onceden.aciklama, ozellik: { maxlength: 40, placeholder: "Örneğin market" } },
      { ad: "kategori", etiket: "Kategori", tur: "secim", secenekler: [...kategoriSecenekleri(), ["ekgelir", "Harcama değil, ek gelir"]], deger: onceden.kategori || "market" },
      { ad: "hesap", etiket: "Hangi karttan?", tur: "secim", secenekler: hesapSecenekleri(), deger: onceden.hesap ?? (Number(onceden.taksit) > 1 && kartlar()[0] ? kartlar()[0].id : undefined) },
      { ad: "taksit", etiket: "Taksit", tur: "secim", deger: onceden.taksit, secenekler: [["1", "Tek çekim"], ...[2, 3, 4, 6, 9, 12].map((n) => [String(n), `${n} taksit`])] },
      { ad: "tarih", etiket: "Tarih", tur: "tarih", deger: onceden.tarih || bugun(), ozellik: { max: bugun() } }
    ],
    hazir: (form) => {
      // Taksit yalnızca kredi kartıyla yapılan harcamada görünür
      const taksitAyarla = () => {
        const kart = hesapBul(form.elements.hesap.value);
        const uygun = kart && kart.tur === "kredi" && form.elements.kategori.value !== "ekgelir";
        form.elements.taksit.closest(".alan").hidden = !uygun;
        if (!uygun) form.elements.taksit.value = "1";
      };
      form.addEventListener("change", taksitAyarla);
      taksitAyarla();
    },
    dogrula: (d) => {
      const hesap = hesapBul(d.hesap);
      const kredi = hesap && hesap.tur === "kredi";
      const hatalar = { tutar: tutarHatasi(d.tutar), aciklama: metinHatasi(d.aciklama) };
      if (!d.tarih || d.tarih > bugun()) hatalar.tarih = "Bugün ya da daha önceki bir gün seç.";
      if (d.kategori === "ekgelir" && kredi) hatalar.hesap = "Gelir kredi kartına yatmaz, bir hesap ya da nakit seç.";
      else if (!hatalar.tutar && kredi && hesap.borc + tutarOku(d.tutar) > hesap.limit) {
        hatalar.tutar = `Kartın limiti yetmiyor. Kullanılabilir limit ${para(Math.max(0, hesap.limit - hesap.borc))}.`;
      }
      return hatalar;
    },
    gonder: (d) => {
      const bilgi = { tarih: d.tarih, aciklama: d.aciklama.trim(), tutar: tutarOku(d.tutar), hesapId: d.hesap };
      if (d.kategori === "ekgelir") {
        islemEkle({ tur: "gelir", ...bilgi });
        kaydet();
        bildir(`${para(bilgi.tutar)} ek gelir kaydedildi`);
      } else {
        harcamaEkle({ ...bilgi, kategori: d.kategori }, Number(d.taksit));
        bildir(`${para(bilgi.tutar)} harcama kaydedildi`);
      }
    }
  });
}

/* ---------- 7. Ay seçici ---------- */
const adresAyi = new URLSearchParams(location.search).get("ay");
let seciliAy = /^\d{4}-(0[1-9]|1[0-2])$/.test(adresAyi || "") ? adresAyi : buAy();

function aySecici(kap, enIleri) {
  const degistir = (fark) => {
    seciliAy = ayEkle(seciliAy, fark);
    history.replaceState(null, "", "?ay=" + seciliAy);
    yenile();
  };
  const ileri = el("button", { metin: "›", ozellik: { type: "button", "aria-label": "Sonraki ay" }, tikla: () => degistir(1) });
  ileri.disabled = seciliAy >= enIleri;
  kap.replaceChildren(
    el("button", { metin: "‹", ozellik: { type: "button", "aria-label": "Önceki ay" }, tikla: () => degistir(-1) }),
    el("strong", { metin: ayAdi(seciliAy), ozellik: { "aria-live": "polite" } }),
    ileri);
}

/* ---------- 8. İşlem satırı (birkaç sayfada ortak) ---------- */
function islemSatiri(islem, silinebilir = false) {
  const artis = islem.tur === "gelir";
  const ikonAdi = islem.tur === "harcama" ? islem.kategori : islem.tur;
  const bilgi = [gunAdi(islem.tarih), hesapAdi(islem.hesapId)];
  if (islem.tur === "harcama") bilgi.unshift(kategoriAdi(islem.kategori));
  if (islem.taksit) bilgi.push(`${islem.taksit.no}/${islem.taksit.sayi} taksit`);
  return el("li", { sinif: "satir" },
    ikon(adIkonu(islem.aciklama, ikonAdi), ikonAdi),
    el("div", { sinif: "satir-metin" },
      el("strong", { metin: islem.aciklama }),
      el("small", { metin: bilgi.join(" · ") })),
    el("span", { sinif: "tutar" + (artis ? " arti" : ""), metin: (artis ? "+" : "−") + para(islem.tutar) }),
    silinebilir && el("button", {
      sinif: "sil", metin: "×", ozellik: { type: "button", "aria-label": `${islem.aciklama} kaydını sil` },
      tikla: () => onayPenceresi("Kayıt silinsin mi?",
        islem.taksit
          ? `${islem.aciklama} alışverişinin bütün taksitleri silinir ve kart borcu geri düzeltilir.`
          : `${islem.aciklama} (${para(islem.tutar)}) silinir ve bakiyen geri düzeltilir.`,
        "Sil", () => { islemSil(islem.id); bildir("Kayıt silindi"); })
    }));
}

function bosMesaj(metin, baglanti) {
  return el("p", { sinif: "bos" }, metin + " ", baglanti && el("a", { metin: baglanti[0], ozellik: { href: baglanti[1] } }));
}

/* ---------- 9. Tema, menü ve ortak olaylar ---------- */
function temaUygula(tema) {
  document.documentElement.dataset.tema = tema;
  const dugme = bul("#temaDugme");
  dugme.replaceChildren(ikon(tema === "koyu" ? "gunes" : "ay"));
  dugme.setAttribute("aria-label", tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç");
}

function verileriSil() {
  durum = bosDurum();
  [DEPO_ANAHTARI, MESAJ_ANAHTARI, TASLAK_ANAHTARI].forEach((anahtar) => localStorage.removeItem(anahtar));
  location.href = "index.html";
}

function ornekSeridi() {
  const eski = bul(".ornek-serit");
  if (eski) eski.remove();
  if (!durum.ornek) return;
  bul("main").prepend(el("div", { sinif: "ornek-serit" },
    el("span", { metin: "Şu an örnek verilere bakıyorsun." }),
    el("button", {
      metin: "Kendi bütçemi kur", ozellik: { type: "button" },
      tikla: () => onayPenceresi("Örnek veriler silinsin mi?", "Örnek kartlar ve harcamalar silinir, kendi gelirinle sıfırdan başlarsın.", "Sil ve başla", verileriSil)
    })));
}

document.addEventListener("DOMContentLoaded", () => {
  const sistemKoyu = matchMedia("(prefers-color-scheme: dark)").matches;
  temaUygula(localStorage.getItem("kurus-tema") || (sistemKoyu ? "koyu" : "acik"));
  bul("#temaDugme").addEventListener("click", () => {
    const yeni = document.documentElement.dataset.tema === "koyu" ? "acik" : "koyu";
    localStorage.setItem("kurus-tema", yeni);
    temaUygula(yeni);
  });

  const menu = bul("#menu");
  const menuDugme = bul("#menuDugme");
  const menuAyarla = (acik) => {
    menu.classList.toggle("acik", acik);
    menuDugme.setAttribute("aria-expanded", String(acik));
  };
  menuDugme.addEventListener("click", () => menuAyarla(!menu.classList.contains("acik")));
  document.addEventListener("keydown", (olay) => { if (olay.key === "Escape") menuAyarla(false); });

  bul("#harcamaDugme").addEventListener("click", () => harcamaPenceresi());
  bul("#verileriSil").addEventListener("click", () =>
    onayPenceresi("Bütün verilerin silinsin mi?", "Gelirin, kartların, harcamaların, hedeflerin ve mesajların bu tarayıcıdan kalıcı olarak silinir.", "Hepsini sil", verileriSil));

  // Başka bir sekmede yapılan değişikliği bu sekmeye de yansıt
  window.addEventListener("storage", (olay) => {
    if (olay.key === DEPO_ANAHTARI) { durum = durumOku(); yenile(); }
  });

  yenile();
});
