renderNav("catalogo");

const $buscar = document.getElementById("buscar");
const $categoria = document.getElementById("categoria");
const $grid = document.getElementById("productos");
const $estado = document.getElementById("estado");
const puedeComprar = !Auth.isAdmin();

let categoriasCargadas = false;

function tarjeta(p) {
  const id = p._id || p.id;
  const sinStock = Number(p.stock) <= 0;
  const aviso = sinStock
    ? `<span class="stock-out">Agotado</span>`
    : Number(p.stock) <= 5
      ? `<span class="stock-low">¡Solo quedan ${esc(p.stock)}!</span>`
      : "";
  return `<article class="product-card">
    <a class="thumb" href="producto.html?id=${encodeURIComponent(id)}">${imgTag(p.imagen, p.nombre)}</a>
    <div class="body">
      <span class="chip">${esc(p.categoria)}</span>
      <h3><a href="producto.html?id=${encodeURIComponent(id)}">${esc(p.nombre)}</a></h3>
      <div class="price">${money(p.precio)}</div>
      ${aviso}
      <div class="actions">
        ${puedeComprar
          ? `<button class="btn btn-block" data-add="${esc(id)}" ${sinStock ? "disabled" : ""}>Agregar al carrito</button>`
          : `<a class="btn btn-outline btn-block" href="producto.html?id=${encodeURIComponent(id)}">Ver detalle</a>`}
      </div>
    </div>
  </article>`;
}

let productosActuales = [];

async function cargar() {
  $estado.innerHTML = `<div class="spinner">Cargando productos…</div>`;
  try {
    const data = await Api.productos({
      buscar: $buscar.value.trim(),
      categoria: $categoria.value,
    });
    const lista = toList(data, "productos", "data");
    productosActuales = lista;

    // Las categorías se arman la primera vez con el catálogo completo.
    if (!categoriasCargadas && !$buscar.value.trim() && !$categoria.value) {
      const cats = [...new Set(lista.map((p) => p.categoria).filter(Boolean))].sort();
      cats.forEach((c) => {
        const o = document.createElement("option");
        o.value = c;
        o.textContent = c.charAt(0).toUpperCase() + c.slice(1);
        $categoria.appendChild(o);
      });
      categoriasCargadas = true;
    }

    $estado.innerHTML = "";
    $grid.innerHTML = lista.length
      ? lista.map(tarjeta).join("")
      : `<div class="empty" style="grid-column:1/-1">No se encontraron productos con ese criterio.</div>`;
  } catch (e) {
    $grid.innerHTML = "";
    $estado.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  }
}

$buscar.addEventListener("input", debounce(cargar, 300));
$categoria.addEventListener("change", cargar);
document.getElementById("limpiar").addEventListener("click", () => {
  $buscar.value = "";
  $categoria.value = "";
  cargar();
});

$grid.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-add]");
  if (!btn) return;
  const p = productosActuales.find((x) => (x._id || x.id) === btn.dataset.add);
  if (!p) return;
  const r = Cart.add(p, 1);
  toast(r.mensaje, r.ok ? "success" : "error");
});

cargar();
