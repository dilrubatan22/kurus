/* Ödeme takvimi: plan sayfasındaki "Takvim" görünümü */

let seciliGun = null;

// Ayın ödemeleri ve kredi kartı son ödeme günleri, tek listede
function takvimOlaylari(ay) {
  const odemeler = ayPlani(ay).map((s) => ({
    ad: s.plan.ad, tarih: s.tarih, tutar: s.tutar, simge: adIkonu(s.plan.ad, s.plan.kategori), renk: s.plan.kategori,
    odendi: Boolean(s.odeme), ode: () => planOdePenceresi(s, ay)
  }));
  const borclar = kartlar().filter((k) => donemBorcu(k) > 0 && sonOdemeTarihi(k).startsWith(ay)).map((k) => ({
    ad: `${k.ad} son ödeme`, tarih: sonOdemeTarihi(k), tutar: donemBorcu(k), simge: "borc", renk: "saglik",
    odendi: false, ode: () => borcOdePenceresi(k)
  }));
  return [...odemeler, ...borclar];
}

function takvimCiz() {
  const olaylar = takvimOlaylari(seciliAy);
  if (!seciliGun || !seciliGun.startsWith(seciliAy)) {
    const siradaki = olaylar.filter((o) => !o.odendi && o.tarih >= bugun()).sort((a, b) => a.tarih.localeCompare(b.tarih))[0];
    seciliGun = siradaki ? siradaki.tarih : seciliAy === buAy() ? bugun() : seciliAy + "-01";
  }
  const ilkGun = (new Date(seciliAy + "-01T00:00").getDay() + 6) % 7;   // pazartesi = 0
  const gunler = Array.from({ length: aydakiGun(seciliAy) }, (_, i) => aydaTarih(seciliAy, i + 1));
  bul("#takvimIzgara").replaceChildren(
    ...["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((ad) => el("span", { sinif: "takvim-bas", metin: ad, ozellik: { "aria-hidden": "true" } })),
    ...gunler.map((gun, i) => {
      const oGun = olaylar.filter((o) => o.tarih === gun);
      const kutu = el("button", {
        sinif: "takvim-gun" + (gun === bugun() ? " bugun" : "") + (oGun.length ? " dolu" : ""),
        ozellik: { type: "button", "aria-pressed": String(gun === seciliGun), "aria-label": `${gunAdi(gun)}, ${oGun.length ? oGun.map((o) => o.ad).join(", ") : "ödeme yok"}` },
        tikla: () => { seciliGun = gun; takvimCiz(); bul('.takvim-gun[aria-pressed="true"]').focus(); }
      }, el("span", { sinif: "takvim-no", metin: String(i + 1) }),
      el("span", { sinif: "takvim-ikonlar" }, ...oGun.slice(0, 3).map((o) => {
        const simge = ikon(o.odendi ? "tik" : o.simge, o.odendi ? "gelir" : o.renk);
        return simge;
      })));
      if (i === 0) kutu.style.gridColumnStart = ilkGun + 1;
      return kutu;
    }));
  const secilen = olaylar.filter((o) => o.tarih === seciliGun);
  bul("#takvimGunBaslik").textContent = gunAdi(seciliGun);
  bul("#takvimGun").replaceChildren(...(secilen.length
    ? secilen.map((o) => el("li", { sinif: "satir" }, ikon(o.simge, o.renk),
        el("div", { sinif: "satir-metin" }, el("strong", { metin: o.ad }), el("small", { metin: o.odendi ? "Ödendi" : kacGun(o.tarih) })),
        el("span", { sinif: "tutar", metin: para(o.tutar) }),
        !o.odendi && el("button", { sinif: "dugme kucuk", metin: "Öde", ozellik: { type: "button", "aria-label": `${o.ad} öde` }, tikla: o.ode })))
    : [el("li", {}, bosMesaj("Bu gün ödemen yok."))]));
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-gorunum]").forEach((dugme) => dugme.addEventListener("click", () => {
    const takvim = dugme.dataset.gorunum === "takvim";
    bul("#listeGorunum").hidden = takvim;
    bul("#takvimGorunum").hidden = !takvim;
    document.querySelectorAll("[data-gorunum]").forEach((d) => d.setAttribute("aria-pressed", String(d === dugme)));
  }));
});
