renderNav("");

// Si ya hay sesión, no tiene sentido ver el login.
if (Auth.isLoggedIn()) location.replace(Auth.isAdmin() ? "admin.html" : "index.html");

const $alerta = document.getElementById("alerta");
if (getParam("expirada")) {
  $alerta.innerHTML = `<div class="alert alert-info">Tu sesión expiró. Inicia sesión de nuevo.</div>`;
}

function setError(campo, msg) {
  document.getElementById("err-" + campo).textContent = msg || "";
  document.getElementById(campo).classList.toggle("invalid", !!msg);
}

document.getElementById("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $alerta.innerHTML = "";
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  let ok = true;
  setError("email", "");
  setError("password", "");
  if (!email) { setError("email", "El correo es obligatorio"); ok = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Ingresa un correo válido"); ok = false; }
  if (!password) { setError("password", "La contraseña es obligatoria"); ok = false; }
  if (!ok) return;

  const btn = document.getElementById("enviar");
  btn.disabled = true;
  btn.textContent = "Entrando…";
  try {
    const data = await Api.login({ email, password });
    if (!data || !data.token) throw new Error("Respuesta inesperada del servidor");
    Auth.save(data);
    const next = getParam("next");
    // Solo se aceptan redirecciones internas simples (evita redirección abierta).
    const destino = next && /^[\w-]+\.html(\?[\w=&%-]*)?$/.test(next) ? next : null;
    location.href = destino || (Auth.isAdmin() ? "admin.html" : "index.html");
  } catch (e) {
    $alerta.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
    btn.disabled = false;
    btn.textContent = "Entrar";
  }
});
