/* Ödeme pencereleri: listedeki bir ödeme ve kredi kartı borcu (birkaç sayfada ortak) */

let sonOdenen = null;   // plan listesinde onay işareti canlansın diye

function planOdePenceresi(satir, ay) {
  formPenceresi({
    baslik: `${satir.plan.ad} ödemesi`,
    dugme: "Ödendi olarak kaydet",
    alanlar: [
      { ad: "tutar", etiket: "Ödenen tutar", tur: "tutar", deger: para(satir.tutar).replace(" ₺", ""), ipucu: "Fatura farklı geldiyse gerçek tutarı yaz." },
      { ad: "hesap", etiket: "Nereden ödedin?", tur: "secim", secenekler: hesapSecenekleri(), deger: satir.plan.hesapId }
    ],
    dogrula: (d) => {
      const hatalar = { tutar: tutarHatasi(d.tutar) };
      const kart = hesapBul(d.hesap);
      if (!hatalar.tutar && kart && kart.tur === "kredi" && kart.borc + tutarOku(d.tutar) > kart.limit) {
        hatalar.hesap = "Bu kartın kullanılabilir limiti yetmiyor.";
      }
      return hatalar;
    },
    gonder: (d) => {
      sonOdenen = satir.plan.id;
      planOde(satir.plan, ay, d.hesap, tutarOku(d.tutar));
      bildir(`${satir.plan.ad} ödendi`);
    }
  });
}

function borcOdePenceresi(kart) {
  const donem = donemBorcu(kart);
  const asgari = asgariOdeme(kart);
  if (bankalar().length === 0) {
    bildir("Önce ödemenin yapılacağı banka hesabını ekle");
    return;
  }
  const secenekler = [["tam", `Dönem borcunun tamamı: ${para(donem)}`], ["asgari", `Asgari tutar (yaklaşık): ${para(asgari)}`], ["baska", "Başka bir tutar"]];
  const tutarSec = (d) => ({ tam: donem, asgari }[d.secim] ?? tutarOku(d.tutar));
  formPenceresi({
    baslik: `${kart.ad} borcunu öde`,
    aciklama: "Bu bir takip kaydıdır, bankandan gerçek para çıkmaz.",
    dugme: "Ödemeyi kaydet",
    alanlar: [
      { ad: "secim", etiket: "Ne kadar?", tur: "secim", secenekler: donem > 0 ? secenekler : secenekler.slice(2) },
      { ad: "tutar", etiket: "Tutar", tur: "tutar" },
      { ad: "hesap", etiket: "Hangi hesaptan?", tur: "secim", secenekler: bankalar().map((h) => [h.id, `${h.ad} (${para(h.bakiye)})`]) }
    ],
    hazir: (form) => {
      const goster = () => { form.elements.tutar.closest(".alan").hidden = form.elements.secim.value !== "baska"; };
      form.elements.secim.addEventListener("change", goster);
      goster();
    },
    dogrula: (d) => {
      const hatalar = { tutar: d.secim === "baska" ? tutarHatasi(d.tutar) : "" };
      if (hatalar.tutar) return hatalar;
      const tutar = tutarSec(d);
      const hesap = hesapBul(d.hesap);
      if (tutar > kart.borc) hatalar.tutar = `Kartın toplam borcu ${para(kart.borc)}, daha fazlası ödenemez.`;
      else if (tutar > hesap.bakiye) hatalar.hesap = `Bu hesapta ${para(hesap.bakiye)} var, ${para(tutar)} için yetmiyor.`;
      return hatalar;
    },
    gonder: (d) => {
      const tutar = tutarSec(d);
      kartBorcuOde(kart, d.hesap, tutar);
      bildir(kart.borc > 0 ? `${para(tutar)} ödendi, kalan borç ${para(kart.borc)}` : `${kart.ad} borcu bitti`);
    }
  });
}
