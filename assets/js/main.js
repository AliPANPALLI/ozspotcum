// İşletme bilgileri: sadece burayı değiştirmeniz yeterli.
// phone: aranacak numara, örn. "0532 123 45 67". whatsapp: aynı numara ya da farklıysa o numara.
// Boş bırakılan bilgi sitede görünmez; WhatsApp yoksa "Bize yazın" düğmeleri Instagram'a gider.
const SITE = {
  phone: "0554 397 66 94",
  whatsapp: "0554 397 66 94",
  hours: "",
  instagram: "https://www.instagram.com/spotcum_akhisar/"
};

document.documentElement.classList.remove("no-js");

const digits = (value) => {
  let d = value.replace(/\D/g, "");
  if (d.startsWith("0")) d = "90" + d.slice(1);
  else if (d.length === 10) d = "90" + d;
  return d;
};

// Telefon
document.querySelectorAll("[data-phone-text]").forEach((link) => {
  if (!SITE.phone) return;
  link.textContent = SITE.phone;
  link.href = "tel:+" + digits(SITE.phone);
});
if (!SITE.phone) document.querySelectorAll("[data-phone-wrap]").forEach((el) => el.remove());

// Çalışma saatleri
const hours = document.querySelector("[data-hours]");
if (hours && SITE.hours) hours.textContent = SITE.hours;
else document.querySelectorAll("[data-hours-wrap]").forEach((el) => el.remove());

// WhatsApp düğmeleri
const waNumber = digits(SITE.whatsapp || "");
const waLink = (text) => waNumber ? `https://wa.me/${waNumber}${text ? "?text=" + encodeURIComponent(text) : ""}` : SITE.instagram;
document.querySelectorAll("[data-wa]").forEach((link) => {
  link.href = waLink(link.dataset.waText || "Merhaba, web siteniz üzerinden yazıyorum.");
});

// "Hemen arayın" düğmeleri: telefon yoksa İletişim sayfasına gider
document.querySelectorAll("[data-call]").forEach((link) => {
  if (SITE.phone) link.href = "tel:+" + digits(SITE.phone);
  else link.href = "iletisim.html";
});

// Menü
const navToggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".menu");
if (navToggle && menu) {
  const setOpen = (open) => {
    menu.classList.toggle("show", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    navToggle.textContent = open ? "×" : "☰";
  };
  navToggle.addEventListener("click", () => setOpen(!menu.classList.contains("show")));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

// Kaydırınca görünme
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
}

// Yıl
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// İletişim formu: mesajı WhatsApp'a hazırlar. Numara yoksa metni kopyalayıp Instagram'ı açar.
const form = document.querySelector("#contactForm");
if (form) {
  const note = form.querySelector("[data-form-note]");
  if (!waNumber && note) note.textContent = "Mesajınız kopyalanır ve Instagram sayfamız açılır; mesaj olarak yapıştırıp gönderebilirsiniz.";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = form.name.value.trim();
    const message = form.message.value.trim();
    if (!name || !message) {
      if (note) note.textContent = "Lütfen adınızı ve mesajınızı yazın.";
      (name ? form.message : form.name).focus();
      return;
    }
    const text = `Merhaba, web siteniz üzerinden yazıyorum.\nAd soyad: ${name}\nTelefon: ${form.phone.value.trim() || "-"}\nKonu: ${form.topic.value}\nMesaj: ${message}`;
    if (waNumber) {
      window.open(waLink(text), "_blank", "noopener");
      return;
    }
    try { await navigator.clipboard.writeText(text); } catch { /* kopyalanamazsa yine de Instagram açılır */ }
    window.open(SITE.instagram, "_blank", "noopener");
  });
}
