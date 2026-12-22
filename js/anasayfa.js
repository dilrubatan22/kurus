/* Ana sayfa: ilk kurulum ekranı ve "Bu ay" özeti */

function kalanPaneli(ay) {
  const ozet = ayOzeti(ay);
  const gun = bugunOzeti();
  const gereken = buAyGereken();
  bul("#kalanBaslik").textContent = gun.kalan < 0 ? "Bugünkü hakkını aştın" : "Bugün harcayabileceğin";
  sayiAkit(bul("#bugunTutar"), Math.abs(gun.kalan), Math.max(gun.hak * 3, 100000));
  bul("#kalanPanel").classList.toggle("eksi", gun.kalan < 0 || ozet.kalan < 0);
  bul("#kalanTutar").textContent = para(ozet.kalan);

  const notlar = [];
  if (ozet.kalan < 0) notlar.push("Bu ayki ödemelerin gelirini aştı.");
  else if (gun.hak === 0) notlar.push("Hedeflerine yetişmek için bugün harcama yapmaman gerekiyor.");
  else if (gun.harcanan > 0) notlar.push(`Bugün ${para(gun.harcanan)} harcadın.`);
  if (gun.kalan < 0 && gun.yarin !== null) notlar.push(`Yarından itibaren günde ${paraYuvarlak(gun.yarin)} harcayabilirsin.`);
  if (gereken > 0 && gun.hak > 0) notlar.push(`Hedeflerine ayıracağın ${paraYuvarlak(gereken)} bu hesabın dışında tutuldu.`);
  bul("#kalanNot").textContent = notlar.join(" ");
  const oran = ozet.gelir ? ozet.kalan / ozet.gelir : 0;
  bul("#kalanHalka").replaceChildren(halka(oran,
    el("img", { ozellik: { src: "img/logo.svg", alt: "" } }),
    el("b", { metin: `%${Math.max(0, Math.round(oran * 100))}` }), el("span", { metin: "gelirinden kalan" })));
  bul("#eriyen").replaceChildren(eriyenCubuk(ozet));
}

function siradakiler(ay) {
  const planlar = ayOzeti(ay).plan.filter((s) => !s.odeme).map((s) => ({
    ad: s.plan.ad, tarih: s.tarih, tutar: s.tutar, ikon: adIkonu(s.plan.ad, s.plan.kategori), renk: s.plan.kategori,
    dugme: "Öde", tikla: () => planOdePenceresi(s, ay)
  }));
  const borclar = kartlar().filter((k) => donemBorcu(k) > 0).map((k) => ({
    ad: `${k.ad} borcu`, tarih: sonOdemeTarihi(k), tutar: donemBorcu(k), ikon: "borc", renk: "borc",
    dugme: "Öde", tikla: () => borcOdePenceresi(k)
  }));
  const hepsi = [...planlar, ...borclar].sort((a, b) => a.tarih.localeCompare(b.tarih));
  bul("#siradakiler").replaceChildren(...(hepsi.length
    ? hepsi.slice(0, 6).map(bilet)
    : [el("li", {}, bosMesaj("Bu ay bekleyen ödemen yok.", ["Plana ödeme ekle", "plan.html"]))]));
}

function sonHarcamalar() {
  const son = durum.islemler
    .filter((i) => i.tarih <= bugun() && i.tur !== "borc")
    .sort((a, b) => b.tarih.localeCompare(a.tarih))
    .slice(0, 5);
  bul("#sonlar").replaceChildren(...(son.length
    ? son.map((i) => islemSatiri(i))
    : [el("li", {}, bosMesaj("Henüz harcama yok. Yukarıdaki “Harcama ekle” ile ilkini gir."))]));
}

function cuzdanCiz() {
  const secilen = [...kartlar(), ...bankalar()].slice(0, 3);
  bul("#cuzdan").replaceChildren(secilen.length
    ? el("a", { sinif: "kart-yigini", ozellik: { href: "kartlar.html", "aria-label": "Kartlarını aç" } }, ...secilen.map(kartYuzu))
    : bosMesaj("Cüzdanın boş.", ["İlk kartını ekle", "kartlar.html"]));
}

function hedefOzetleri() {
  bul("#hedefOzet").replaceChildren(...(durum.hedefler.length
    ? durum.hedefler.slice(0, 3).map((h) => el("article", { sinif: "hedef-mini" },
        kumbara(h.biriken / h.tutar, adIkonu(h.ad, "birikim"), h.id),
        el("b", { metin: `%${Math.floor((h.biriken / h.tutar) * 100)}` }),
        el("h3", { metin: h.ad }),
        el("small", { metin: `${paraYuvarlak(h.biriken)} birikti` })))
    : [bosMesaj("Birikim hedefin yok.", ["İlk hedefini koy", "hedefler.html"])]));
}

sayfaCiz = () => {
  const hazir = kurulduMu();
  bul("#karsilama").hidden = hazir;
  bul("#ozet").hidden = !hazir;
  bul("#harcamaDugme").hidden = !hazir;
  bul("#sesDugme").hidden = !hazir;
  if (!hazir) return;
  kalanPaneli(buAy());
  alsamCiz();
  cuzdanCiz();
  siradakiler(buAy());
  sonHarcamalar();
  hedefOzetleri();
};

/* ---------- İlk kurulum ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const form = bul("#kurulumForm");
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    const { ad, gelir } = Object.fromEntries(new FormData(form));
    if (!hatalariGoster(form, { ad: metinHatasi(ad), gelir: tutarHatasi(gelir) })) return;
    durum.ad = ad.trim();
    durum.gelirler[buAy()] = tutarOku(gelir);
    kaydet();
    location.href = "plan.html";
  });

  const dugme = bul("#ornekDugme");
  const mesaj = bul("#ornekMesaj");
  dugme.addEventListener("click", async () => {
    dugme.disabled = true;
    mesaj.className = "yukleniyor";
    mesaj.textContent = "Örnek veriler yükleniyor…";
    try {
      await ornekVeriYukle();
      mesaj.textContent = "";
      yenile();
      scrollTo(0, 0);
    } catch (hata) {
      mesaj.className = "hata";
      mesaj.textContent = location.protocol === "file:"
        ? "Örnek veriler, dosyaya çift tıklayınca açılmaz. VS Code Live Server ile aç ya da kendi gelirini yazarak başla."
        : `Örnek veriler yüklenemedi (${hata.message}). Bağlantını kontrol edip yeniden dene.`;
    } finally {
      dugme.disabled = false;
    }
  });
});
