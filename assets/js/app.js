/* ============================================================
   ALAVERICH JASA DIGITAL — shared app layer
   - Firebase config (Firestore + Storage)
   - Data store with localStorage fallback (demo mode)
   - Theme / biome switcher, nav, reveal, toast, modal
   ============================================================ */

/* ------------------------------------------------------------
   1. FIREBASE CONFIG
   Isi dua nilai di bawah dengan kredensial project Firebase Anda.
   Panduan lengkap + aturan keamanan ada di firebase-setup.md
   ------------------------------------------------------------ */
// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDpcZaYwEMVmw-M2_AYvopeS7-JlWO94No",
  authDomain: "alaverichadmin.firebaseapp.com",
  projectId: "alaverichadmin",
  storageBucket: "alaverichadmin.firebasestorage.app",
  messagingSenderId: "169124747049",
  appId: "1:169124747049:web:ab1c95c97d0c6d5dfbc938",
  measurementId: "G-F85XYP9QFC"
};

// Initialize Firebase
// Setel ke true untuk mengaktifkan Firebase, atau false untuk mode demo lokal
const FIREBASE_READY = true; 

/* ------------------------------------------------------------
   2. DEFAULT DATA (dipakai saat Firebase belum dikonfigurasi)
   ------------------------------------------------------------ */
const DEFAULT_SERVICES = [
  { id: "website", name: "Website Development", desc: "Landing page, company profile, dan toko online yang cepat, rapi, dan mudah dirawat.", price: "Mulai Rp 1.500.000", icon: "code", active: true },
  { id: "redesign", name: "Redesign Website", desc: "Wajah baru untuk website lama: struktur dirapikan, kecepatan naik, konversi meningkat.", price: "Mulai Rp 900.000", icon: "refresh", active: true },
  { id: "social", name: "Social Media Design", desc: "Feed, carousel, dan template story yang konsisten dengan identitas brand Anda.", price: "Mulai Rp 350.000", icon: "image", active: true },
  { id: "video", name: "Video Editing", desc: "Reels, profil perusahaan, dan iklan pendek dengan ritme yang enak ditonton.", price: "Mulai Rp 500.000", icon: "video", active: true }
];

const DEFAULT_PORTFOLIO = [
  {
    id: "p1", title: "Kopi Rembulan — Company Profile", serviceId: "website",
    client: "Kopi Rembulan", year: "2026", summary: "Website profil kedai kopi lokal dengan menu digital dan peta cabang.",
    cover: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&q=80",
    media: [
      { type: "image", url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&q=80" },
      { type: "image", url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&q=80" }
    ],
    fields: { websiteUrl: "https://example.com", instagram: "@kopirembulan", notes: "Responsif, skor PageSpeed 96." }
  },
  {
    id: "p2", title: "Nara Studio — Redesign Portofolio", serviceId: "redesign",
    client: "Nara Studio", year: "2026", summary: "Perombakan total portofolio fotografi: grid editorial dan galeri ringan.",
    cover: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
    media: [
      { type: "image", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80" }
    ],
    fields: { websiteUrl: "https://example.com", instagram: "@narastudio", notes: "Waktu muat turun 62%." }
  },
  {
    id: "p3", title: "Batik Laras — Kampanye Instagram", serviceId: "social",
    client: "Batik Laras", year: "2026", summary: "12 desain feed dan 6 carousel untuk peluncuran koleksi baru.",
    cover: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1200&q=80",
    media: [
      { type: "image", url: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1200&q=80" }
    ],
    fields: { instagram: "@batiklaras", clientAccount: "@batiklaras", notes: "Engagement naik 2,4x." }
  },
  {
    id: "p4", title: "Ruang Rasa — Video Profil", serviceId: "video",
    client: "Ruang Rasa", year: "2026", summary: "Video profil 90 detik untuk restoran keluarga di Bandung.",
    cover: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&q=80",
    media: [
      { type: "image", url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&q=80" }
    ],
    fields: { videoUrl: "https://example.com/video", notes: "Dipotong juga jadi 4 reels." }
  }
];

const DEFAULT_REVIEWS = [
  { id: "r1", name: "Dina P.", serviceId: "website", rating: 5, text: "Websitenya cepat dan rapi. Komunikasinya enak, revisi tidak ribet.", createdAt: Date.now() - 86400000 * 4, approved: true },
  { id: "r2", name: "Rizky A.", serviceId: "video", rating: 5, text: "Hasil editannya pas dengan mood brand kami. Tepat waktu.", createdAt: Date.now() - 86400000 * 9, approved: true },
  { id: "r3", name: "Sari W.", serviceId: "social", rating: 4, text: "Desain feed konsisten dan mudah dipakai ulang untuk story.", createdAt: Date.now() - 86400000 * 14, approved: true }
];

/* ------------------------------------------------------------
   3. STORE — Firestore bila siap, localStorage bila belum
   ------------------------------------------------------------ */
const Store = (() => {
  const LS_KEY = "alaverich_rpg_v1";
  let db = null, storage = null, auth = null;
  let mode = "local";

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { return null; }
  }
  function writeLocal(data) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function seed() {
    return {
      services: DEFAULT_SERVICES,
      portfolio: DEFAULT_PORTFOLIO,
      reviews: DEFAULT_REVIEWS,
      leads: [],
      messages: [],
      settings: { formTitle: "Daftar Sebagai Klien", formNote: "Isi data berikut, tim kami menghubungi Anda dalam 1x24 jam." }
    };
  }
  let local = readLocal() || seed();
  if (!readLocal()) writeLocal(local);

  async function init() {
    if (!FIREBASE_READY) { mode = "local"; return mode; }
    try {
      const appMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
      const fsMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
      const stMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js");
      const auMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
      const app = appMod.initializeApp(firebaseConfig);
      db = fsMod.getFirestore(app);
      storage = stMod.getStorage(app);
      auth = auMod.getAuth(app);
      window.__fb = { app, db, storage, auth, fs: fsMod, st: stMod, au: auMod };
      mode = "firebase";
    } catch (e) {
      console.warn("Firebase gagal dimuat, memakai mode lokal:", e);
      mode = "local";
    }
    return mode;
  }

  function getMode() { return mode; }

  async function list(col) {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      const snap = await fs.getDocs(fs.collection(db, col));
      return snap.docs.map(d => ({ ...d.data(), id: d.id }));
    }
    return (local[col] || []).slice();
  }

  async function add(col, item) {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      const ref = await fs.addDoc(fs.collection(db, col), item);
      return { id: ref.id, ...item };
    }
    const rec = { id: col + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...item };
    local[col] = local[col] || [];
    local[col].unshift(rec);
    writeLocal(local);
    return rec;
  }

  async function update(col, id, patch) {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      await fs.updateDoc(fs.doc(db, col, id), patch);
      return { id, ...patch };
    }
    const arr = local[col] || [];
    const i = arr.findIndex(x => x.id === id);
    if (i > -1) { arr[i] = { ...arr[i], ...patch }; writeLocal(local); }
    return arr[i];
  }

  async function remove(col, id) {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      await fs.deleteDoc(fs.doc(db, col, id));
      return true;
    }
    local[col] = (local[col] || []).filter(x => x.id !== id);
    writeLocal(local);
    return true;
  }

  // First-run bootstrap: create the real Alaverich service catalogue only when
  // the Firestore collection is empty. Portfolio and reviews are intentionally
  // not seeded with fictional/demo content.
  async function ensureDefaults() {
    if (mode !== "firebase") return;
    const { fs, db } = window.__fb;
    const snap = await fs.getDocs(fs.collection(db, "services"));
    if (!snap.empty) return;
    for (const item of DEFAULT_SERVICES) {
      const { id, ...data } = item;
      await fs.setDoc(fs.doc(db, "services", id), data);
    }
  }

  async function getSettings() {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      const snap = await fs.getDoc(fs.doc(db, "settings", "site"));
      return snap.exists() ? snap.data() : seed().settings;
    }
    return local.settings || seed().settings;
  }

  async function saveSettings(patch) {
    if (mode === "firebase") {
      const { fs, db } = window.__fb;
      await fs.setDoc(fs.doc(db, "settings", "site"), patch, { merge: true });
      return patch;
    }
    local.settings = { ...(local.settings || {}), ...patch };
    writeLocal(local);
    return local.settings;
  }

  async function uploadImage(file) {
    if (mode === "firebase") {
      const { st, storage } = window.__fb;
      const path = "portfolio/" + Date.now() + "_" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const ref = st.ref(storage, path);
      await st.uploadBytes(ref, file);
      return await st.getDownloadURL(ref);
    }
    // mode lokal: simpan sebagai data URL (hanya untuk demo)
    return await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  return { init, getMode, list, add, update, remove, ensureDefaults, getSettings, saveSettings, uploadImage };
})();

/* ------------------------------------------------------------
   4. UI HELPERS
   ------------------------------------------------------------ */
const UI = {
  toast(msg) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateY(10px)"; t.style.transition = ".3s"; }, 2400);
    setTimeout(() => t.remove(), 2800);
  },
  esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
  money(n) { return "Rp " + Number(n || 0).toLocaleString("id-ID"); },
  date(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  },
  stars(n) {
    let out = "";
    for (let i = 1; i <= 5; i++) out += `<svg class="star ${i <= n ? "on" : ""}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>`;
    return out;
  },
  icon(name) {
    const p = {
      code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
      refresh: '<path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/>',
      image: '<rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
      video: '<rect x="2" y="5" width="14" height="14"/><path d="M16 10l6-3v10l-6-3z"/>',
      sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
      shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/>',
      map: '<path d="M1 6l7-3 8 3 7-3v15l-7 3-8-3-7 3zM8 3v15M16 6v15"/>',
      star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
      mail: '<rect x="2" y="4" width="20" height="16"/><path d="M2 6l10 7 10-7"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
      edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
      check: '<path d="M4 12l5 5L20 6"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
      palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7" r="1.2"/><circle cx="16" cy="10" r="1.2"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
    }[name] || "";
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  }
};

/* ------------------------------------------------------------
   5. THEME + BIOME
   ------------------------------------------------------------ */
const Theme = (() => {
  const THEMES = ["night", "day", "midnight"];
  const BIOMES = [
    { id: "village", label: "Village" },
    { id: "cave", label: "Cave" },
    { id: "warden", label: "Warden" },
    { id: "the-end", label: "The End" },
    { id: "nether", label: "Nether" },
    { id: "surga", label: "Surga" },
    { id: "neraka", label: "Neraka" },
    { id: "minecraft", label: "Minecraft" }
  ];
  function apply() {
    const t = localStorage.getItem("alaverich_theme") || "night";
    const b = localStorage.getItem("alaverich_biome") || "village";
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.setAttribute("data-biome", b);
  }
  function mount() {
    apply();
    const wrap = document.createElement("div");
    wrap.className = "switcher";
    wrap.innerHTML = `
      <div class="switcher-panel" id="swPanel">
        <h5>Mode Tampilan</h5>
        <div class="row" id="swThemes">
          ${THEMES.map(t => `<button class="sw-btn" data-theme="${t}">${t === "night" ? "Malam" : t === "day" ? "Siang" : "Midnight"}</button>`).join("")}
        </div>
        <h5>Biome</h5>
        <div class="row" id="swBiomes">
          ${BIOMES.map(b => `<button class="sw-btn" data-biome="${b.id}">${b.label}</button>`).join("")}
        </div>
      </div>
      <button class="fab" id="swToggle" aria-label="Ganti tema">${UI.icon("palette")}</button>`;
    document.body.appendChild(wrap);
    const panel = wrap.querySelector("#swPanel");
    wrap.querySelector("#swToggle").onclick = () => panel.classList.toggle("open");
    function sync() {
      const t = localStorage.getItem("alaverich_theme") || "night";
      const b = localStorage.getItem("alaverich_biome") || "village";
      wrap.querySelectorAll("[data-theme]").forEach(el => el.classList.toggle("active", el.dataset.theme === t));
      wrap.querySelectorAll("[data-biome]").forEach(el => el.classList.toggle("active", el.dataset.biome === b));
    }
    wrap.querySelectorAll("[data-theme]").forEach(el => el.onclick = () => {
      localStorage.setItem("alaverich_theme", el.dataset.theme); apply(); sync();
    });
    wrap.querySelectorAll("[data-biome]").forEach(el => el.onclick = () => {
      localStorage.setItem("alaverich_biome", el.dataset.biome); apply(); sync();
    });
    sync();
  }
  return { mount, apply };
})();

/* ------------------------------------------------------------
   6. NAV + REVEAL
   ------------------------------------------------------------ */
function mountNav() {
  const burger = document.querySelector(".burger");
  const nav = document.querySelector(".nav");
  if (burger && nav) burger.onclick = () => nav.classList.toggle("open");
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
}
function mountReveal() {
  // Observe only elements that have not already been revealed.
  const els = document.querySelectorAll(".reveal:not(.in)");
  if (!("IntersectionObserver" in window)) {
    els.forEach(e => e.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.01 });
  els.forEach(e => io.observe(e));
}

// app.js is loaded as an ES module. Expose this helper for the classic
// inline scripts in index.html, portfolio.html and portfolio-detail.html.
window.mountReveal = mountReveal;

/* ------------------------------------------------------------
   7. BOOT
   ------------------------------------------------------------ */
window.addEventListener("DOMContentLoaded", async () => {
  Theme.mount();
  mountNav();
  mountReveal();
  await Store.init();
  document.dispatchEvent(new CustomEvent("store:ready", { detail: { mode: Store.getMode() } }));
});
// Ekspos ke global agar bisa diakses oleh admin.html
window.Store = Store;
window.UI = UI;
