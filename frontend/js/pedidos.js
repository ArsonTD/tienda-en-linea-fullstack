// Historial del cliente. Sin sesión -> login; el admin no tiene "mis pedidos".
if (Auth.require()) {
  if (Auth.isAdmin()) {
    location.replace("admin.html");
  } else {
    renderNav("pedidos");
    cargar();
  }
}

async function cargar() {
  const $lista = document.getElementById("lista");
  try {
    const data = await Api.misPedidos();
    const pedidos = toList(data, "pedidos", "data");
    if (!pedidos.length) {
      $lista.innerHTML = `<div class="card empty">Aún no has hecho pedidos. <a href="index.html">Ir al catálogo</a></div>`;
      return;
    }
    // Más recientes primero
    pedidos.sort((a, b) => new Date(b.fecha || b.createdAt) - new Date(a.fecha || a.createdAt));
    $lista.innerHTML = pedidos.map((p) => `<article class="card order-card">
      <div class="order-head">
        <div><strong>Pedido #${esc(String(p._id || p.id).slice(-6).toUpperCase())}</strong>
          <div class="hint">${fmtDate(p.fecha || p.createdAt)}</div></div>
        <span class="status status-${esc(p.estado)}">${esc(p.estado)}</span>
      </div>
      <ul class="order-items">
        ${(p.items || []).map((i) =>
          `<li>${esc(i.nombre)} — ${esc(i.cantidad)} × ${money(i.precio)} = ${money(i.cantidad * i.precio)}</li>`
        ).join("")}
      </ul>
      <div class="order-total">Total: ${money(p.total)}</div>
    </article>`).join("");
  } catch (e) {
    $lista.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  }
}
