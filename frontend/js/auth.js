// Manejo de sesión: token y datos del usuario en localStorage.

const Auth = {
  KEY: "tienda_sesion",

  get() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || null;
    } catch {
      return null;
    }
  },

  token() {
    const s = this.get();
    return s ? s.token : null;
  },

  user() {
    const s = this.get();
    return s ? s.usuario : null;
  },

  isLoggedIn() {
    return !!this.token();
  },

  isAdmin() {
    const u = this.user();
    return !!u && u.rol === "admin";
  },

  save(data) {
    const token = data.token;
    let usuario = data.usuario || data.user || null;
    if (!usuario) usuario = this.decode(token) || {};
    // Si el backend no devuelve el rol en el cuerpo, se toma del payload del JWT.
    if (!usuario.rol) {
      const p = this.decode(token) || {};
      usuario.rol = p.rol || p.role || "cliente";
    }
    localStorage.setItem(
      this.KEY,
      JSON.stringify({
        token,
        usuario: { nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      })
    );
  },

  decode(token) {
    try {
      const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(payload))));
    } catch {
      return null;
    }
  },

  logout() {
    localStorage.removeItem(this.KEY);
    location.href = "login.html";
  },

  // Protege una pantalla: sin sesión -> login; rol incorrecto -> catálogo.
  require(rol) {
    if (!this.isLoggedIn()) {
      location.replace("login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search));
      return false;
    }
    if (rol && this.user().rol !== rol) {
      location.replace("index.html");
      return false;
    }
    return true;
  },
};
