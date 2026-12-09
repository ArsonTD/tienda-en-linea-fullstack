// Panel de administración. Ocultar la pantalla NO es seguridad: el backend
// valida JWT y rol (401/403) en cada ruta. Aquí solo mejoramos la experiencia.
if (Auth.require("admin")) {
  renderNav("admin");
  iniciar();
}

const ESTADOS = ["pendiente", "enviado", "entregado"];
let productos = [];

function iniciar() {
  // Pestañas
  document.querySelectorAll(".tab").forEach((t) =>
    t.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === t));
      document.getElementById("tab-productos").classList.toggle("hidden", t.dataset.tab !== "productos");
      document.getElementById("tab-pedidos").classList.toggle("hidden", t.dataset.tab !== "pedidos");
      if (t.dataset.tab === "pedidos") cargarPedidos();
    })
  );
  document.getElementById("form-producto").addEventListener("submit", guardarProducto);
  document.getElementById("p-cancelar").addEventListener("click", resetForm);
  document.getElementById("p-imagen").addEventListener("change", previsualizar);
  document.getElementById("tabla-productos").addEventListener("click", accionesProducto);
  document.getElementById("tabla-pedidos").addEventListener("change", cambiarEstado);
  cargarProductos();
}

/* ---------------- Productos ---------------- */

async function cargarProductos() {
  const $t = document.getElementById("tabla-productos");
  try {
    productos = toList(await Api.productos(), "productos", "data");
    const cats = [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort();
    document.getElementById("lista-categorias").innerHTML = cats.map((c) => `<option value="${esc(c)}">`).join("");

    if (!productos.length) {
      $t.innerHTML = `<div class="empty">No hay productos. Crea el primero con el formulario.</div>`;
      return;
    }
    $t.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Foto</th><th>Nombre</th><th>Categoría</th><th class="num">Precio</th><th class="num">Stock</th><th>Acciones</th></tr></thead>
      <tbody>${productos.map((p) => {
        const id = p._id || p.id;
        return `<tr>
          <td>${imgTag(p.imagen, p.nombre, "table-img")}</td>
          <td>${esc(p.nombre)}</td>
          <td><span class="chip">${esc(p.categoria)}</span></td>
          <td class="num">${money(p.precio)}</td>
          <td class="num">${esc(p.stock)}</td>
          <td><div class="cell-actions">
            <button class="btn btn-outline btn-sm" data-edit="${esc(id)}">Editar</button>
            <button class="btn btn-danger btn-sm" data-del="${esc(id)}">Eliminar</button>
          </div></td>
        </tr>`;
      }).join("")}</tbody></table></div>`;
  } catch (e) {
    $t.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  }
}

function setError(campo, msg) {
  const err = document.getElementById("err-" + campo);
  const inp = document.getElementById(campo);
  if (err) err.textContent = msg || "";
  if (inp) inp.classList.toggle("invalid", !!msg);
}

function previsualizar() {
  const f = document.getElementById("p-imagen").files[0];
  const img = document.getElementById("p-preview");
  if (!f) return;
  img.src = URL.createObjectURL(f);
  img.classList.remove("hidden");
}

function resetForm() {
  document.getElementById("form-producto").reset();
  document.getElementById("p-id").value = "";
  document.getElementById("form-titulo").textContent = "Nuevo producto";
  document.getElementById("p-guardar").textContent = "Guardar producto";
  document.getElementById("p-cancelar").classList.add("hidden");
  document.getElementById("p-preview").classList.add("hidden");
  document.getElementById("p-imagen-hint").textContent = "Selecciona una imagen (JPG, PNG, WEBP).";
  ["p-nombre", "p-categoria", "p-precio", "p-stock", "p-descripcion", "p-imagen"].forEach((c) => setError(c, ""));
}

function editar(id) {
  const p = productos.find((x) => (x._id || x.id) === id);
  if (!p) return;
  document.getElementById("p-id").value = id;
  document.getElementById("p-nombre").value = p.nombre || "";
  document.getElementById("p-categoria").value = p.categoria || "";
  document.getElementById("p-precio").value = p.precio;
  document.getElementById("p-stock").value = p.stock;
  document.getElementById("p-descripcion").value = p.descripcion || "";
  document.getElementById("p-imagen").value = "";
  const prev = document.getElementById("p-preview");
  prev.src = imgUrl(p.imagen);
  prev.classList.remove("hidden");
  document.getElementById("p-imagen-hint").textContent = "Deja vacío para conservar la foto actual.";
  document.getElementById("form-titulo").textContent = "Editar producto";
  document.getElementById("p-guardar").textContent = "Guardar cambios";
  document.getElementById("p-cancelar").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function accionesProducto(ev) {
  const ed = ev.target.closest("[data-edit]");
  if (ed) return editar(ed.dataset.edit);
  const del = ev.target.closest("[data-del]");
  if (!del) return;
  const p = productos.find((x) => (x._id || x.id) === del.dataset.del);
  if (!confirm(`¿Eliminar "${p ? p.nombre : "este producto"}"? Esta acción no se puede deshacer.`)) return;
  try {
    await Api.eliminarProducto(del.dataset.del);
    toast("Producto eliminado", "success");
    if (document.getElementById("p-id").value === del.dataset.del) resetForm();
    cargarProductos();
  } catch (e) {
    toast(e.message, "error");
  }
}

async function guardarProducto(ev) {
  ev.preventDefault();
  const id = document.getElementById("p-id").value;
  const nombre = document.getElementById("p-nombre").value.trim();
  const categoria = document.getElementById("p-categoria").value.trim().toLowerCase();
  const precio = document.getElementById("p-precio").value;
  const stock = document.getElementById("p-stock").value;
  const descripcion = document.getElementById("p-descripcion").value.trim();
  const archivo = document.getElementById("p-imagen").files[0];

  ["p-nombre", "p-categoria", "p-precio", "p-stock", "p-descripcion", "p-imagen"].forEach((c) => setError(c, ""));
  document.getElementById("form-alerta").innerHTML = "";

  let ok = true;
  if (!nombre) { setError("p-nombre", "El nombre es obligatorio"); ok = false; }
  if (!categoria) { setError("p-categoria", "La categoría es obligatoria"); ok = false; }
  if (!(Number(precio) > 0)) { setError("p-precio", "El precio debe ser mayor que 0"); ok = false; }
  if (stock === "" || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    setError("p-stock", "El stock debe ser un entero mayor o igual a 0"); ok = false;
  }
  if (!descripcion) { setError("p-descripcion", "La descripción es obligatoria"); ok = false; }
  if (!id && !archivo) { setError("p-imagen", "La foto es obligatoria"); ok = false; }
  if (archivo && !archivo.type.startsWith("image/")) { setError("p-imagen", "El archivo debe ser una imagen"); ok = false; }
  if (archivo && archivo.size > 5 * 1024 * 1024) { setError("p-imagen", "La imagen no debe superar 5 MB"); ok = false; }
  if (!ok) return;

  const form = new FormData();
  form.append("nombre", nombre);
  form.append("descripcion", descripcion);
  form.append("precio", precio);
  form.append("categoria", categoria);
  form.append("stock", stock);
  if (archivo) form.append("imagen", archivo); // campo "imagen" para multer

  const btn = document.getElementById("p-guardar");
  btn.disabled = true;
  try {
    if (id) await Api.editarProducto(id, form);
    else await Api.crearProducto(form);
    toast(id ? "Producto actualizado" : "Producto creado", "success");
    resetForm();
    cargarProductos();
  } catch (e) {
    document.getElementById("form-alerta").innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  } finally {
    btn.disabled = false;
  }
}

/* ---------------- Pedidos ---------------- */

async function cargarPedidos() {
  const $t = document.getElementById("tabla-pedidos");
  $t.innerHTML = `<div class="spinner">Cargando…</div>`;
  try {
    const pedidos = toList(await Api.pedidos(), "pedidos", "data");
    if (!pedidos.length) {
      $t.innerHTML = `<div class="empty">Todavía no hay pedidos.</div>`;
      return;
    }
    pedidos.sort((a, b) => new Date(b.fecha || b.createdAt) - new Date(a.fecha || a.createdAt));
    $t.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Productos</th><th class="num">Total</th><th>Estado</th></tr></thead>
      <tbody>${pedidos.map((p) => {
        const id = p._id || p.id;
        const u = p.usuario && typeof p.usuario === "object" ? p.usuario : null;
        return `<tr>
          <td>#${esc(String(id).slice(-6).toUpperCase())}</td>
          <td>${u ? `${esc(u.nombre)}<div class="hint">${esc(u.email)}</div>` : esc(p.usuario || "—")}</td>
          <td>${fmtDate(p.fecha || p.createdAt)}</td>
          <td>${(p.items || []).map((i) => `${esc(i.cantidad)} × ${esc(i.nombre)}`).join("<br>")}</td>
          <td class="num">${money(p.total)}</td>
          <td>
            <select class="status-select" data-estado="${esc(id)}" data-anterior="${esc(p.estado)}" aria-label="Estado del pedido">
              ${ESTADOS.map((e) => `<option value="${e}" ${e === p.estado ? "selected" : ""}>${e}</option>`).join("")}
            </select>
          </td>
        </tr>`;
      }).join("")}</tbody></table></div>`;
  } catch (e) {
    $t.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
  }
}

async function cambiarEstado(ev) {
  const sel = ev.target.closest("[data-estado]");
  if (!sel) return;
  const anterior = sel.dataset.anterior;
  sel.disabled = true;
  try {
    await Api.cambiarEstado(sel.dataset.estado, sel.value);
    sel.dataset.anterior = sel.value;
    toast("Estado actualizado a " + sel.value, "success");
  } catch (e) {
    sel.value = anterior; // se revierte si el servidor rechaza el cambio
    toast(e.message, "error");
  } finally {
    sel.disabled = false;
  }
}
