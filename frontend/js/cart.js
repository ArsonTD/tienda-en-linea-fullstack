// Carrito guardado en localStorage (se conserva al recargar la página).

const Cart = {
  KEY: "tienda_carrito",

  items() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY));
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  },

  _save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:changed"));
  },

  count() {
    return this.items().reduce((n, i) => n + i.cantidad, 0);
  },

  total() {
    return this.items().reduce((t, i) => t + i.precio * i.cantidad, 0);
  },

  // Devuelve { ok, mensaje }
  add(producto, cantidad = 1) {
    const stock = Number(producto.stock) || 0;
    if (stock <= 0) return { ok: false, mensaje: "Producto sin stock" };
    const items = this.items();
    const id = producto._id || producto.id;
    const found = items.find((i) => i.id === id);
    const actual = found ? found.cantidad : 0;
    if (actual + cantidad > stock) {
      return { ok: false, mensaje: `Solo hay ${stock} unidad(es) disponibles` };
    }
    if (found) {
      found.cantidad += cantidad;
      found.stock = stock;
    } else {
      items.push({
        id,
        nombre: producto.nombre,
        precio: Number(producto.precio),
        imagen: producto.imagen,
        stock,
        cantidad,
      });
    }
    this._save(items);
    return { ok: true, mensaje: `"${producto.nombre}" agregado al carrito` };
  },

  setQty(id, cantidad) {
    const items = this.items();
    const it = items.find((i) => i.id === id);
    if (!it) return;
    cantidad = Math.floor(Number(cantidad));
    if (!cantidad || cantidad < 1) cantidad = 1;
    if (cantidad > it.stock) cantidad = it.stock;
    it.cantidad = cantidad;
    this._save(items);
  },

  remove(id) {
    this._save(this.items().filter((i) => i.id !== id));
  },

  clear() {
    this._save([]);
  },
};
