// Barra de navegación distinta según el rol (visitante, cliente, admin).

function renderNav(active) {
  const el = document.getElementById("navbar");
  if (!el) return;
  const user = Auth.user();
  const link = (href, label, key, extra = "") =>
    `<a href="${href}" class="${active === key ? "active" : ""}">${label}${extra}</a>`;

  let links = link("index.html", "Catálogo", "catalogo");
  let right = "";

  if (!user) {
    links += link("carrito.html", "Carrito", "carrito", `<span class="badge-count" id="cart-badge">0</span>`);
    right = `<a class="btn btn-outline btn-sm" href="login.html">Iniciar sesión</a>
             <a class="btn btn-sm" href="registro.html">Registrarse</a>`;
  } else if (user.rol === "admin") {
    links += link("admin.html", "Panel de administración", "admin");
    right = `<span>${esc(user.nombre || user.email)}</span><span class="role-tag">admin</span>
             <button class="btn btn-outline btn-sm" id="btn-logout">Salir</button>`;
  } else {
    links += link("carrito.html", "Carrito", "carrito", `<span class="badge-count" id="cart-badge">0</span>`);
    links += link("pedidos.html", "Mis pedidos", "pedidos");
    right = `<span>${esc(user.nombre || user.email)}</span>
             <button class="btn btn-outline btn-sm" id="btn-logout">Salir</button>`;
  }

  el.className = "navbar";
  el.innerHTML = `<div class="navbar-inner">
    <a class="brand" href="index.html">Tienda<span>Online</span></a>
    <nav class="nav-links">${links}</nav>
    <div class="nav-user">${right}</div>
  </div>`;

  const out = document.getElementById("btn-logout");
  if (out) out.addEventListener("click", () => Auth.logout());

  const updateBadge = () => {
    const b = document.getElementById("cart-badge");
    if (b) b.textContent = Cart.count();
  };
  updateBadge();
  document.addEventListener("cart:changed", updateBadge);
  window.addEventListener("storage", updateBadge);
}
