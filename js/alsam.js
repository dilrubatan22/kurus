/* "Bunu alsam ne olur?": bir şeyi almadan önce ay sonunu ve hedefleri gösterir */

// Son 3 biten ayın ortalama günlük harcaması; gelecek ayların tahmininde kullanılır
function ortalamaGunluk() {
  const aylar = [1, 2, 3].map((n) => ayOzeti(ayEkle(buAy(), -n)).gunluk).filter((tutar) => tutar > 0);
  return aylar.length ? Math.round(aylar.reduce((t, tutar) => t + tutar, 0) / aylar.length) : 0;
}

// Alışverişin her aya düşen payını tek tek dener, hiçbir şeyi kaydetmez
function alsamHesapla(tutar, taksit) {
  const parca = Math.round(tutar / taksit);
  const acikHedefler = durum.hedefler.filter((h) => h.biriken < h.tutar);
  const aylikPay = toplam(acikHedefler.map((h) => ({ tutar: hedefPayi(h) })));
  const ortalama = ortalamaGunluk();
  let eksik = 0;      // hedeflere ayrılamayacak toplam para
  let asilanAy = null; // gelirin yetmediği ilk ay
  for (let i = 0; i < taksit; i++) {
    const ay = ayEkle(buAy(), i);
    const ozet = ayOzeti(ay);
    const once = i === 0 ? ozet.kalan : ozet.kalan + ozet.gunluk - Math.max(ortalama, ozet.gunluk);
    const gereken = i === 0 ? buAyGereken() : aylikPay;
    eksik += Math.max(0, gereken - (once - parca)) - Math.max(0, gereken - once);
    if (!asilanAy && once - parca < 0) asilanAy = ay;
  }
  const kalan = ayOzeti(buAy()).kalan;
  const ilkHedef = [...acikHedefler].sort((a, b) => a.tarih.localeCompare(b.tarih))[0];
  return {
    parca, asilanAy, ortalama, kalan, yeniKalan: kalan - parca,
    gecikme: aylikPay ? Math.ceil((eksik / aylikPay) * 30) : 0,
    ilkHedef,
    hedefGunu: ilkHedef ? Math.round((tutar / hedefPayi(ilkHedef)) * 30) : 0
  };
}

function gunYazisi(gun) {
  return gun >= 60 ? `yaklaşık ${Math.round(gun / 30)} ay` : `${gun} gün`;
}

function alsamCiz() {
  const form = bul("#alsamForm");
  const kutu = bul("#alsamSonuc");
  const tutar = tutarOku(form.elements.tutar.value);
  const gecerli = !Number.isNaN(tutar) && tutar > 0;
  bul("#alsamKaydet").hidden = !gecerli;
  if (!gecerli) {
    kutu.className = "alsam-sonuc bos-sonuc";
    kutu.replaceChildren(ikon("canta", "market"), el("p", { metin: "Fiyatı yaz, almadan önce ay sonunu gör." }));
    return;
  }
  const taksit = Number(form.elements.taksit.value);
  const s = alsamHesapla(tutar, taksit);
  const [sinif, simge, karar] = s.asilanAy
    ? ["kotu", "asagi", `${ayAdi(s.asilanAy, false)} ayında paran yetmez.`]
    : s.gecikme > 0
      ? ["orta", "semsiye", `Alabilirsin ama hedeflerin ${gunYazisi(s.gecikme)} gecikir.`]
      : ["iyi", "kalkan", "Rahatça alabilirsin."];
  const kalanGun = aydakiGun(buAy()) - Number(bugun().slice(8)) + 1;
  const satirlar = [["Ay sonunda kalan", para(s.kalan), para(s.yeniKalan)],
    ["Günlük harcama hakkın", paraYuvarlak(gunlukHak(s.kalan, kalanGun)), paraYuvarlak(gunlukHak(s.yeniKalan, kalanGun))]];
  const notlar = [];
  if (taksit > 1) notlar.push(`Bu ay dahil ${taksit} ay boyunca ayda ${para(s.parca)} düşer.${s.ortalama ? ` Gelecek aylarda günlük harcaman son ayların ortalaması olan ${paraYuvarlak(s.ortalama)} sayıldı.` : ""}`);
  if (s.ilkHedef && !s.gecikme) notlar.push(`Bu parayı ${s.ilkHedef.ad} hedefine koysan hedefine ${gunYazisi(s.hedefGunu)} erken ulaşırdın.`);
  kutu.className = "alsam-sonuc " + sinif;
  kutu.replaceChildren(
    el("p", { sinif: "karar" }, ikon(simge), el("strong", { metin: karar })),
    el("dl", {}, ...satirlar.flatMap(([ad, once, sonra]) => [el("dt", { metin: ad }), el("dd", {}, el("s", { metin: once }), " → ", el("b", { metin: sonra }))])),
    ...notlar.map((metin) => el("p", { sinif: "alsam-not", metin })));
}

document.addEventListener("DOMContentLoaded", () => {
  const form = bul("#alsamForm");
  form.addEventListener("input", alsamCiz);
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    if (!(tutarOku(form.elements.tutar.value) > 0)) { form.elements.tutar.focus(); return; }
    harcamaPenceresi({ tutar: form.elements.tutar.value, aciklama: form.elements.ad.value, taksit: form.elements.taksit.value, kategori: "diger" });
  });
});
