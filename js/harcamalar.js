/* Harcamalar sayfası: arama, filtreleme ve silme */

function filtrele() {
  const aranan = bul("#ara").value.trim().toLocaleLowerCase("tr");
  const tur = bul("#turFiltre").value;
  const hesap = bul("#hesapFiltre").value;
  return ayIslemleri(seciliAy)
    .filter((i) => i.tarih <= bugun() || seciliAy > buAy())
    .filter((i) => !aranan || i.aciklama.toLocaleLowerCase("tr").includes(aranan))
    .filter((i) => tur === "hepsi" || (i.tur === "harcama" ? i.kategori === tur : i.tur === tur))
    .filter((i) => hesap === "hepsi" || (i.hesapId || "nakit") === hesap)
    .sort((a, b) => b.tarih.localeCompare(a.tarih));
}

function listeCiz() {
  const liste = filtrele();
  const harcanan = toplam(liste.filter((i) => i.tur === "harcama"));
  bul("#sonuc").textContent = `${liste.length} kayıt, toplam harcama ${para(harcanan)}`;
  const gunler = [...new Set(liste.map((i) => i.tarih))];
  bul("#liste").replaceChildren(...(liste.length
    ? gunler.map((gun) => {
        const kayitlar = liste.filter((i) => i.tarih === gun);
        const gunToplami = toplam(kayitlar.filter((i) => i.tur === "harcama"));
        const gunIsmi = new Date(gun + "T00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
        return el("section", { sinif: "gun" },
          el("h2", {}, el("span", { metin: gunIsmi }), gunToplami ? el("span", { metin: para(gunToplami) }) : null),
          el("ul", { sinif: "liste" }, ...kayitlar.map((i) => islemSatiri(i, true))));
      })
    : [bosMesaj(ayIslemleri(seciliAy).length ? "Bu filtrelere uyan kayıt yok." : "Bu ay için kayıt yok. “Harcama ekle” ile ilkini gir.")]));
}

sayfaCiz = () => {
  aySecici(bul("#aySec"), ayEkle(buAy(), 12));
  secenekDoldur(bul("#hesapFiltre"), [["hepsi", "Bütün kartlar"], ...durum.hesaplar.map((h) => [h.id, h.ad]), ["nakit", "Nakit"]], bul("#hesapFiltre").value);
  sayiAkit(bul("#gunlukToplam"), ayOzeti(seciliAy).gunluk);
  bul("#gunCubuklari").replaceChildren(gunCubuklari(seciliAy));
  listeCiz();
};

// Kategori listesi, ilk çizimden önce hazır olmalı
secenekDoldur(bul("#turFiltre"), [["hepsi", "Bütün kategoriler"], ...kategoriSecenekleri(), ["gelir", "Gelirler"], ["borc", "Kart borcu ödemeleri"], ["birikim", "Birikimler"]]);

document.addEventListener("DOMContentLoaded", () => {
  bul("#ara").addEventListener("input", listeCiz);
  bul("#turFiltre").addEventListener("change", listeCiz);
  bul("#hesapFiltre").addEventListener("change", listeCiz);
});
