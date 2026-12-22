/* =========================================================
   depo.js: verinin saklanması ve bütün hesaplamalar.
   Bu dosya ekrana hiçbir şey yazmaz.
   Tutarlar KURUŞ cinsinden tam sayı olarak tutulur; böylece
   0,1 + 0,2 gibi ondalık hataları hiç oluşmaz.
   ========================================================= */

const DEPO_ANAHTARI = "kurus-durum";
const MESAJ_ANAHTARI = "kurus-mesajlar";   // İletişim sayfasındaki mesajlar
const TASLAK_ANAHTARI = "kurus-taslak";    // yarım kalan mesaj

const KATEGORILER = [
  { id: "ev", ad: "Kira ve ev" },
  { id: "fatura", ad: "Faturalar" },
  { id: "market", ad: "Market" },
  { id: "yemek", ad: "Yeme içme" },
  { id: "ulasim", ad: "Ulaşım" },
  { id: "abonelik", ad: "Abonelikler" },
  { id: "saglik", ad: "Sağlık" },
  { id: "giyim", ad: "Giyim" },
  { id: "eglence", ad: "Eğlence" },
  { id: "egitim", ad: "Eğitim" },
  { id: "kisisel", ad: "Kişisel bakım" },
  { id: "kredi", ad: "Kredi ve borç" },
  { id: "diger", ad: "Diğer" }
];

/* ---------- 1. Durum ---------- */
function bosDurum() {
  return {
    ornek: false,     // örnek verilerle mi açıldı?
    ad: "",
    gelirler: {},     // { "2026-12": kuruş }. Yazılmayan ay, önceki ayın gelirini kullanır.
    hesaplar: [],     // banka hesapları (bakiye) ve kredi kartları (borc, limit)
    planlar: [],      // her ay tekrar eden veya tek aylık ödemeler
    islemler: [],     // harcama, gelir, borc (kart ödemesi), birikim
    hedefler: []
  };
}

let durum = durumOku();

function durumOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(DEPO_ANAHTARI));
    return kayit ? { ...bosDurum(), ...kayit } : bosDurum();
  } catch {
    return bosDurum();
  }
}

function kaydet() {
  try {
    localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(durum));
    return true;
  } catch {
    return false;
  }
}

function kurulduMu() {
  return Object.keys(durum.gelirler).length > 0;
}

function yeniId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- 2. Tarih yardımcıları (ay = "2026-12") ---------- */
function tarihMetni(tarih) {
  const iki = (sayi) => String(sayi).padStart(2, "0");
  return `${tarih.getFullYear()}-${iki(tarih.getMonth() + 1)}-${iki(tarih.getDate())}`;
}

function bugun() { return tarihMetni(new Date()); }
function buAy() { return bugun().slice(0, 7); }

function ayEkle(ay, fark) {
  const [yil, no] = ay.split("-").map(Number);
  return tarihMetni(new Date(yil, no - 1 + fark, 1)).slice(0, 7);
}

function aydakiGun(ay) {
  const [yil, no] = ay.split("-").map(Number);
  return new Date(yil, no, 0).getDate();
}

// 31'inde ödenen bir fatura şubatta ayın son gününe kayar
function aydaTarih(ay, gun) {
  return `${ay}-${String(Math.min(gun, aydakiGun(ay))).padStart(2, "0")}`;
}

function gunFarki(tarih) {
  return Math.round((new Date(tarih + "T00:00") - new Date(bugun() + "T00:00")) / 86400000);
}

/* ---------- 3. Tutar okuma: "20 bin", "1.250,50", "1250.5" ---------- */
function tutarOku(metin) {
  let sade = String(metin).toLocaleLowerCase("tr").replace(/₺|tl|lira|\s/g, "");
  let carpan = 1;
  if (sade.endsWith("bin")) {
    carpan = 1000;
    sade = sade.slice(0, -3) || "1";
  }
  if (sade.includes(",")) {
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d+$/.test(sade)) return NaN;
    sade = sade.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(sade)) {
    sade = sade.replace(/\./g, "");
  }
  if (!/^\d+(\.\d+)?$/.test(sade)) return NaN;
  return Math.round(Number(sade) * carpan * 100);
}

/* ---------- 4. Sorgular ---------- */
const hesapBul = (id) => durum.hesaplar.find((h) => h.id === id);
const hedefBul = (id) => durum.hedefler.find((h) => h.id === id);
const kategoriAdi = (id) => (KATEGORILER.find((k) => k.id === id) || { ad: "Diğer" }).ad;
const bankalar = () => durum.hesaplar.filter((h) => h.tur === "banka");
const kartlar = () => durum.hesaplar.filter((h) => h.tur === "kredi");
const toplam = (liste, alan = "tutar") => liste.reduce((t, oge) => t + oge[alan], 0);
const ayIslemleri = (ay) => durum.islemler.filter((i) => i.ay === ay);

function hesapAdi(id) {
  if (!id) return "Nakit";
  const hesap = hesapBul(id);
  return hesap ? hesap.ad : "Silinmiş kart";
}

// O ay için gelir girilmediyse en yakın önceki ayın geliri geçerlidir
function maas(ay) {
  const onceki = Object.keys(durum.gelirler).filter((a) => a <= ay).sort().pop();
  return onceki ? durum.gelirler[onceki] : 0;
}

function maasYattiMi(ay) {
  return ayIslemleri(ay).find((i) => i.tur === "gelir" && i.maas);
}

// Ayın ödeme listesi, güne göre sıralı. Ödenen satır gerçek ödeme tutarını gösterir.
function ayPlani(ay) {
  return durum.planlar
    .filter((p) => p.bas <= ay && (!p.bit || p.bit >= ay))
    .map((plan) => {
      const odeme = durum.islemler.find((i) => i.planId === plan.id && i.ay === ay);
      return { plan, odeme, tutar: odeme ? odeme.tutar : plan.tutar, tarih: aydaTarih(ay, plan.gun) };
    })
    .sort((a, b) => a.tarih.localeCompare(b.tarih) || b.tutar - a.tutar);
}

/* Uygulamanın kalbi: gelirden sırayla düşerek kalanı bulur.
   - Kartla harcama, harcandığı gün düşülür. Kart borcu ödenince
     aynı para ikinci kez düşülmez.
   - Sadece kart eklenirken girilen eski borç (devir) ödendikçe düşülür. */
function ayOzeti(ay) {
  const islemler = ayIslemleri(ay);
  const plan = ayPlani(ay);
  const ekGelir = toplam(islemler.filter((i) => i.tur === "gelir" && !i.maas));
  const ozet = {
    maas: maas(ay),
    ekGelir,
    gelir: maas(ay) + ekGelir,
    plan,
    planToplam: toplam(plan),
    planBekleyen: toplam(plan.filter((satir) => !satir.odeme)),
    gunluk: toplam(islemler.filter((i) => i.tur === "harcama" && !i.planId)),
    birikim: toplam(islemler.filter((i) => i.tur === "birikim")),
    eskiBorc: toplam(islemler.filter((i) => i.tur === "borc"), "devirPayi")
  };
  ozet.kalan = ozet.gelir - ozet.planToplam - ozet.gunluk - ozet.birikim - ozet.eskiBorc;
  return ozet;
}

const ayHarcamalari = (ay) => ayIslemleri(ay).filter((i) => i.tur === "harcama");

function kategoriToplamlari(islemler) {
  const sonuc = {};
  islemler.forEach((i) => { sonuc[i.kategori] = (sonuc[i.kategori] || 0) + i.tutar; });
  return sonuc;
}

/* Birikim hedefleri */
const birikimToplami = (ay) => toplam(ayIslemleri(ay).filter((i) => i.tur === "birikim"));

// Bu ay dahil, geriye doğru kaç ay üst üste birikim yapıldı?
function birikimSerisi(ay) {
  let seri = 0;
  while (birikimToplami(ayEkle(ay, -seri)) > 0) seri++;
  return seri;
}

function ayFarki(ay) {
  const [y1, a1] = buAy().split("-").map(Number);
  const [y2, a2] = ay.split("-").map(Number);
  return (y2 - y1) * 12 + (a2 - a1);
}

function buAyAyrilan(hedef) {
  return toplam(ayIslemleri(buAy()).filter((i) => i.tur === "birikim" && i.hedefId === hedef.id));
}

// Hedefe zamanında ulaşmak için, bu ay dahil, ayda ayrılması gereken tutar
function hedefPayi(hedef) {
  return Math.ceil((hedef.tutar - hedef.biriken + buAyAyrilan(hedef)) / Math.max(1, ayFarki(hedef.tarih) + 1));
}

// Bütün hedefler için bu ay daha ayrılması gereken tutar
function buAyGereken() {
  return toplam(durum.hedefler.filter((h) => h.biriken < h.tutar)
    .map((h) => ({ tutar: Math.min(h.tutar - h.biriken, Math.max(0, hedefPayi(h) - buAyAyrilan(h))) })));
}

/* Günlük harcama hakkı: kalandan önce hedeflerin payı ayrılır, sonra ayın kalan günlerine bölünür */
const gunlukHak = (kalan, gunSayisi) => Math.max(0, Math.floor((kalan - buAyGereken()) / gunSayisi));

function bugunOzeti() {
  const kalanGun = aydakiGun(buAy()) - Number(bugun().slice(8)) + 1;
  const kalan = ayOzeti(buAy()).kalan;
  const harcanan = toplam(ayHarcamalari(buAy()).filter((i) => i.tarih === bugun() && !i.planId));
  const hak = gunlukHak(kalan + harcanan, kalanGun);   // bugün hiç harcamasaydın
  return { hak, harcanan, kalan: hak - harcanan, yarin: kalanGun > 1 ? gunlukHak(kalan, kalanGun - 1) : null };
}

/* ---------- 5. Kredi kartı hesapları ---------- */
// Gelecek aylara kalan taksitler bu ayın borcuna girmez
function kalanTaksitler(kart) {
  return toplam(durum.islemler.filter((i) => i.hesapId === kart.id && i.tur === "harcama" && i.taksit && i.ay > buAy()));
}

function donemBorcu(kart) {
  return Math.max(0, kart.borc - kalanTaksitler(kart));
}

// BDDK'nın 19.11.2026 tarihli kararı: limiti 100 bin TL'ye kadar olan kartta %20,
// 200 bin TL'ye kadar %30, üzerinde %40
function asgariOran(kart) {
  if (kart.limit <= 100000 * 100) return 0.2;
  if (kart.limit <= 200000 * 100) return 0.3;
  return 0.4;
}

function asgariOdeme(kart) {
  return Math.ceil(donemBorcu(kart) * asgariOran(kart));
}

function sonOdemeTarihi(kart) {
  const buAyki = aydaTarih(buAy(), kart.sonOdeme);
  return buAyki >= bugun() ? buAyki : aydaTarih(ayEkle(buAy(), 1), kart.sonOdeme);
}

/* ---------- 6. İşlem ekleme ve geri alma ---------- */
// yon = 1 işlemi uygular, yon = -1 aynı işlemi geri alır
function etkiUygula(islem, yon) {
  const hesap = hesapBul(islem.hesapId);
  const tutar = islem.tutar * yon;
  if (hesap) {
    if (hesap.tur === "kredi") hesap.borc += tutar;
    else hesap.bakiye += islem.tur === "gelir" ? tutar : -tutar;
  }
  if (islem.tur === "borc") {
    const kart = hesapBul(islem.kartId);
    if (kart) {
      kart.borc -= tutar;
      kart.devir -= islem.devirPayi * yon;
    }
  }
  if (islem.tur === "birikim") {
    const hedef = hedefBul(islem.hedefId);
    if (hedef) hedef.biriken += tutar;
  }
}

function islemEkle(bilgi) {
  const islem = { id: yeniId(), ay: bilgi.tarih.slice(0, 7), ...bilgi };
  etkiUygula(islem, 1);
  durum.islemler.push(islem);
  return islem;
}

// Taksitli bir alışverişin herhangi bir taksiti silinirse tamamı silinir
function islemSil(id) {
  const secilen = durum.islemler.find((i) => i.id === id);
  if (!secilen) return;
  const silinecek = secilen.taksit
    ? durum.islemler.filter((i) => i.taksit && i.taksit.grup === secilen.taksit.grup)
    : [secilen];
  silinecek.forEach((i) => etkiUygula(i, -1));
  durum.islemler = durum.islemler.filter((i) => !silinecek.includes(i));
  kaydet();
}

// Tutarı taksitlere böler; bölünmeyen kuruşlar ilk taksite eklenir
function harcamaEkle(bilgi, taksitSayisi = 1) {
  if (taksitSayisi <= 1) {
    islemEkle({ tur: "harcama", ...bilgi });
  } else {
    const grup = yeniId();
    const parca = Math.floor(bilgi.tutar / taksitSayisi);
    const artan = bilgi.tutar - parca * taksitSayisi;
    const gun = Number(bilgi.tarih.slice(8));
    for (let no = 1; no <= taksitSayisi; no++) {
      islemEkle({
        tur: "harcama",
        ...bilgi,
        tutar: parca + (no === 1 ? artan : 0),
        tarih: aydaTarih(ayEkle(bilgi.tarih.slice(0, 7), no - 1), gun),
        taksit: { no, sayi: taksitSayisi, grup }
      });
    }
  }
  kaydet();
}

function kartBorcuOde(kart, bankaId, tutar) {
  islemEkle({
    tur: "borc", tarih: bugun(), aciklama: `${kart.ad} borç ödemesi`,
    tutar, hesapId: bankaId, kartId: kart.id, devirPayi: Math.min(tutar, kart.devir)
  });
  kaydet();
}

function birikimEkle(hedef, bankaId, tutar) {
  islemEkle({ tur: "birikim", tarih: bugun(), aciklama: hedef.ad, tutar, hesapId: bankaId, hedefId: hedef.id });
  kaydet();
}

/* ---------- 7. Ödeme planı ---------- */
function planOde(plan, ay, hesapId, tutar) {
  // Geçmiş ya da gelecek bir ayın ödemesi o ayın kendi gününe yazılır
  const tarih = ay === buAy() ? bugun() : aydaTarih(ay, plan.gun);
  islemEkle({ tur: "harcama", tarih, aciklama: plan.ad, kategori: plan.kategori, tutar, hesapId, planId: plan.id });
  kaydet();
}

function planOdemeGeriAl(plan, ay) {
  const odeme = durum.islemler.find((i) => i.planId === plan.id && i.ay === ay);
  if (odeme) islemSil(odeme.id);
}

// Değişiklik seçilen aydan itibaren geçerlidir, geçmiş aylar olduğu gibi kalır
function planGuncelle(plan, ay, yeni) {
  if (plan.bas === ay) {
    Object.assign(plan, yeni);
  } else {
    const yeniPlan = { ...plan, ...yeni, id: yeniId(), bas: ay };
    durum.islemler.forEach((i) => {
      if (i.planId === plan.id && i.ay >= ay) i.planId = yeniPlan.id;
    });
    plan.bit = ayEkle(ay, -1);
    durum.planlar.push(yeniPlan);
  }
  kaydet();
}

function planSil(plan, ay) {
  // Yapılmış ödemeler kaybolmasın: plandan ayrılıp normal harcama olurlar
  durum.islemler.forEach((i) => {
    if (i.planId === plan.id && i.ay >= ay) delete i.planId;
  });
  if (plan.bas >= ay) durum.planlar = durum.planlar.filter((p) => p !== plan);
  else plan.bit = ayEkle(ay, -1);
  kaydet();
}

/* ---------- 8. Örnek veri (fetch + async/await) ---------- */
// Dosyadaki tarihler "kaç ay önce" diye yazılı; açıldığı güne göre gerçek tarihe çevrilir
async function ornekVeriYukle() {
  const yanit = await fetch("data/data.json");
  if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
  const veri = await yanit.json();
  const yeni = { ...bosDurum(), ornek: true, kutlanan: ayEkle(buAy(), -1), ad: veri.ad, hesaplar: veri.hesaplar };
  const simdi = buAy();
  veri.gelirler.forEach((g) => { yeni.gelirler[ayEkle(simdi, -g.ayOnce)] = g.tutar; });
  yeni.planlar = veri.planlar.map(({ ayOnce, bitAyOnce, ...p }) => ({
    ...p,
    bas: ayEkle(simdi, -ayOnce),
    bit: bitAyOnce === undefined ? null : ayEkle(simdi, -bitAyOnce)
  }));
  yeni.islemler = veri.islemler
    .map(({ ayOnce, gun, ...i }, sira) => {
      const ay = ayEkle(simdi, -ayOnce);
      return { id: "o" + sira, ay, tarih: aydaTarih(ay, gun), ...i };
    })
    .filter((i) => i.tarih <= bugun() || i.taksit);
  yeni.hedefler = veri.hedefler.map(({ aySonra, ...h }) => ({ ...h, tarih: ayEkle(simdi, aySonra) }));
  durum = yeni;
  durum.rozetler = ROZETLER.filter(kazanildi).map((r) => r.id);   // eski kazanımlar için haber çıkmasın
  kaydet();
}
