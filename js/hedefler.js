/* Hedefler sayfası: birikim hedefleri ve aylık ne kadar ayırmak gerektiği */

function hedefDurumu(hedef) {
  if (hedef.biriken >= hedef.tutar) return "Hedefine ulaştın.";
  if (ayFarki(hedef.tarih) < 0) return `Hedef tarihi geçti, ${para(hedef.tutar - hedef.biriken)} eksiğin var.`;
  const ayrilan = buAyAyrilan(hedef);
  const gereken = hedefPayi(hedef);
  if (ayrilan >= gereken) return `Bu ayın payını ayırdın: ${para(ayrilan)}.`;
  return `Yetişmek için ayda ${paraYuvarlak(gereken)} ayır. ${ayrilan ? `Bu ay ${para(ayrilan)} ayırdın.` : "Bu ay henüz para ayırmadın."}`;
}

function paraEklePenceresi(hedef) {
  if (bankalar().length === 0) {
    bildir("Önce Kartlar sayfasından bir banka hesabı ekle");
    return;
  }
  const pay = Math.max(0, hedefPayi(hedef) - buAyAyrilan(hedef)) || hedefPayi(hedef);
  const oneri = Math.min(pay, hedef.tutar - hedef.biriken);
  formPenceresi({
    baslik: `${hedef.ad} için para ayır`,
    aciklama: `Bu ay kalan paran ${para(ayOzeti(buAy()).kalan)}. Ayırdığın tutar buradan düşer.`,
    dugme: "Hedefe ekle",
    alanlar: [
      { ad: "tutar", etiket: "Tutar", tur: "tutar", deger: para(Math.ceil(oneri / 100) * 100).replace(" ₺", "") },
      { ad: "hesap", etiket: "Hangi hesaptan?", tur: "secim", secenekler: bankalar().map((h) => [h.id, `${h.ad} (${para(h.bakiye)})`]) }
    ],
    dogrula: (d) => {
      const hatalar = { tutar: tutarHatasi(d.tutar) };
      const hesap = hesapBul(d.hesap);
      if (!hatalar.tutar && tutarOku(d.tutar) > hesap.bakiye) hatalar.hesap = `Bu hesapta ${para(hesap.bakiye)} var.`;
      return hatalar;
    },
    gonder: (d) => {
      birikimEkle(hedef, d.hesap, tutarOku(d.tutar));
      paraYagmuru(hedef.biriken >= hedef.tutar ? 40 : 8);
      bildir(hedef.biriken >= hedef.tutar ? `${hedef.ad} hedefine ulaştın` : `${para(tutarOku(d.tutar))} eklendi`);
    }
  });
}

function hedefKarti(hedef) {
  const oran = hedef.biriken / hedef.tutar;
  const bitti = oran >= 1;
  return el("article", { sinif: "hedef-kart" + (bitti ? " bitti" : "") },
    kumbara(oran, adIkonu(hedef.ad, "birikim"), hedef.id),
    el("span", { sinif: "hedef-yuzde", metin: `%${Math.floor(oran * 100)}` }),
    el("h2", { metin: hedef.ad }),
    el("p", {}, el("strong", { metin: para(hedef.biriken) }), ` / ${para(hedef.tutar)}, ${ayAdi(hedef.tarih)}`),
    el("p", { sinif: "soluk", metin: hedefDurumu(hedef) }),
    el("div", { sinif: "kart-dugmeler" },
      !bitti && el("button", { sinif: "dugme", metin: "Para ayır", ozellik: { type: "button", "aria-label": `${hedef.ad} için para ayır` }, tikla: () => paraEklePenceresi(hedef) }),
      el("button", {
        sinif: "metin-dugme", metin: "Hedefi sil", ozellik: { type: "button", "aria-label": `${hedef.ad} hedefini sil` },
        tikla: () => onayPenceresi(`${hedef.ad} silinsin mi?`, "Hedef listeden kalkar. Ayırdığın paralar harcama geçmişinde birikim olarak görünmeye devam eder.", "Sil", () => {
          durum.hedefler = durum.hedefler.filter((h) => h !== hedef);
          kaydet();
          bildir("Hedef silindi");
        })
      })));
}

sayfaCiz = () => {
  const kalan = ayOzeti(buAy()).kalan;
  const gereken = buAyGereken();
  const biriken = toplam(durum.hedefler, "biriken");
  sayiAkit(bul("#hedefToplam"), biriken);
  bul("#buyukKumbara").replaceChildren(kumbara(biriken / Math.max(1, toplam(durum.hedefler)), "birikim", "toplam"));
  bul("#hedefOzet").textContent = durum.hedefler.length === 0 ? "İlk hedefini koy, kumbaran dolmaya başlasın." : (gereken === 0
    ? "Bu ay için ayırman gereken başka para yok."
    : gereken <= kalan
      ? `Hedeflerine yetişmek için bu ay ${paraYuvarlak(gereken)} daha ayırman gerekiyor, kalan ${para(kalan)} buna yetiyor.`
      : `Hedeflerine yetişmek için bu ay ${paraYuvarlak(gereken)} daha gerekiyor, ama elinde ${para(kalan)} kaldı. Bir hedefin tarihini ileri almayı düşünebilirsin.`);
  bul("#hedefler").replaceChildren(...(durum.hedefler.length ? durum.hedefler.map(hedefKarti) : [bosMesaj("Henüz hedefin yok. Tatil, bilgisayar ya da acil durum parası olabilir.")]));
  rozetleriCiz(bul("#rozetler"));
};

document.addEventListener("DOMContentLoaded", () => {
  const form = bul("#hedefForm");
  secenekDoldur(form.elements.tarih, Array.from({ length: 60 }, (_, n) => ayEkle(buAy(), n + 1)).map((ay) => [ay, ayAdi(ay)]), ayEkle(buAy(), 6));
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const hatalar = { ad: metinHatasi(d.ad), tutar: tutarHatasi(d.tutar), biriken: tutarHatasi(d.biriken, true) };
    if (!hatalar.tutar && !hatalar.biriken && tutarOku(d.biriken) >= tutarOku(d.tutar)) hatalar.biriken = "Biriken para hedeften küçük olmalı.";
    if (!hatalariGoster(form, hatalar)) return;
    durum.hedefler.push({ id: yeniId(), ad: d.ad.trim(), tutar: tutarOku(d.tutar), biriken: tutarOku(d.biriken), tarih: d.tarih });
    kaydet();
    form.reset();
    form.elements.tarih.value = ayEkle(buAy(), 6);
    yenile();
    bildir(`${d.ad.trim()} hedefi eklendi`);
  });
});
