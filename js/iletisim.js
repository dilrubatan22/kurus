/* İletişim sayfası: sık sorulan sorular (fetch) ve mesaj formu.
   Site statik olduğu için mesajlar bir sunucuya gitmez, bu tarayıcıda saklanır. */

const EPOSTA_KALIBI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EN_AZ_MESAJ = 10;

let sorular = [];

/* ---------- 1. Sık sorulan sorular ---------- */
async function sorulariGetir() {
  const yanit = await fetch("data/sorular.json");
  if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
  return yanit.json();
}

function soruKarti({ soru, cevap, simge, renk }) {
  return el("article", { sinif: "soru" }, ikon(simge, renk),
    el("div", {}, el("h3", { metin: soru }), el("p", { metin: cevap })));
}

function sorulariCiz() {
  const aranan = bul("#soruAra").value.trim().toLocaleLowerCase("tr");
  const bulunan = sorular.filter((s) => `${s.soru} ${s.cevap}`.toLocaleLowerCase("tr").includes(aranan));
  bul("#soruDurum").textContent = bulunan.length ? `${bulunan.length} soru` : "Aramana uyan soru yok. Mesaj formundan sorabilirsin.";
  bul("#sorular").replaceChildren(...bulunan.map(soruKarti));
}

async function sorulariYukle() {
  const durumYazisi = bul("#soruDurum");
  const yenidenDene = bul("#soruYenile");
  yenidenDene.hidden = true;
  durumYazisi.className = "soluk yukleniyor";
  durumYazisi.textContent = "Sorular yükleniyor…";
  try {
    sorular = await sorulariGetir();
    durumYazisi.className = "soluk";
    sorulariCiz();
  } catch (hata) {
    durumYazisi.className = "eksi";
    durumYazisi.textContent = location.protocol === "file:"
      ? "Sorular, dosyaya çift tıklayınca açılmaz. Siteyi VS Code Live Server ile aç."
      : `Sorular yüklenemedi (${hata.message}). Bağlantını kontrol et.`;
    yenidenDene.hidden = false;
  }
}

/* ---------- 2. Kayıtlı mesajlar ve taslak ---------- */
function depodanOku(anahtar, varsayilan) {
  try {
    return JSON.parse(localStorage.getItem(anahtar)) || varsayilan;
  } catch {
    return varsayilan;
  }
}

function mesajlariCiz() {
  const mesajlar = depodanOku(MESAJ_ANAHTARI, []);
  bul("#mesajBolumu").hidden = mesajlar.length === 0;
  bul("#mesajlar").replaceChildren(...mesajlar.map((mesaj) => el("li", { sinif: "satir" },
    ikon("konusma", "ulasim"),
    el("div", { sinif: "satir-metin" },
      el("strong", { metin: mesaj.konu }),
      el("small", { metin: `${gunAdi(mesaj.tarih)} · ${mesaj.ad} · ${mesaj.eposta}` }),
      el("p", { sinif: "mesaj-metni", metin: mesaj.mesaj })),
    el("button", {
      sinif: "sil", metin: "×", ozellik: { type: "button", "aria-label": `${mesaj.konu} mesajını sil` },
      tikla: () => {
        localStorage.setItem(MESAJ_ANAHTARI, JSON.stringify(mesajlar.filter((m) => m.id !== mesaj.id)));
        mesajlariCiz();
        bildir("Mesaj silindi");
      }
    }))));
}

/* ---------- 3. Form doğrulama ---------- */
function epostaHatasi(metin) {
  if (!metin.trim()) return "E-posta adresini yaz.";
  return EPOSTA_KALIBI.test(metin.trim()) ? "" : "Adresi ad@ornek.com gibi yaz.";
}

function mesajFormunuKur() {
  const form = bul("#mesajForm");
  const basari = bul("#mesajBasari");
  const kurallar = {
    ad: (metin) => metinHatasi(metin),
    eposta: epostaHatasi,
    konu: (metin) => (metin ? "" : "Bir konu seç."),
    mesaj: (metin) => metinHatasi(metin, EN_AZ_MESAJ)
  };
  const sayaciYaz = () => {
    bul("#mesajSayac").textContent = `${form.elements.mesaj.value.length} / ${form.elements.mesaj.maxLength} karakter`;
  };

  // Yarım kalan mesaj, sayfa kapansa da kaybolmaz
  Object.entries(depodanOku(TASLAK_ANAHTARI, {})).forEach(([ad, deger]) => {
    if (kurallar[ad]) form.elements[ad].value = deger;
  });
  sayaciYaz();

  form.addEventListener("input", (olay) => {
    localStorage.setItem(TASLAK_ANAHTARI, JSON.stringify(Object.fromEntries(new FormData(form))));
    basari.hidden = true;
    sayaciYaz();
    // Hatalı alan düzeltilirken uyarı kendiliğinden kalkar
    if (olay.target.getAttribute("aria-invalid") === "true") alanHatasi(olay.target, kurallar[olay.target.name](olay.target.value));
  });

  // Alandan çıkınca, yazılmış ama hatalı değer hemen gösterilir
  form.addEventListener("focusout", (olay) => {
    const kural = kurallar[olay.target.name];
    if (kural && olay.target.value) alanHatasi(olay.target, kural(olay.target.value));
  });

  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    const degerler = Object.fromEntries(new FormData(form));
    const hatalar = Object.fromEntries(Object.entries(kurallar).map(([ad, kural]) => [ad, kural(degerler[ad])]));
    if (!hatalariGoster(form, hatalar)) return;
    const mesaj = { id: yeniId(), tarih: bugun(), konu: degerler.konu, ad: degerler.ad.trim(), eposta: degerler.eposta.trim(), mesaj: degerler.mesaj.trim() };
    localStorage.setItem(MESAJ_ANAHTARI, JSON.stringify([mesaj, ...depodanOku(MESAJ_ANAHTARI, [])]));
    localStorage.removeItem(TASLAK_ANAHTARI);
    form.reset();
    sayaciYaz();
    basari.textContent = `Teşekkürler ${mesaj.ad}, mesajın kaydedildi.`;
    basari.hidden = false;
    mesajlariCiz();
    bildir("Mesajın kaydedildi");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bul("#soruAra").addEventListener("input", sorulariCiz);
  bul("#soruYenile").addEventListener("click", sorulariYukle);
  mesajFormunuKur();
  mesajlariCiz();
  sorulariYukle();
});
