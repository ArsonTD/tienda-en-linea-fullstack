// Cliente HTTP hacia la API REST. Envía el token JWT en cada petición si existe.

async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = Auth.token();
  if (token) headers["Authorization"] = "Bearer " + token;

  const opts = { method, headers };
  if (form) {
    opts.body = form; // FormData: el navegador pone el Content-Type con boundary
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(CONFIG.API_URL.replace(/\/$/, "") + path, opts);
  } catch {
    throw new Error("No se pudo conectar con el servidor. Verifica que el backend esté corriendo.");
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = { mensaje: text }; }
  }

  if (!res.ok) {
    // Sesión vencida o token inválido en una ruta protegida
    if (res.status === 401 && token) {
      localStorage.removeItem(Auth.KEY);
      if (!/login\.html$/.test(location.pathname)) {
        location.href = "login.html?expirada=1";
      }
    }
    const msg =
      (data && (data.mensaje || data.message || data.error)) ||
      (Array.isArray(data && data.errores) && data.errores.map((e) => e.msg || e).join(", ")) ||
      "Error " + res.status;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

const Api = {
  registro: (d) => api("/auth/registro", { method: "POST", body: d }),
  login: (d) => api("/auth/login", { method: "POST", body: d }),

  productos(params = {}) {
    const q = new URLSearchParams();
    if (params.buscar) q.set("buscar", params.buscar);
    if (params.categoria) q.set("categoria", params.categoria);
    const qs = q.toString();
    return api("/productos" + (qs ? "?" + qs : ""));
  },
  producto: (id) => api("/productos/" + encodeURIComponent(id)),
  crearProducto: (form) => api("/productos", { method: "POST", form }),
  editarProducto: (id, form) => api("/productos/" + encodeURIComponent(id), { method: "PUT", form }),
  eliminarProducto: (id) => api("/productos/" + encodeURIComponent(id), { method: "DELETE" }),

  crearPedido: (items) => api("/pedidos", { method: "POST", body: { items } }),
  misPedidos: () => api("/pedidos/mis-pedidos"),
  pedidos: () => api("/pedidos"),
  cambiarEstado: (id, estado) =>
    api("/pedidos/" + encodeURIComponent(id) + "/estado", { method: "PUT", body: { estado } }),
};

// El backend puede devolver el arreglo directo o dentro de un objeto.
function toList(data, ...keys) {
  if (Array.isArray(data)) return data;
  for (const k of keys) if (data && Array.isArray(data[k])) return data[k];
  return [];
}
