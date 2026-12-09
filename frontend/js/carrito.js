renderNav("carrito");

// El administrador no compra: se le devuelve al panel.
if (Auth.isAdmin()) location.replace("admin.html");

const $carrito = document.getElementById("carrito");
const $msg = document.getElementById("mensaje");

function pintar() {
  const items = Cart.items();
  if (!items.length) {
    $carrito.innerHTML = `<div class="card empty">Tu carrito está vacío. <a href="index.html">Ir al catálogo</a></div>`;
    return;
  }
  $carrito.innerHTML = `<div class="card">
    <div class="table-wrap"><table>
      <thead><tr>
        <th>Producto</th><th class="num">Precio</th><th>Cantidad</th><th class="num">Subtotal</th><th></th>
      </tr></thead>
      <tbody>
        ${items.map((i) => `<tr>
          <td><div class="cart-product">
            ${imgTag(i.imagen, i.nombre, "table-img")}
            <a href="producto.html?id=${encodeURIComponent(i.id)}">${esc(i.nombre)}</a>
          </div></td>
          <td class="num">${money(i.precio)}</td>
          <td><input class="cart-qty" type="number" min="1" max="${esc(i.stock)}" value="${esc(i.cantidad)}"
                     data-qty="${esc(i.id)}" aria-label="Cantidad de ${esc(i.nombre)}"></td>
          <td class="num">${money(i.precio * i.cantidad)}</td>
          <td><button class="btn btn-danger btn-sm" data-del="${esc(i.id)}">Quitar</button></td>
        </tr>`).join("")}
      </tbody>
    </table></div>
    <div class="cart-summary">
      <button class="btn btn-outline" id="vaciar">Vaciar carrito</button>
      <span class="total">Total: ${money(Cart.total())}</span>
      <button class="btn" id="pedido">Realizar pedido</button>
    </div>
    <p class="hint" style="text-align:right">El total final lo confirma el servidor con los precios actuales.</p>
  </div>`;
}

$carrito.addEventListener("change", (ev) => {
  const inp = ev.target.closest("[data-qty]");
  if (!inp) return;
  Cart.setQty(inp.dataset.qty, inp.value);
  pintar();
});

$carrito.addEventListener("click", async (ev) => {
  const del = ev.target.closest("[data-del]");
  if (del) {
    Cart.remove(del.dataset.del);
    return pintar();
  }
  if (ev.target.id === "vaciar") {
    if (confirm("¿Vaciar todo el carrito?")) {
      Cart.clear();
      pintar();
    }
    return;
  }
  if (ev.target.id === "pedido") {
    if (!Auth.isLoggedIn()) {
      return location.assign("login.html?next=carrito.html");
    }
    const btn = ev.target;
    btn.disabled = true;
    btn.textContent = "Procesando…";
    $msg.innerHTML = "";
    try {
      // Solo se envían producto y cantidad: el backend recalcula precios y total.
      await Api.crearPedido(Cart.items().map((i) => ({ producto: i.id, cantidad: i.cantidad })));
      Cart.clear();
      $carrito.innerHTML = "";
      $msg.innerHTML = `<div class="alert alert-success">¡Pedido realizado con éxito! Puedes seguirlo en <a href="pedidos.html">Mis pedidos</a>.</div>`;
      pintar();
    } catch (e) {
      $msg.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
      btn.disabled = false;
      btn.textContent = "Realizar pedido";
    }
  }
});

pintar();
