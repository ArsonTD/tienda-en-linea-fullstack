renderNav("");

if (Auth.isLoggedIn()) location.replace(Auth.isAdmin() ? "admin.html" : "index.html");

const $alerta = document.getElementById("alerta");

function setError(campo, msg) {
  document.getElementById("err-" + campo).textContent = msg || "";
  document.getElementById(campo).classList.toggle("invalid", !!msg);
}

document.getElementById("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $alerta.innerHTML = "";
  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const password2 = document.getElementById("password2").value;

  ["nombre", "email", "password", "password2"].forEach((c) => setError(c, ""));
  let ok = true;
  if (nombre.length < 2) { setError("nombre", "Escribe tu nombre (mínimo 2 caracteres)"); ok = false; }
  if (!email) { setError("email", "El correo es obligatorio"); ok = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Ingresa un correo válido"); ok = false; }
  if (password.length < 6) { setError("password", "La contraseña debe tener al menos 6 caracteres"); ok = false; }
  if (password2 !== password) { setError("password2", "Las contraseñas no coinciden"); ok = false; }
  if (!ok) return;

  const btn = document.getElementById("enviar");
  btn.disabled = true;
  btn.textContent = "Registrando…";
  try {
    // El rol nunca se envía desde el navegador: el backend asigna "cliente".
    await Api.registro({ nombre, email, password });
    // Inicio de sesión automático tras registrarse.
    const data = await Api.login({ email, password });
    Auth.save(data);
    location.href = "index.html";
  } catch (e) {
    $alerta.innerHTML = `<div class="alert alert-error">${esc(e.message)}</div>`;
    btn.disabled = false;
    btn.textContent = "Registrarme";
  }
});
