/* =========================================================
   grafik.js: kütüphanesiz grafikler (HTML + SVG).
   ========================================================= */

/* ---------- 1. Eriyen gelir çubuğu ---------- */
function eriyenCubuk(ozet) {
  const parcalar = [
    ["Aylık ödemeler", ozet.planToplam, "s1"],
    ["Günlük harcama", ozet.gunluk, "s2"],
    ["Birikim", ozet.birikim, "s3"],
    ["Eski kart borcu", ozet.eskiBorc, "s4"]
  ].filter(([, tutar]) => tutar > 0);
  const butun = Math.max(ozet.gelir, ozet.gelir - ozet.kalan, 1);
  const cubuk = el("div", { sinif: "eriyen", ozellik: { "aria-hidden": "true" } });
  const aciklama = el("ul", { sinif: "lejant" });
  parcalar.forEach(([ad, tutar, renk]) => {
    const parca = el("span", { sinif: renk });
    buyut(parca, "width", (tutar / butun) * 100, "eriyen-" + renk);
    ipucuBagla(parca, () => `${ad}: ${para(tutar)} (gelire oranı %${Math.round((tutar / Math.max(ozet.gelir, 1)) * 100)})`);
    cubuk.append(parca);
    aciklama.append(el("li", {}, el("i", { sinif: renk }), ad + " ", el("b", { metin: paraYuvarlak(tutar) })));
  });
  return el("div", { sinif: "eriyen-kap" }, cubuk, aciklama);
}

/* ---------- 2. İpucu kutusu ---------- */
function ipucuKutusu() {
  let kutu = bul(".ipucu");
  if (!kutu) {
    kutu = el("div", { sinif: "ipucu", ozellik: { "aria-hidden": "true" } });
    document.body.append(kutu);
  }
  return kutu;
}

function ipucuGoster(metin, x, y) {
  const kutu = ipucuKutusu();
  kutu.textContent = metin;
  kutu.classList.add("acik");
  const yari = kutu.offsetWidth / 2;
  kutu.style.left = Math.min(Math.max(x, yari + 8), document.documentElement.clientWidth - yari - 8) + "px";
  kutu.style.top = Math.max(y - kutu.offsetHeight - 12, 8) + "px";
}

const ipucuGizle = () => ipucuKutusu().classList.remove("acik");

function ipucuBagla(oge, metinUret) {
  oge.addEventListener("pointermove", (olay) => ipucuGoster(metinUret(), olay.clientX, olay.clientY));
  oge.addEventListener("pointerleave", ipucuGizle);
}

/* ---------- 3. Aylık sütunlar (tıklanınca o aya geçer) ---------- */
function aySutunlari(aylar, secili, sec) {
  const enBuyuk = Math.max(...aylar.map((a) => a.tutar), 1);
  return el("div", { sinif: "sutunlar" }, ...aylar.map(({ ay, tutar }) => {
    const cubuk = el("span", { sinif: "sutun-cubuk" });
    buyut(cubuk, "height", (tutar / enBuyuk) * 100, "ay-" + ay);
    const dugme = el("button", {
      sinif: "sutun" + (ay === secili ? " secili" : ""),
      ozellik: { type: "button", "aria-label": `${ayAdi(ay)}: ${para(tutar)}`, "aria-pressed": String(ay === secili) },
      tikla: () => { ipucuGizle(); sec(ay); }
    },
    el("span", { sinif: "sutun-deger", metin: tutar ? tamBicimi.format(Math.round(tutar / 100)) : "0" }),
    el("span", { sinif: "sutun-alan" }, cubuk),
    el("span", { sinif: "sutun-ay", metin: kisaAy(ay) }));
    ipucuBagla(dugme, () => `${ayAdi(ay)}: ${para(tutar)}`);
    return dugme;
  }));
}

/* ---------- 4. Gün gün biriken harcama (iki ay üst üste) ---------- */
// seriler: [{ ad, sinif, noktalar: [kuruş, kuruş, ...] }], dizin 0 = ayın 1'i
function birikenCizgi(seriler) {
  // Telefonda çizim alanı dar tutulur ki yazılar okunur kalsın
  const G = innerWidth < 640 ? 340 : 560, Y = 250, sol = 58, sag = 12, ust = 14, alt = 28;
  const gunSayisi = Math.max(...seriler.map((s) => s.noktalar.length), 2);
  const enBuyuk = Math.max(...seriler.flatMap((s) => s.noktalar), 1);
  const kaba = 10 ** Math.floor(Math.log10(enBuyuk / 3));
  const adim = [1, 2, 2.5, 5, 10].map((k) => k * kaba).find((a) => enBuyuk / a <= 4);
  const tavan = Math.ceil(enBuyuk / adim) * adim;
  const x = (gun) => sol + ((gun - 1) / (gunSayisi - 1)) * (G - sol - sag);
  const y = (tutar) => Y - alt - (tutar / tavan) * (Y - ust - alt);

  const svg = svgEl("svg", { viewBox: `0 0 ${G} ${Y}`, class: "cizgi-grafik", role: "img",
    "aria-label": seriler.map((s) => `${s.ad}: ${para(s.noktalar.at(-1) || 0)}`).join(", ") });
  const yazi = (px, py, metin, hiza) => {
    const t = svgEl("text", { x: px, y: py, "text-anchor": hiza });
    t.textContent = metin;
    return t;
  };
  for (let deger = 0; deger <= tavan + 1; deger += adim) {
    svg.append(svgEl("line", { x1: sol, x2: G - sag, y1: y(deger), y2: y(deger), class: "izgara" }),
      yazi(sol - 8, y(deger) + 4, deger >= 100000 ? tamBicimi.format(deger / 100000) + " bin" : tamBicimi.format(deger / 100), "end"));
  }
  [1, 10, 20, gunSayisi].forEach((gun) => svg.append(yazi(x(gun), Y - 6, gun, gun === 1 ? "start" : gun === gunSayisi ? "end" : "middle")));

  const imlec = svgEl("line", { y1: ust, y2: Y - alt, class: "imlec", visibility: "hidden" });
  svg.append(imlec);
  seriler.forEach((seri) => {
    const yol = seri.noktalar.map((t, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)} ${y(t).toFixed(1)}`).join("");
    svg.append(svgEl("path", { d: yol, class: "cizgi " + seri.sinif, pathLength: 1 }));
    if (seri.noktalar.length) {
      svg.append(svgEl("circle", { cx: x(seri.noktalar.length), cy: y(seri.noktalar.at(-1)), r: 5, class: "uc " + seri.sinif }));
    }
  });

  svg.addEventListener("pointermove", (olay) => {
    const kutu = svg.getBoundingClientRect();
    const oran = ((olay.clientX - kutu.left) / kutu.width) * G;
    const gun = Math.min(gunSayisi, Math.max(1, Math.round(1 + ((oran - sol) / (G - sol - sag)) * (gunSayisi - 1))));
    imlec.setAttribute("x1", x(gun));
    imlec.setAttribute("x2", x(gun));
    imlec.setAttribute("visibility", "visible");
    const satirlar = seriler.filter((s) => s.noktalar[gun - 1] !== undefined).map((s) => `${s.ad}: ${para(s.noktalar[gun - 1])}`);
    ipucuGoster([`Ayın ${gun}. günü`, ...satirlar].join("\n"), olay.clientX, kutu.top + 30);
  });
  svg.addEventListener("pointerleave", () => { imlec.setAttribute("visibility", "hidden"); ipucuGizle(); });

  return el("div", {}, el("ul", { sinif: "lejant" },
    ...seriler.map((s) => el("li", {}, el("i", { sinif: s.sinif }), s.ad))), svg);
}

/* ---------- 5. İlerleme çubuğu ---------- */
function ilerleme(oran, etiket, ekSinif = "") {
  const yuzde = Math.min(100, Math.max(0, Math.round(oran * 100)));
  const dolgu = el("span");
  buyut(dolgu, "width", yuzde, "ilerleme-" + etiket);
  return el("div", { sinif: "ilerleme " + ekSinif, ozellik: { role: "progressbar", "aria-valuenow": yuzde, "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": etiket } }, dolgu);
}
