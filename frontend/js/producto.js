renderNav("catalogo");

const $cont = document.getElementById("contenido");

async function cargar() {
  const id = getParam("id");
  if (!id) {
    $cont.innerHTML = `<div class="alert alert-error">Producto no especificado.</div>`;
    return;
  }
  try {
    const res = await Api.producto(id);
    const p = res.producto || res;
    const stock = Number(p.stock) || 0;
    const puedeComprar = !Auth.isAdmin();

    document.title = p.nombre + " | Tienda Online";
    $cont.innerHTML = `<div class="card detail">
      <div class="photo">${imgTag(p.imagen, p.nombre)}</div>
      <div>
        <span class="chip">${esc(p.categoria)}</span>
        <h1>${esc(p.nombre)}</h1>
        <div class="price">${money(p.precio)}</div>
        <p>${esc(p.descripcion)}</p>
        <p>${stock > 0
          ? `<strong>Stock disponible:</strong> ${stock} unidad(es)`
          : `<span class="stock-out">Producto agotado</span>`}</p>
        ${puedeComprar ? `<div class="qty-row">
          <input type="number" id="cant" min="1" max="${stock}" value="1" ${stock <= 0 ? "disabled" : ""} aria-label="Cantidad">
          <button class="btn" id="agregar" ${stock <= 0 ? "disabled" : ""}>Agregar al carrito</button>
        </div>` : ""}
      </div>
    </div>`;

    const btn = document.getElementById("agregar");
    if (btn) {
      btn.addEventListener("click", () => {
        const cant = Math.floor(Number(document.getElementById("cant").value));
        if (!cant || cant < 1) return toast("Indica una cantidad válida", "error");
        const r = Cart.add(p, cant);
        toast(r.mensaje, r.ok ? "success" : "error");
      });
    }
  } catch (e) {
    $cont.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  }
}

cargar();
