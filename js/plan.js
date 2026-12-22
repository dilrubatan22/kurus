/* Plan sayfası: gelirden tek tek düşen ödeme listesi */

// Her grup, aynı adlı kategoriye yazılır
const ODEME_GRUPLARI = [
  { id: "ev", ad: "Ev", kalemler: ["Kira", "Aidat", "Ev sigortası", "Ev temizliği", "Mobilya taksiti"] },
  { id: "fatura", ad: "Fatura", kalemler: ["Elektrik", "Su", "Doğal gaz", "İnternet", "Telefon", "Televizyon"] },
  { id: "abonelik", ad: "Abonelik", kalemler: ["Dizi ve film", "Müzik", "Spor salonu", "Bulut depolama", "Oyun", "Yapay zekâ", "Alışveriş üyeliği", "Dergi ve gazete"] },
  { id: "ulasim", ad: "Ulaşım", kalemler: ["Ulaşım kartı", "Yakıt", "Otopark", "Servis", "Araç sigortası", "Araç bakımı"] },
  { id: "egitim", ad: "Eğitim", kalemler: ["Okul taksiti", "Yurt", "Kurs", "Dil eğitimi", "Kitap ve kırtasiye"] },
  { id: "saglik", ad: "Sağlık", kalemler: ["Sağlık sigortası", "İlaç", "Diş tedavisi", "Terapi", "Gözlük ve lens"] },
  { id: "kredi", ad: "Kredi", kalemler: ["İhtiyaç kredisi", "Konut kredisi", "Taşıt kredisi", "Öğrenim kredisi", "Elden borç"] },
  { id: "diger", ad: "Diğer", kalemler: ["Harçlık", "Evcil hayvan", "Çocuk bakımı", "Bağış", "Aileye destek"] }
];

let seciliGrup = "ev";
let yeniEklenen = null;

function defterSatiri({ ad, not, tutar, kalan, sinif = "", isaret = "−", bas, son, simge }) {
  return el("li", { sinif: "defter-satir " + sinif },
    el("div", { sinif: "defter-bas" }, bas),
    el("div", { sinif: "defter-ad" }, simge, el("div", { sinif: "satir-metin" }, el("strong", { metin: ad }), not && el("small", { metin: not }))),
    el("span", { sinif: "tutar", metin: `${isaret}${para(tutar)}` }),
    el("span", { sinif: "defter-kalan" + (kalan < 0 ? " eksi" : ""), metin: para(kalan) }),
    el("div", { sinif: "defter-son" }, son));
}

function planSatiri(satir, kalan) {
  const { plan, odeme, tutar, tarih } = satir;
  const gecikti = !odeme && gunFarki(tarih) < 0;
  const isaretKutusu = el("button", {
    sinif: "onay" + (odeme ? " dolu" : ""), metin: odeme ? "✓" : "",
    ozellik: { type: "button", "aria-pressed": String(Boolean(odeme)), "aria-label": `${plan.ad} ödendi` },
    tikla: () => {
      if (odeme) { planOdemeGeriAl(plan, seciliAy); bildir(`${plan.ad} ödemesi geri alındı`); yenile(); }
      else planOdePenceresi(satir, seciliAy);
    }
  });
  const durumNotu = odeme ? `${gunAdi(odeme.tarih)} ödendi, ${hesapAdi(odeme.hesapId)}` : `${gunAdi(tarih)}${gecikti ? ", günü geçti" : ""}`;
  return defterSatiri({
    ad: plan.ad, not: `${kategoriAdi(plan.kategori)} · ${durumNotu}`, tutar, kalan, bas: isaretKutusu, simge: ikon(adIkonu(plan.ad, plan.kategori), plan.kategori),
    sinif: (odeme ? "odendi " : "") + (gecikti ? "gecikti " : "") + (plan.id === yeniEklenen ? "yeni " : "") + (plan.id === sonOdenen ? "pop" : ""),
    son: el("button", { sinif: "metin-dugme", metin: "Düzenle", ozellik: { type: "button", "aria-label": `${plan.ad} düzenle` }, tikla: () => planDuzenle(plan) })
  });
}

function planDuzenle(plan) {
  formPenceresi({
    baslik: `${plan.ad} ödemesini düzenle`,
    aciklama: plan.bas < seciliAy ? `Değişiklik ${ayAdi(seciliAy)} ayından itibaren geçerli olur, geçmiş aylar değişmez.` : "",
    dugme: "Kaydet",
    alanlar: [
      { ad: "ad", etiket: "Ödeme adı", tur: "metin", deger: plan.ad, ozellik: { maxlength: 40 } },
      { ad: "tutar", etiket: "Tutar", tur: "tutar", deger: para(plan.tutar).replace(" ₺", "") },
      { ad: "kategori", etiket: "Kategori", tur: "secim", secenekler: kategoriSecenekleri(), deger: plan.kategori },
      { ad: "gun", etiket: "Ayın kaçında?", tur: "sayi", deger: plan.gun, ozellik: { min: 1, max: 31 } }
    ],
    dogrula: (d) => ({ ad: metinHatasi(d.ad), tutar: tutarHatasi(d.tutar), gun: gunHatasi(d.gun) }),
    gonder: (d) => {
      planGuncelle(plan, seciliAy, { ad: d.ad.trim(), tutar: tutarOku(d.tutar), kategori: d.kategori, gun: Number(d.gun) });
      bildir("Ödeme güncellendi");
    }
  });
  const pencere = bul("dialog.pencere");
  pencere.querySelector(".pencere-dugmeler").prepend(el("button", {
    sinif: "metin-dugme tehlike-metin", metin: "Listeden çıkar", ozellik: { type: "button" },
    tikla: () => { pencere.close(); planSil(plan, seciliAy); bildir(`${plan.ad} listeden çıkarıldı`); yenile(); }
  }));
}

function gelirDuzenle() {
  formPenceresi({
    baslik: "Aylık gelirin",
    aciklama: `${ayAdi(seciliAy)} ve sonraki aylar için geçerli olur.`,
    dugme: "Kaydet",
    alanlar: [{ ad: "gelir", etiket: "Gelir", tur: "tutar", deger: maas(seciliAy) ? para(maas(seciliAy)).replace(" ₺", "") : "" }],
    dogrula: (d) => ({ gelir: tutarHatasi(d.gelir) }),
    gonder: (d) => { durum.gelirler[seciliAy] = tutarOku(d.gelir); kaydet(); bildir("Gelirin güncellendi"); }
  });
}

// Maaş hesaba yatınca banka bakiyesi de artar
function maasDugmesi() {
  const yatan = maasYattiMi(seciliAy);
  if (seciliAy > buAy() || !maas(seciliAy) || (!yatan && bankalar().length === 0)) return null;
  return el("button", {
    sinif: "onay" + (yatan ? " dolu" : ""), metin: yatan ? "✓" : "",
    ozellik: { type: "button", "aria-pressed": String(Boolean(yatan)), "aria-label": "Gelir hesaba yattı" },
    tikla: () => {
      if (yatan) { islemSil(yatan.id); bildir("Gelir kaydı geri alındı"); yenile(); return; }
      formPenceresi({
        baslik: "Gelirin hesaba yattı mı?", dugme: "Bakiyeye ekle",
        alanlar: [{ ad: "hesap", etiket: "Hangi hesaba?", tur: "secim", secenekler: bankalar().map((h) => [h.id, h.ad]) }],
        dogrula: () => ({}),
        gonder: (d) => {
          const tarih = seciliAy === buAy() ? bugun() : aydaTarih(seciliAy, 1);
          islemEkle({ tur: "gelir", maas: true, tarih, aciklama: "Aylık gelir", tutar: maas(seciliAy), hesapId: d.hesap });
          kaydet();
          bildir(`${para(maas(seciliAy))} bakiyene eklendi`);
        }
      });
    }
  });
}

function defterCiz(ozet) {
  let kalan = ozet.maas;
  const satirlar = [defterSatiri({
    ad: "Aylık gelir", tutar: ozet.maas, kalan, isaret: "+", sinif: "gelir-satir", bas: maasDugmesi(), simge: ikon("gelir", "gelir"),
    not: maasYattiMi(seciliAy) ? "Hesaba yattı" : "",
    son: el("button", { sinif: "metin-dugme", metin: "Düzenle", ozellik: { type: "button", "aria-label": "Geliri düzenle" }, tikla: gelirDuzenle })
  })];
  if (ozet.ekGelir) {
    kalan += ozet.ekGelir;
    satirlar.push(defterSatiri({ ad: "Ek gelir", tutar: ozet.ekGelir, kalan, isaret: "+", sinif: "gelir-satir", simge: ikon("gelir", "gelir") }));
  }
  ozet.plan.forEach((satir) => {
    kalan -= satir.tutar;
    satirlar.push(planSatiri(satir, kalan));
  });
  [
    ["Günlük harcamalar", "Listede olmayan bütün harcamaların", ozet.gunluk, "market"],
    ["Birikime ayrılan", "Hedeflerine eklediğin para", ozet.birikim, "birikim"],
    ["Eski kart borcu", "Kartı eklemeden önceki borcundan ödediğin", ozet.eskiBorc, "borc"]
  ].filter(([, , tutar]) => tutar > 0).forEach(([ad, not, tutar, simge]) => {
    kalan -= tutar;
    satirlar.push(defterSatiri({ ad, not, tutar, kalan, sinif: "toplu", simge: ikon(simge, simge) }));
  });
  bul("#defter").replaceChildren(...satirlar);
}

function abonelikNotu(ozet) {
  const abonelikler = ozet.plan.filter((s) => s.plan.kategori === "abonelik");
  const aylik = toplam(abonelikler);
  bul("#abonelikNot").textContent = abonelikler.length
    ? `${abonelikler.length} aboneliğin ayda ${para(aylik)} tutuyor. Bu, yılda ${para(aylik * 12)} demek.`
    : "";
}

/* ---------- Ödeme seçici: önce grup, sonra ödeme ---------- */
function kalemSec(ad) {
  const form = bul("#planForm");
  form.elements.ad.value = ad;
  form.elements.kategori.value = seciliGrup;
  alanHatasi(form.elements.ad, "");
  seciciCiz();
  (ad ? form.elements.tutar : form.elements.ad).focus();
}

function seciciCiz() {
  const secilen = bul("#planForm").elements.ad.value;
  const ekliler = ayPlani(seciliAy).map((s) => s.plan.ad);
  bul("#odemeGruplari").replaceChildren(...ODEME_GRUPLARI.map((grup) => el("button", {
    sinif: "grup", ozellik: { type: "button", "aria-pressed": String(grup.id === seciliGrup), "data-grup": grup.id }
  }, ikon(grup.id, grup.id), grup.ad)));
  const { kalemler } = ODEME_GRUPLARI.find((g) => g.id === seciliGrup);
  bul("#hazirKalemler").replaceChildren(
    ...kalemler.map((ad) => {
      const ekli = ekliler.includes(ad);
      return el("button", {
        sinif: "kalem", ozellik: { type: "button", "aria-pressed": String(ad === secilen) }, tikla: () => kalemSec(ad)
      }, ikon(adIkonu(ad, seciliGrup), seciliGrup), el("span", { metin: ad }), ekli && el("small", { metin: "listede" }));
    }),
    el("button", { sinif: "kalem kendin", ozellik: { type: "button" }, tikla: () => kalemSec("") }, ikon("kalem"), el("span", { metin: "Kendin yaz" })));
}

sayfaCiz = () => {
  aySecici(bul("#aySec"), ayEkle(buAy(), 12));
  const ozet = ayOzeti(seciliAy);
  sayiAkit(bul("#planKalan"), ozet.kalan, ozet.gelir);
  bul("#planKalan").classList.toggle("eksi", ozet.kalan < 0);
  bul("#planBekleyen").textContent = ozet.planBekleyen > 0
    ? `${para(ozet.planBekleyen)} tutarında ödemen henüz yapılmadı, ama kalandan şimdiden düşüldü.`
    : ozet.plan.length ? "Listendeki bütün ödemeler yapıldı." : "Listene ilk ödemeni ekle, gelirinden nasıl düştüğünü gör.";
  const odenen = ozet.plan.filter((s) => s.odeme).length;
  bul("#planHalka").replaceChildren(halka(ozet.plan.length ? odenen / ozet.plan.length : 0,
    el("b", { metin: `${odenen} / ${ozet.plan.length}` }), el("span", { metin: "ödeme yapıldı" })));
  bul("#planEriyen").replaceChildren(eriyenCubuk(ozet));
  defterCiz(ozet);
  abonelikNotu(ozet);
  seciciCiz();
  takvimCiz();
  yeniEklenen = null;
  sonOdenen = null;
};

document.addEventListener("DOMContentLoaded", () => {
  const form = bul("#planForm");
  secenekDoldur(form.elements.kategori, kategoriSecenekleri(), "ev");
  bul("#odemeGruplari").addEventListener("click", (olay) => {
    const dugme = olay.target.closest("[data-grup]");
    if (!dugme) return;
    seciliGrup = dugme.dataset.grup;
    form.elements.kategori.value = seciliGrup;
    seciciCiz();
    bul(`[data-grup="${seciliGrup}"]`).focus();
  });
  // Kullanıcı yazarken hata mesajı kalkar
  form.addEventListener("input", (olay) => {
    if (olay.target.closest(".hatali")) alanHatasi(olay.target, "");
    if (olay.target.name === "ad") seciciCiz();
  });
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!hatalariGoster(form, { ad: metinHatasi(d.ad), tutar: tutarHatasi(d.tutar), gun: gunHatasi(d.gun) })) return;
    const plan = {
      id: yeniId(), ad: d.ad.trim(), tutar: tutarOku(d.tutar), kategori: d.kategori, gun: Number(d.gun),
      bas: seciliAy, bit: d.tekrar === "her" ? null : ayEkle(seciliAy, Number(d.tekrar) - 1)
    };
    durum.planlar.push(plan);
    kaydet();
    yeniEklenen = plan.id;
    form.elements.ad.value = "";
    form.elements.tutar.value = "";
    yenile();
    bildir(`${plan.ad} eklendi, kalan ${para(ayOzeti(seciliAy).kalan)}`);
    form.elements.ad.focus();
  });
});
