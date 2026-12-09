// Utilidades compartidas: escape de HTML, formato, imágenes y avisos (toast).

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(n) {
  return "RD$ " + Number(n || 0).toLocaleString("es-DO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("es-DO", { year: "numeric", month: "short", day: "numeric" }) +
    " " + d.toLocaleTimeString("es-DO", { hour: "2-digit", minute: "2-digit" });
}

// Convierte la ruta guardada en la BD (uploads/x.jpg o una URL) en una URL usable.
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#eceef5"/>' +
      '<text x="50%" y="50%" fill="#9aa0b4" font-family="sans-serif" font-size="20" text-anchor="middle">Sin imagen</text></svg>'
  );

function imgUrl(ruta) {
  if (!ruta) return PLACEHOLDER_IMG;
  if (/^(https?:)?\/\//i.test(ruta) || ruta.startsWith("data:")) return ruta;
  return CONFIG.API_URL.replace(/\/$/, "") + "/" + String(ruta).replace(/^\/+/, "").replace(/\\/g, "/");
}

function imgTag(ruta, alt, cls) {
  return `<img ${cls ? `class="${cls}"` : ""} src="${esc(imgUrl(ruta))}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src='${PLACEHOLDER_IMG.replace(/'/g, "%27")}'">`;
}

function toast(message, type) {
  let root = document.getElementById("toast-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "toast-root";
    document.body.appendChild(root);
  }
  const el = document.createElement("div");
  el.className = "toast " + (type || "");
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function getParam(name) {
  return new URLSearchParams(location.search).get(name);
}
