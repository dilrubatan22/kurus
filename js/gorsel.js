/* =========================================================
   gorsel.js: büyük görsel parçalar.
   Halka, kumbara, kart yüzü, ödeme bileti, gün çubukları, alan haritası.
   ========================================================= */

/* ---------- 1. Halka: oranı daire üstünde gösterir ---------- */
function halka(oran, ...icerik) {
  const yuzde = Math.min(100, Math.max(0, Math.round(oran * 100)));
  const daire = { cx: 60, cy: 60, r: 52, pathLength: 100 };
  const svg = svgEl("svg", { viewBox: "0 0 120 120", "aria-hidden": "true" }, svgEl("circle", { ...daire, class: "halka-zemin" }));
  if (yuzde) svg.append(svgEl("circle", { ...daire, class: "halka-dolu", "stroke-dasharray": `${yuzde} 100` }));
  return el("div", { sinif: "halka" }, svg, el("div", { sinif: "halka-ic" }, ...icerik));
}

/* ---------- 2. Kumbara: hedef doldukça altın sıvı yükselir ---------- */
function kumbara(oran, simge, anahtar) {
  const sivi = el("span", { sinif: "sivi" });
  buyut(sivi, "height", Math.min(100, Math.max(0, oran * 100)), "kumbara-" + anahtar);
  return el("div", { sinif: "kumbara", ozellik: { "aria-hidden": "true" } }, sivi, ikon(simge));
}

/* ---------- 3. Kart yüzü ---------- */
function kartYuzu(hesap) {
  const kredi = hesap.tur === "kredi";
  return el("div", { sinif: "kart-yuzu " + hesap.renk },
    el("div", { sinif: "kart-ust" }, el("strong", { metin: hesap.ad }), el("span", { metin: kredi ? "Kredi kartı" : "Banka hesabı" })),
    el("span", { sinif: "cip-kart", ozellik: { "aria-hidden": "true" } }),
    el("span", { sinif: "kart-tutar", metin: para(kredi ? hesap.borc : hesap.bakiye) }),
    el("span", { sinif: "kart-alt" },
      el("span", { metin: kredi ? "toplam borç" : "bakiye" }),
      hesap.son4 && el("span", { metin: `•••• ${hesap.son4}` })));
}

/* ---------- 4. Ödeme bileti ---------- */
function bilet({ ad, tarih, tutar, ikon: simge, renk, dugme, tikla }) {
  const [gun, ay] = gunAdi(tarih).split(" ");
  return el("li", { sinif: `bilet r-${renk}` + (gunFarki(tarih) < 0 ? " gecikti" : "") },
    el("div", { sinif: "bilet-tarih" }, el("b", { metin: gun }), el("span", { metin: ay }), ikon(simge)),
    el("div", { sinif: "bilet-govde" },
      el("strong", { metin: ad }), el("small", { metin: kacGun(tarih) }),
      el("span", { sinif: "bilet-tutar", metin: para(tutar) }),
      el("button", { metin: dugme, ozellik: { type: "button", "aria-label": `${ad}: ${dugme}` }, tikla })));
}

/* ---------- 5. Ayın gün çubukları ---------- */
function gunCubuklari(ay) {
  const gunler = Array(aydakiGun(ay)).fill(0);
  ayHarcamalari(ay).filter((i) => !i.planId).forEach((i) => { gunler[Number(i.tarih.slice(8)) - 1] += i.tutar; });
  const enBuyuk = Math.max(...gunler, 1);
  return el("div", { sinif: "gun-cubuklari", ozellik: { role: "img", "aria-label": `En çok harcama yapılan gün ayın ${gunler.indexOf(enBuyuk) + 1}. günü` } },
    ...gunler.map((tutar, i) => {
      const cubuk = el("span");
      if (tutar) buyut(cubuk, "height", (tutar / enBuyuk) * 100, `gun-${i}`);
      const kutu = el("div", { sinif: tutar === enBuyuk ? "en-cok" : "" }, cubuk, el("small", { metin: i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : "" }));
      ipucuBagla(kutu, () => `${gunAdi(aydaTarih(ay, i + 1))}: ${para(tutar)}`);
      return kutu;
    }));
}

/* ---------- 6. Alan haritası: her kategori, payı kadar yer kaplar ---------- */
// Listeyi toplamı yarıya en yakın yerden ikiye böler ve uzun kenar boyunca yerleştirir
function alanBol(ogeler, x, y, en, boy, oran, sonuc = []) {
  if (ogeler.length === 1) {
    sonuc.push({ ...ogeler[0], x, y, en, boy });
    return sonuc;
  }
  const butun = toplam(ogeler);
  let sol = ogeler[0].tutar;
  let kes = 1;
  while (kes < ogeler.length - 1 && Math.abs(butun / 2 - (sol + ogeler[kes].tutar)) < Math.abs(butun / 2 - sol)) sol += ogeler[kes++].tutar;
  const pay = sol / butun;
  if (en * oran >= boy) {
    alanBol(ogeler.slice(0, kes), x, y, en * pay, boy, oran, sonuc);
    alanBol(ogeler.slice(kes), x + en * pay, y, en * (1 - pay), boy, oran, sonuc);
  } else {
    alanBol(ogeler.slice(0, kes), x, y, en, boy * pay, oran, sonuc);
    alanBol(ogeler.slice(kes), x, y + boy * pay, en, boy * (1 - pay), oran, sonuc);
  }
  return sonuc;
}

function alanHaritasi(kap, kategoriler) {
  const butun = toplam(kategoriler);
  if (!butun) { kap.replaceChildren(bosMesaj("Bu ay harcama yok.")); return; }
  const kutu = kap.getBoundingClientRect();
  const parcalar = alanBol(kategoriler, 0, 0, 100, 100, kutu.width / kutu.height || 2);
  kap.replaceChildren(...parcalar.map((p) => {
    const en = (p.en / 100) * kutu.width, boy = (p.boy / 100) * kutu.height;
    const boyut = en < 92 || boy < 74 ? (en < 34 || boy < 34 ? " minik" : " kucuk") : en > 240 && boy > 180 ? " buyuk" : boy < 122 ? " orta" : "";
    const parca = el("div", { sinif: `alan-parca r-${p.id}${boyut}` },
      ikon(p.id), el("strong", { metin: p.ad }), el("span", { metin: `${paraYuvarlak(p.tutar)}` }), el("b", { metin: `%${Math.round((p.tutar / butun) * 100)}` }));
    Object.assign(parca.style, { left: p.x + "%", top: p.y + "%", width: p.en + "%", height: p.boy + "%" });
    ipucuBagla(parca, () => `${p.ad}: ${para(p.tutar)} (%${((p.tutar / butun) * 100).toFixed(1).replace(".", ",")})`);
    return parca;
  }));
}
