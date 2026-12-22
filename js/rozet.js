/* Rozetler: verilerden hesaplanır, kazanılınca bir kez haber verilir */

const gecmisAylar = () => [...new Set(durum.islemler.map((i) => i.ay))].filter((ay) => ay <= buAy()).sort();
const enIyiSeri = () => Math.max(0, ...gecmisAylar().map(birikimSerisi));

// durum(): [şu anki değer, gereken değer]
const ROZETLER = [
  { id: "ilk-plan", ad: "İlk adım", simge: "liste", nasil: "Planına ilk ödemeni ekle", durum: () => [durum.planlar.length, 1] },
  { id: "kayit", ad: "Kuruş avcısı", simge: "fatura", nasil: "30 harcama kaydet", durum: () => [durum.islemler.filter((i) => i.tur === "harcama" && !i.planId && i.tarih <= bugun()).length, 30] },
  { id: "birikim", ad: "İlk birikim", simge: "birikim", nasil: "Bir hedefe para ayır", durum: () => [durum.islemler.filter((i) => i.tur === "birikim").length, 1] },
  { id: "seri3", ad: "Üçte üç", simge: "alev", nasil: "3 ay üst üste birikim yap", durum: () => [enIyiSeri(), 3] },
  { id: "tam-plan", ad: "Borcuna sadık", simge: "tik", nasil: "Bir ayın bütün ödemelerini yap (en az 3)", durum: () => [gecmisAylar().some((ay) => { const p = ayPlani(ay); return p.length >= 3 && p.every((s) => s.odeme); }) ? 1 : 0, 1] },
  { id: "tasarruf", ad: "Kemer sıkan", simge: "asagi", nasil: "Bir ayı önceki aydan az harcayarak bitir", durum: () => [gecmisAylar().some((ay) => { const once = toplam(ayHarcamalari(ayEkle(ay, -1))); return ay < buAy() && once > 0 && toplam(ayHarcamalari(ay)) < once; }) ? 1 : 0, 1] },
  { id: "on-bin", ad: "Beş haneli", simge: "cuzdan", nasil: "Hedeflerinde 10.000 ₺ biriktir", para: true, durum: () => [toplam(durum.hedefler, "biriken"), 1000000] },
  { id: "hedef", ad: "Hedefe varan", simge: "ucak", nasil: "Bir hedefini tamamla", durum: () => [durum.hedefler.filter((h) => h.biriken >= h.tutar).length, 1] },
  { id: "borcsuz", ad: "Borçsuz", simge: "borc", nasil: "Kart borçlarını sıfırla", durum: () => [kartlar().length > 0 && kartlar().every((k) => k.borc <= 0) && durum.islemler.some((i) => i.tur === "borc") ? 1 : 0, 1] },
  { id: "seri12", ad: "Koca yıl", simge: "kupa", nasil: "12 ay üst üste birikim yap", durum: () => [enIyiSeri(), 12] }
];

const kazanildi = (rozet) => { const [deger, gereken] = rozet.durum(); return deger >= gereken; };

function rozetKontrol() {
  const eski = durum.rozetler || [];
  const yeni = ROZETLER.filter((r) => !eski.includes(r.id) && kazanildi(r));
  if (!yeni.length) return;
  durum.rozetler = [...eski, ...yeni.map((r) => r.id)];
  kaydet();
  yeni.forEach((rozet, sira) => setTimeout(() => rozetGoster(rozet), 500 + sira * 3600));
}

function rozetGoster(rozet) {
  const kutu = el("div", { sinif: "rozet-haber", ozellik: { role: "status" } }, madalya(rozet, true),
    el("div", {}, el("small", { metin: "Yeni rozet kazandın" }), el("strong", { metin: rozet.ad })));
  (bul("dialog[open]") || document.body).append(kutu);
  setTimeout(() => kutu.remove(), 3500);
}

const madalya = (rozet, acik) => el("span", { sinif: "madalya" + (acik ? "" : " kilitli") }, ikon(rozet.simge));

function rozetleriCiz(kap) {
  const kazanilan = durum.rozetler || [];
  bul("#rozetSayisi").textContent = `${kazanilan.length} / ${ROZETLER.length}`;
  kap.replaceChildren(...ROZETLER.map((rozet) => {
    const acik = kazanilan.includes(rozet.id);
    const [deger, gereken] = rozet.durum();
    const yazi = rozet.para ? `${paraYuvarlak(deger)} / ${paraYuvarlak(gereken)}` : `${deger} / ${gereken}`;
    return el("li", { sinif: "rozet" }, madalya(rozet, acik), el("strong", { metin: rozet.ad }), el("small", { metin: rozet.nasil }),
      acik ? el("small", { sinif: "arti", metin: "Kazandın" }) : gereken > 1 && el("small", { metin: yazi }));
  }));
}
