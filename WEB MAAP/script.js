/* =========================================================================
   Permintaan Maaf untuk Bebe — script.js
   Semua interaksi ada di sini. Untuk mengganti foto, cukup edit array
   `memories` di bagian 1.
   ========================================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* -------------------------------------------------------------------------
   1. DATA GALERI POTRET
   Tambah / ganti foto cukup di array ini (urutan = urutan tampil):
     - src      : path atau URL foto, misal "images/foto-potret-7.jpeg"
     - caption  : satu kalimat singkat di bawah foto
     - alt      : deskripsi foto untuk pembaca layar (opsional)
     - position : titik fokus crop potret (opsional, default "center top")
   Kalau file belum ada / gagal dimuat, kartu otomatis menampilkan
   placeholder lembut, bukan ikon gambar rusak.
   ------------------------------------------------------------------------- */
const memories = [
  {
    src: "images/foto-potret-1.jpeg",
    alt: "Potret Bebe dengan senyum lembut",
    caption: "Senyum kamu yang selalu bikin aku tenang",
  },
  {
    src: "images/foto-potret-2.jpeg",
    alt: "Potret Bebe saat jalan sore",
    caption: "Sore-sore bareng kamu, nggak perlu ke mana-mana",
    // Foto ini landscape, jadi fokusnya digeser ke tengah.
    position: "center 45%",
  },
  {
    src: "images/foto-potret-3.jpeg",
    alt: "Potret Bebe dengan tawa lepas",
    caption: "Ketawa kamu yang paling aku suka",
  },
  {
    src: "images/foto-potret-4.jpeg",
    alt: "Potret Bebe dengan latar lembut",
    caption: "Momen kecil yang aku simpan baik-baik",
  },
  {
    src: "images/foto-potret-5.jpeg",
    alt: "Potret Bebe dengan cahaya hangat",
    caption: "Di hari yang biasa pun, kamu tetap favoritku",
  },
  {
    src: "images/foto-potret-6.jpeg",
    alt: "Potret Bebe saat malam",
    caption: "Malam-malam panjang, cerita nggak ada habisnya",
  },
];

/* -------------------------------------------------------------------------
   2. Teks balasan untuk tombol ajakan
   ------------------------------------------------------------------------- */
const replies = {
  forgive:
    "Makasih, Bebe. Beneran, makasih banyak. Aku nggak bakal nyia-nyiain kepercayaan kamu, dan aku bakal usaha biar kamu nggak nyesel maafin aku. Aku sayang kamu, hari ini, besok, dan seterusnya. 🤍",
  time:
    "Nggak apa-apa, Bebe. Aku ngerti kok. Ambil semua waktu yang kamu butuh, aku nggak mau maksa. Aku tetap di sini, dan sambil nunggu aku bakal belajar jadi lebih baik. Peluk dari jauh dulu ya. 🤍",
};

const failedImages = new Set();
let lastFocused = null;

/* -------------------------------------------------------------------------
   3. Helper kecil
   ------------------------------------------------------------------------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/* -------------------------------------------------------------------------
   4. Kartu janji: hanya satu yang terbuka dalam satu waktu
   ------------------------------------------------------------------------- */
function initPromiseCards() {
  const triggers = $$(".pcard__trigger");
  if (!triggers.length) return;

  const panels = triggers.map((trigger) =>
    document.getElementById(trigger.getAttribute("aria-controls"))
  );

  triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";

      triggers.forEach((other, otherIndex) => {
        const shouldOpen = other === trigger && willOpen;
        other.setAttribute("aria-expanded", String(shouldOpen));
        other.closest(".pcard")?.setAttribute("data-open", String(shouldOpen));
        if (panels[otherIndex]) panels[otherIndex].hidden = !shouldOpen;
      });
    });
  });
}

/* -------------------------------------------------------------------------
   5. Balasan tombol + hati melayang
   ------------------------------------------------------------------------- */
function spawnHearts(layer, amount = 9) {
  if (!layer || reduceMotion) return;

  for (let i = 0; i < amount; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-pop";
    heart.textContent = Math.random() > 0.5 ? "♡" : "♥";
    heart.setAttribute("aria-hidden", "true");
    heart.style.left = `${8 + Math.random() * 84}%`;
    heart.style.fontSize = `${0.75 + Math.random() * 0.85}rem`;
    heart.style.animationDelay = `${Math.random() * 380}ms`;
    heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
    layer.append(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }
}

function initReplies() {
  const forgiveButton = $("#forgive-button");
  const timeButton = $("#time-button");
  const replyBox = $("#response-message");
  if (!forgiveButton || !timeButton || !replyBox) return;

  const heartLayer = $(".ask__hearts");

  const showReply = (kind) => {
    replyBox.textContent = replies[kind];
    replyBox.classList.remove("is-fresh");
    // Memicu ulang animasi walau teksnya sama.
    void replyBox.offsetWidth;
    replyBox.classList.add("is-fresh");

    forgiveButton.classList.toggle("is-chosen", kind === "forgive");
    timeButton.classList.toggle("is-chosen", kind === "time");

    if (kind === "forgive") spawnHearts(heartLayer);
  };

  forgiveButton.addEventListener("click", () => showReply("forgive"));
  timeButton.addEventListener("click", () => showReply("time"));
}

/* -------------------------------------------------------------------------
   6. Galeri foto
   Setiap item di `memories` jadi satu polaroid. Kalau gambar gagal dimuat,
   frame menampilkan placeholder lembut (bukan ikon gambar rusak).
   ------------------------------------------------------------------------- */
function buildPlaceholder() {
  const placeholder = document.createElement("span");
  placeholder.className = "polaroid__fallback";
  placeholder.setAttribute("aria-hidden", "true");

  const heart = document.createElement("span");
  heart.className = "polaroid__heart";
  heart.textContent = "♡";

  const note = document.createElement("span");
  note.textContent = "fotonya menyusul ya";

  placeholder.append(heart, note);
  return placeholder;
}

function initGallery() {
  const grid = $("#gallery-grid");
  if (!grid) return;

  const fragment = document.createDocumentFragment();

  memories.forEach((item, index) => {
    const figure = document.createElement("figure");
    // Kelas `reveal` dipakai ulang supaya polaroid muncul halus saat discroll.
    figure.className = "polaroid reveal";
    figure.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "polaroid__open";
    button.dataset.index = String(index);
    button.setAttribute(
      "aria-label",
      `Buka foto${item.caption ? `: ${item.caption}` : ""}`
    );

    const frame = document.createElement("span");
    frame.className = "polaroid__frame";

    const placeholder = buildPlaceholder();
    placeholder.hidden = true;

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt || item.caption || "Kenangan kita";
    img.width = 900;
    img.height = 1200;
    img.loading = "lazy";
    img.decoding = "async";
    // Default crop ada di CSS (center top); item boleh override per foto.
    if (item.position) img.style.objectPosition = item.position;

    const fail = () => {
      failedImages.add(item.src);
      img.hidden = true;
      placeholder.hidden = false;
    };

    img.addEventListener("error", fail, { once: true });
    // Tangani gambar yang sudah gagal sebelum listener terpasang (cache).
    if (img.complete && img.naturalWidth === 0) fail();

    frame.append(img, placeholder);
    button.append(frame);
    button.addEventListener("click", () => openLightbox(index, button));

    const caption = document.createElement("figcaption");
    caption.textContent = item.caption;

    figure.append(button, caption);
    fragment.append(figure);
  });

  grid.append(fragment);
}

/* -------------------------------------------------------------------------
   7. Lightbox (preview foto)
   ------------------------------------------------------------------------- */
let lightbox = null;
let lightboxImg = null;
let lightboxPlaceholder = null;
let lightboxCaption = null;
let lightboxCount = null;
let currentPhoto = 0;
let lastPhotoTrigger = null;

function renderLightbox() {
  const item = memories[currentPhoto];
  if (!item || !lightboxImg) return;

  const failed = failedImages.has(item.src);

  lightboxImg.hidden = failed;
  if (lightboxPlaceholder) lightboxPlaceholder.hidden = !failed;

  if (failed) {
    lightboxImg.removeAttribute("src");
    lightboxImg.alt = "";
  } else {
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || item.caption || "Kenangan kita";
  }

  if (lightboxCaption) lightboxCaption.textContent = item.caption;
  if (lightboxCount) {
    lightboxCount.textContent = `${currentPhoto + 1} / ${memories.length}`;
  }

  const multiple = memories.length > 1;
  ["#lightbox-prev", "#lightbox-next"].forEach((selector) => {
    const nav = $(selector);
    if (nav) nav.hidden = !multiple;
  });
}

function restorePhotoFocus() {
  if (lastPhotoTrigger && document.contains(lastPhotoTrigger)) {
    lastPhotoTrigger.focus({ preventScroll: true });
  }
  lastPhotoTrigger = null;
}

function openLightbox(index, trigger) {
  if (!lightbox || !memories.length) return;

  lastPhotoTrigger = trigger || null;
  currentPhoto = ((index % memories.length) + memories.length) % memories.length;
  renderLightbox();

  if (typeof lightbox.showModal === "function" && !lightbox.open) {
    lightbox.showModal();
  } else if (!lightbox.open) {
    lightbox.setAttribute("open", "");
  }

  document.body.classList.add("lightbox-open");
  const closeButton = $("#lightbox-close");
  if (closeButton) closeButton.focus({ preventScroll: true });
}

function closeLightbox() {
  if (!lightbox) return;

  // Lepas kunci scroll segera (event "close" tetap jadi cadangan).
  document.body.classList.remove("lightbox-open");

  if (typeof lightbox.close === "function" && lightbox.open) {
    lightbox.close(); // memicu event "close" → bersihkan kelas body + fokus
  } else {
    lightbox.removeAttribute("open");
    document.body.classList.remove("lightbox-open");
    restorePhotoFocus();
  }
}

function stepLightbox(direction) {
  if (!lightbox || memories.length < 2) return;
  currentPhoto = (currentPhoto + direction + memories.length) % memories.length;
  renderLightbox();
}

function initLightbox() {
  lightbox = $("#lightbox");
  if (!lightbox) return;

  lightboxImg = $("#lightbox-img", lightbox);
  lightboxPlaceholder = $("#lightbox-fallback", lightbox);
  lightboxCaption = $("#lightbox-caption", lightbox);
  lightboxCount = $("#lightbox-count", lightbox);

  const closeButton = $("#lightbox-close", lightbox);
  const prevButton = $("#lightbox-prev", lightbox);
  const nextButton = $("#lightbox-next", lightbox);

  if (closeButton) closeButton.addEventListener("click", closeLightbox);
  if (prevButton) prevButton.addEventListener("click", () => stepLightbox(-1));
  if (nextButton) nextButton.addEventListener("click", () => stepLightbox(1));

  // Ketuk area gelap di luar kartu untuk menutup.
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    restorePhotoFocus();
  });

  // Esc ditangani dialog secara native; pastikan kelas body tetap bersih.
  lightbox.addEventListener("cancel", () => {
    document.body.classList.remove("lightbox-open");
  });

  if (lightboxImg) {
    lightboxImg.addEventListener("error", () => {
      const item = memories[currentPhoto];
      if (item) failedImages.add(item.src);
      renderLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox.open) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepLightbox(1);
    }
  });

  // Geser (swipe) sederhana untuk layar sentuh.
  let touchStartX = null;
  lightbox.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0] ? event.changedTouches[0].clientX : null;
    },
    { passive: true }
  );
  lightbox.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null) return;
      const endX = event.changedTouches[0]
        ? event.changedTouches[0].clientX
        : touchStartX;
      const delta = endX - touchStartX;
      touchStartX = null;
      if (Math.abs(delta) < 45) return;
      stepLightbox(delta > 0 ? -1 : 1);
    },
    { passive: true }
  );
}

/* -------------------------------------------------------------------------
   8. Muncul halus saat scroll
   ------------------------------------------------------------------------- */
function initReveal() {
  const items = $$(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window) || reduceMotion) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

/* -------------------------------------------------------------------------
   9. Tahun di footer + jalankan semua
   ------------------------------------------------------------------------- */
function initYear() {
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
}

function init() {
  document.documentElement.dataset.ready = "1";
  initPromiseCards();
  initReplies();
  initGallery();
  initLightbox();
  initReveal();
  initYear();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

