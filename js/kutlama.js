/* =========================================================
   kutlama.js: ay sonu kutlaması.
   Ayın son günü ya da yeni ayın ilk açılışında bir kez kendiliğinden çıkar.
   Ana sayfadaki "Ay özetimi göster" düğmesiyle istenen an açılabilir.
   ========================================================= */

function kutlamaBilgileri(ay, ozet) {
  const bilgiler = [];
  if (ozet.birikim > 0 && ozet.kalan > 0) bilgiler.push(["cuzdan", `Üstüne ${para(ozet.kalan)} de harcamadan kaldı.`]);
  if (ozet.kalan < 0) bilgiler.push(["asagi", `Harcamaların gelirini ${para(-ozet.kalan)} aştı.`]);
  const onceki = birikimToplami(ayEkle(ay, -1));
  if (ozet.birikim > 0 && onceki > 0 && ozet.birikim !== onceki) {
    const fark = ozet.birikim - onceki;
    bilgiler.push([fark > 0 ? "yukari" : "asagi", `${ayAdi(ayEkle(ay, -1), false)} ayından ${para(Math.abs(fark))} ${fark > 0 ? "fazla" : "az"}.`]);
  }
  const seri = birikimSerisi(ay);
  if (seri > 1) bilgiler.push(["alev", `${seri} aydır üst üste birikim yapıyorsun.`]);
  if (ozet.birikim > 0 && ozet.gelir > 0) bilgiler.push(["birikim", `Gelirinin %${Math.round((ozet.birikim / ozet.gelir) * 100)} kadarını kenara koydun.`]);
  return bilgiler;
}

function kutlamaAc(ay) {
  const ozet = ayOzeti(ay);
  const ayBitti = ay < buAy() || bugun() === aydaTarih(ay, 31);
  const sevinc = ozet.kalan >= 0 && ozet.birikim + ozet.kalan > 0;
  const tutar = ozet.birikim || Math.max(0, ozet.kalan);
  const ne = ozet.birikim ? "birikim yaptın" : "harcamadan kaldı";
  const isim = durum.ad && !durum.ornek ? `, ${durum.ad}` : "";

  const sayi = el("p", { sinif: "kutlama-sayi" });
  const pencere = el("dialog", { sinif: "kutlama" + (sevinc ? " sevinc" : ""), ozellik: { "aria-labelledby": "kutlamaBaslik" } },
    el("div", { sinif: "kutlama-ic" },
      el("img", { sinif: "kutlama-para", ozellik: { src: "img/logo.svg", alt: "", width: 120, height: 120 } }),
      el("h2", { metin: sevinc ? `Tebrikler${isim}!` : `${ayAdi(ay, false)} ayı özetin`, ozellik: { id: "kutlamaBaslik" } }),
      el("p", { sinif: "kutlama-alt", metin: `${ayAdi(ay, false)} ayında ${ayBitti ? "" : "şu ana kadar "}`.trim() }),
      sayi,
      el("p", { sinif: "kutlama-ne", metin: ne }),
      el("ul", { sinif: "kutlama-bilgi" }, ...kutlamaBilgileri(ay, ozet).map(([simge, metin]) => el("li", {}, ikon(simge), el("span", { metin })))),
      el("div", { sinif: "kutlama-dugmeler" },
        el("button", { sinif: "dugme altin", metin: sevinc ? "Harika" : "Tamam", ozellik: { type: "button" }, tikla: () => pencere.close() }),
        ay === buAy() && ozet.kalan > 0 && el("a", { metin: "Kalanı bir hedefe ekle", ozellik: { href: "hedefler.html" } }))));
  pencere.addEventListener("close", () => pencere.remove());
  document.body.append(pencere);
  pencere.showModal();
  sayiAkit(sayi, tutar);
  if (sevinc) {
    paraYagmuru(45, pencere);
    setTimeout(() => { if (pencere.open) paraYagmuru(30, pencere); }, 1500);
  }
}

// Kutlanacak ay: bugün ayın son günüyse bu ay, değilse biten önceki ay
function kutlamaKontrol() {
  if (!kurulduMu()) return;
  const sonGun = bugun() === aydaTarih(buAy(), 31);
  const ay = sonGun ? buAy() : ayEkle(buAy(), -1);
  if ((durum.kutlanan || "") >= ay || ayIslemleri(ay).length === 0) return;
  durum.kutlanan = ay;
  kaydet();
  kutlamaAc(ay);
}

document.addEventListener("DOMContentLoaded", () => {
  bul("#kutlamaDugme").addEventListener("click", () => kutlamaAc(buAy()));
  kutlamaKontrol();
});
