/* Analiz sayfası: ay kıyaslaması ve harcama tespitleri */

const KUCUK_HARCAMA = 200 * 100; // 200 ₺ ve altı

// Seçilen ay sürüyorsa önceki ayın da yalnızca aynı güne kadarki kısmı alınır
function kiyasGunu() {
  return seciliAy === buAy() ? Number(bugun().slice(8)) : 31;
}

function guneKadar(ay, gun) {
  return ayHarcamalari(ay).filter((i) => Number(i.tarih.slice(8)) <= gun);
}

function birikenler(ay, sonGun) {
  const gunluk = Array(Math.min(sonGun, aydakiGun(ay))).fill(0);
  ayHarcamalari(ay).forEach((i) => {
    const sira = Number(i.tarih.slice(8)) - 1;
    if (sira < gunluk.length) gunluk[sira] += i.tutar;
  });
  let birikmis = 0;
  return gunluk.map((tutar) => (birikmis += tutar));
}

// Yüzde değişim: önceki ay boşsa kıyas yapılamaz
function degisim(yeni, eski) {
  if (!eski) return null;
  return Math.round(((yeni - eski) / eski) * 100);
}

function degisimYazisi(yeni, eski) {
  const oran = degisim(yeni, eski);
  if (oran === null) return { metin: yeni ? "yeni" : "", sinif: "" };
  if (oran === 0) return { metin: "aynı", sinif: "" };
  return { metin: `${oran > 0 ? "▲" : "▼"} %${Math.abs(oran)}`, sinif: oran > 0 ? "artti" : "azaldi" };
}

function tespitler(buAyki, onceki, oncekiAdi) {
  const sonuc = [];
  const buTop = toplam(buAyki);
  const onceTop = toplam(onceki);
  const ayniGun = seciliAy === buAy() ? `${oncekiAdi} ayının aynı gününe` : `${oncekiAdi} ayına`;
  if (onceTop) {
    const fark = buTop - onceTop;
    sonuc.push(fark === 0 ? ["para", "gelir", `Harcaman ${ayniGun} göre aynı.`] : [fark > 0 ? "yukari" : "asagi", fark > 0 ? "kotu" : "gelir", `${ayniGun[0].toLocaleUpperCase("tr") + ayniGun.slice(1)} göre ${para(Math.abs(fark))} ${fark > 0 ? "fazla" : "az"} harcadın.`]);
  }
  const buKat = kategoriToplamlari(buAyki);
  const onceKat = kategoriToplamlari(onceki);
  if (onceTop) {
    const farklar = KATEGORILER.map((k) => ({ id: k.id, ad: k.ad, fark: (buKat[k.id] || 0) - (onceKat[k.id] || 0) })).sort((a, b) => b.fark - a.fark);
    if (farklar[0].fark > 0) sonuc.push([farklar[0].id, farklar[0].id, `En çok artan kategori ${farklar[0].ad}: ${para(farklar[0].fark)} fazla.`]);
    if (farklar.at(-1).fark < 0) sonuc.push([farklar.at(-1).id, farklar.at(-1).id, `En çok tasarruf ettiğin kategori ${farklar.at(-1).ad}: ${para(-farklar.at(-1).fark)} az.`]);
  }
  const kucukler = buAyki.filter((i) => i.tutar <= KUCUK_HARCAMA && !i.planId);
  if (kucukler.length > 1) sonuc.push(["para", "yemek", `200 ₺ ve altındaki ${kucukler.length} küçük harcaman toplamda ${para(toplam(kucukler))} etti.`]);
  const kartla = toplam(buAyki.filter((i) => (hesapBul(i.hesapId) || {}).tur === "kredi"));
  if (kartla) sonuc.push(["borc", "borc", `Harcamalarının %${Math.round((kartla / buTop) * 100)} kadarını kredi kartıyla yaptın.`]);
  return sonuc;
}

function kategoriTablosu(buAyki, onceki, oncekiAy) {
  const buKat = kategoriToplamlari(buAyki);
  const onceKat = kategoriToplamlari(onceki);
  const satirlar = KATEGORILER
    .map((k) => ({ ...k, yeni: buKat[k.id] || 0, eski: onceKat[k.id] || 0 }))
    .filter((k) => k.yeni || k.eski)
    .sort((a, b) => b.yeni - a.yeni);
  const enBuyuk = Math.max(...satirlar.flatMap((k) => [k.yeni, k.eski]), 1);
  bul("#katYeni").textContent = ayAdi(seciliAy, false);
  bul("#katEski").textContent = ayAdi(oncekiAy, false);
  bul("#kategoriler").replaceChildren(...satirlar.map((k) => {
    const fark = degisimYazisi(k.yeni, k.eski);
    const cubuk = (tutar, sinif) => {
      const oge = el("span", { sinif });
      buyut(oge, "width", (tutar / enBuyuk) * 100, k.id + sinif);
      return oge;
    };
    const cubuklar = el("div", { sinif: "cift-cubuk", ozellik: { "aria-hidden": "true" } }, cubuk(k.yeni, "yeni-ay"), cubuk(k.eski, "eski-ay"));
    ipucuBagla(cubuklar, () => `${k.ad}\n${ayAdi(seciliAy, false)}: ${para(k.yeni)}\n${ayAdi(oncekiAy, false)}: ${para(k.eski)}`);
    return el("tr", {},
      el("th", { ozellik: { scope: "row" } }, el("span", { sinif: "kat-ad" }, ikon(k.id, k.id), k.ad)),
      el("td", { sinif: "cubuk-hucre" }, cubuklar),
      el("td", { metin: para(k.yeni) }),
      el("td", { sinif: "soluk eski-hucre", metin: para(k.eski) }),
      el("td", { sinif: "fark " + fark.sinif, metin: fark.metin }));
  }));
}

sayfaCiz = () => {
  if (seciliAy > buAy()) seciliAy = buAy();
  aySecici(bul("#aySec"), buAy());
  const oncekiAy = ayEkle(seciliAy, -1);
  const gun = kiyasGunu();
  const buAyki = guneKadar(seciliAy, gun);
  const onceki = guneKadar(oncekiAy, gun);
  const bos = ayHarcamalari(seciliAy).length === 0 && ayHarcamalari(oncekiAy).length === 0;
  bul("#analizBos").hidden = !bos;
  bul("#analizIcerik").hidden = bos;
  if (bos) {
    sayiAkit(bul("#toplamHarcama"), 0);
    bul("#toplamNot").textContent = "";
    return;
  }

  const buTop = toplam(buAyki);
  const gecenGun = Math.min(gun, aydakiGun(seciliAy));
  sayiAkit(bul("#toplamHarcama"), buTop);
  bul("#toplamNot").textContent = `${buAyki.length} kayıt, günde ortalama ${paraYuvarlak(buTop / gecenGun)}`;
  bul("#tespitler").replaceChildren(...tespitler(buAyki, onceki, ayAdi(oncekiAy, false)).map(([simge, renk, metin]) => el("li", { sinif: `r-${renk}` }, ikon(simge), el("span", { metin }))));

  const aylar = [5, 4, 3, 2, 1, 0].map((n) => ayEkle(buAy() > ayEkle(seciliAy, 5) ? seciliAy : buAy(), -n))
    .map((ay) => ({ ay, tutar: toplam(ay === buAy() ? guneKadar(ay, Number(bugun().slice(8))) : ayHarcamalari(ay)) }));
  bul("#aylar").replaceChildren(aySutunlari(aylar, seciliAy, (ay) => {
    seciliAy = ay;
    history.replaceState(null, "", "?ay=" + ay);
    yenile();
  }));

  bul("#cizgi").replaceChildren(birikenCizgi([
    { ad: ayAdi(oncekiAy, false), sinif: "eski-ay", noktalar: birikenler(oncekiAy, 31) },
    { ad: ayAdi(seciliAy, false), sinif: "yeni-ay", noktalar: birikenler(seciliAy, gun) }
  ]));
  bul("#kiyasNot").textContent = seciliAy === buAy()
    ? `Ay henüz bitmedi. Toplamlar ve kategoriler iki ayın da ilk ${gun} gününü kıyaslar.`
    : "İki ayın tamamı kıyaslanıyor.";
  kategoriTablosu(buAyki, onceki, oncekiAy);
  alanCiz(buAyki);
};

function alanCiz(islemler) {
  const tutarlar = kategoriToplamlari(islemler);
  alanHaritasi(bul("#alanHaritasi"), KATEGORILER.map((k) => ({ ...k, tutar: tutarlar[k.id] || 0 })).filter((k) => k.tutar > 0).sort((a, b) => b.tutar - a.tutar));
}

window.addEventListener("resize", () => { if (!bul("#analizIcerik").hidden) alanCiz(guneKadar(seciliAy, kiyasGunu())); });
