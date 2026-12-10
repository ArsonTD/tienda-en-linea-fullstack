const jwt = require('jsonwebtoken');

// Verifica el header "Authorization: Bearer <token>".
// Si es válido deja los datos del token en req.usuario = { id, rol }; si no, responde 401.
const verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Acceso denegado: inicia sesión para continuar' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: payload.id, rol: payload.rol };
    next();
  } catch (error) {
    const mensaje =
      error.name === 'TokenExpiredError'
        ? 'Tu sesión expiró, inicia sesión de nuevo'
        : 'Token inválido, inicia sesión de nuevo';
    return res.status(401).json({ mensaje });
  }
};

// Se usa después de verificarToken. Responde 403 si el rol del token no está permitido.
// Ejemplo: router.get('/', verificarToken, permitirRoles('admin'), listar)
const permitirRoles = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' });
  }
  next();
};

module.exports = { verificarToken, permitirRoles };
