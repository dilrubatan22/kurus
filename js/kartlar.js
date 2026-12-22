/* Kartlar sayfası: banka hesapları, kredi kartları ve borç ödeme */

const KART_RENKLERI = [["mor", "Mor"], ["lacivert", "Lacivert"], ["yesil", "Yeşil"], ["bordo", "Bordo"], ["antrasit", "Antrasit"]];

function bilgiListesi(ciftler) {
  return el("dl", { sinif: "bilgi" }, ...ciftler.flatMap(([ad, deger]) => [el("dt", { metin: ad }), el("dd", { metin: deger })]));
}

function krediKarti(kart) {
  const donem = donemBorcu(kart);
  const kalan = kalanTaksitler(kart);
  const oran = kart.borc / kart.limit;
  const son = sonOdemeTarihi(kart);
  const bilgiler = [["Kullanılabilir limit", para(kart.limit - kart.borc)], ["Dönem borcu", para(donem)]];
  if (kalan) bilgiler.push(["Gelecek aylara kalan taksit", para(kalan)]);
  if (donem) bilgiler.push(["Asgari ödeme (yaklaşık)", para(asgariOdeme(kart))], ["Son ödeme günü", `${gunAdi(son)}, ${kacGun(son)}`]);
  const ode = el("button", { sinif: "dugme", metin: "Borcu öde", ozellik: { type: "button" }, tikla: () => borcOdePenceresi(kart) });
  ode.disabled = kart.borc <= 0;
  return el("article", { sinif: "kart-kutu" }, kartYuzu(kart),
    ilerleme(oran, "Kullanılan limit", oran > 0.8 ? "dolu" : ""),
    el("p", { sinif: "soluk kucuk-yazi", metin: `Limitinin %${Math.round(oran * 100)} kadarı dolu` }),
    bilgiListesi(bilgiler),
    el("div", { sinif: "kart-dugmeler" }, ode, duzenleDugmesi(kart)));
}

function bankaKarti(hesap) {
  const cikan = toplam(ayIslemleri(buAy()).filter((i) => i.hesapId === hesap.id && i.tur !== "gelir"));
  return el("article", { sinif: "kart-kutu" }, kartYuzu(hesap),
    bilgiListesi([["Bu ay çıkan para", para(cikan)]]),
    el("div", { sinif: "kart-dugmeler" }, duzenleDugmesi(hesap)));
}

const duzenleDugmesi = (hesap) => el("button", {
  sinif: "metin-dugme", metin: "Düzenle", ozellik: { type: "button", "aria-label": `${hesap.ad} düzenle` }, tikla: () => kartPenceresi(hesap.tur, hesap)
});

// Hem ekleme hem düzenleme için kullanılır
function kartPenceresi(tur, hesap) {
  const kredi = tur === "kredi";
  const yazi = (kurus) => (hesap ? para(kurus).replace(" ₺", "").replace("−", "-") : "");
  const eksiOku = (metin) => (/^\s*[-−]/.test(metin) ? -tutarOku(metin.replace(/[-−]/, "")) : tutarOku(metin));
  const ad = kredi ? "kredi kartı" : "banka hesabı";
  formPenceresi({
    baslik: hesap ? `${hesap.ad} bilgileri` : `Yeni ${ad}`,
    aciklama: "Kart numarası, şifre ya da CVV gerekmez. Tanımak için bir ad yeterli.",
    dugme: hesap ? "Kaydet" : "Ekle",
    alanlar: [
      { ad: "ad", etiket: kredi ? "Kartın adı" : "Hesabın adı", tur: "metin", deger: hesap ? hesap.ad : "", ozellik: { maxlength: 24, placeholder: kredi ? "Örneğin Market kartı" : "Örneğin Maaş hesabı" } },
      { ad: "son4", etiket: "Son 4 hane (istersen)", tur: "metin", deger: hesap ? hesap.son4 : "", ozellik: { maxlength: 4, inputmode: "numeric" } },
      ...(kredi ? [
        { ad: "limit", etiket: "Kart limiti", tur: "tutar", deger: yazi(hesap && hesap.limit) },
        { ad: "miktar", etiket: "Şu anki borcun", tur: "tutar", deger: hesap ? yazi(hesap.borc) : "0" },
        { ad: "sonOdeme", etiket: "Son ödeme günü (ayın kaçı?)", tur: "sayi", deger: hesap ? hesap.sonOdeme : 5, ozellik: { min: 1, max: 31 } }
      ] : [{ ad: "miktar", etiket: "Şu anki bakiyen", tur: "metin", deger: yazi(hesap && hesap.bakiye), ozellik: { placeholder: "Örneğin 12.500" } }]),
      { ad: "renk", etiket: "Renk", tur: "secim", secenekler: KART_RENKLERI, deger: hesap ? hesap.renk : (kredi ? "lacivert" : "mor") }
    ],
    dogrula: (d) => {
      const hatalar = { ad: metinHatasi(d.ad), miktar: tutarHatasi(kredi ? d.miktar : d.miktar.replace(/^\s*[-−]/, ""), true) };
      if (d.son4 && !/^\d{4}$/.test(d.son4)) hatalar.son4 = "4 rakam yaz ya da boş bırak.";
      if (kredi) {
        hatalar.limit = tutarHatasi(d.limit);
        hatalar.sonOdeme = gunHatasi(d.sonOdeme);
        if (!hatalar.limit && !hatalar.miktar && tutarOku(d.miktar) > tutarOku(d.limit)) hatalar.miktar = "Borç, kart limitinden büyük olamaz.";
      }
      return hatalar;
    },
    gonder: (d) => {
      const kayit = hesap || { id: yeniId(), tur };
      Object.assign(kayit, { ad: d.ad.trim(), son4: d.son4, renk: d.renk });
      if (kredi) {
        const borc = tutarOku(d.miktar);
        // Elle yapılan borç düzeltmesi, harcama kaydı olmayan (eski) borca yazılır
        kayit.devir = hesap ? Math.max(0, hesap.devir + borc - hesap.borc) : borc;
        Object.assign(kayit, { borc, limit: tutarOku(d.limit), sonOdeme: Number(d.sonOdeme) });
      } else {
        kayit.bakiye = eksiOku(d.miktar);
      }
      if (!hesap) durum.hesaplar.push(kayit);
      kaydet();
      bildir(hesap ? "Bilgiler güncellendi" : `${kayit.ad} eklendi`);
    }
  });
  if (!hesap) return;
  const pencere = bul("dialog.pencere");
  pencere.querySelector(".pencere-dugmeler").prepend(el("button", {
    sinif: "metin-dugme tehlike-metin", metin: "Sil", ozellik: { type: "button" },
    tikla: () => {
      pencere.close();
      onayPenceresi(`${hesap.ad} silinsin mi?`, "Kart listeden kalkar. Geçmiş harcamaların analizde kalır.", "Sil", () => {
        durum.hesaplar = durum.hesaplar.filter((h) => h !== hesap);
        kaydet();
        bildir(`${hesap.ad} silindi`);
      });
    }
  }));
}

sayfaCiz = () => {
  const paran = toplam(bankalar(), "bakiye");
  const borcun = toplam(kartlar(), "borc");
  bul("#kartOzet").replaceChildren(
    ...[["Hesaplarındaki para", paran, "cuzdan", "gelir"], ["Toplam kart borcun", borcun, "borc", "borc"], ["Borçlar düşünce", paran - borcun, "para", "abonelik"]].map(([ad, tutar, simge, renk]) =>
      el("div", {}, ikon(simge, renk), el("span", { metin: ad }), el("strong", { sinif: tutar < 0 ? "eksi" : "", metin: para(tutar) }))));
  bul("#krediler").replaceChildren(...(kartlar().length ? kartlar().map(krediKarti) : [bosMesaj("Henüz kredi kartı eklemedin. Limitini ve borcunu girince son ödeme gününü de takip edersin.")]));
  bul("#bankalar").replaceChildren(...(bankalar().length ? bankalar().map(bankaKarti) : [bosMesaj("Henüz banka hesabı eklemedin. Kart borcunu ödemek ve birikim yapmak için bir hesap gerekir.")]));
};

document.addEventListener("DOMContentLoaded", () => {
  bul("#krediEkle").addEventListener("click", () => kartPenceresi("kredi"));
  bul("#bankaEkle").addEventListener("click", () => kartPenceresi("banka"));
});
