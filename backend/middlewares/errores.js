const fs = require('fs');
const multer = require('multer');

const MENSAJES_MULTER = {
  LIMIT_FILE_SIZE: 'La imagen no puede pesar más de 2 MB',
  LIMIT_UNEXPECTED_FILE: 'La foto debe enviarse en el campo "imagen"',
};

// 404 para cualquier ruta que no exista
const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

// Manejador final: convierte cualquier error en { mensaje } con el código correcto.
// eslint-disable-next-line no-unused-vars
const manejadorErrores = (err, req, res, next) => {
  // Si la petición traía una foto y algo falló, se borra para no dejar archivos huérfanos
  if (req.file) fs.unlink(req.file.path, () => {});

  // Foto demasiado grande o enviada en otro campo
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ mensaje: MENSAJES_MULTER[err.code] || err.message });
  }

  // Cuerpo JSON mal formado
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Validaciones de Mongoose (campos obligatorios, precio > 0, stock entero, etc.)
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors).map((e) =>
      e.name === 'CastError' ? `El campo "${e.path}" tiene un valor no válido` : e.message
    );
    return res.status(400).json({ mensaje: mensajes.join('. ') });
  }

  // Id con formato inválido en una consulta
  if (err.name === 'CastError') {
    return res.status(404).json({ mensaje: 'Recurso no encontrado' });
  }

  // Clave única repetida (email ya registrado)
  if (err.code === 11000) {
    return res.status(409).json({ mensaje: 'El email ya está registrado' });
  }

  // Errores lanzados con un código propio (ej. formato de imagen no permitido)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ mensaje: err.message });
  }

  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
};

module.exports = { rutaNoEncontrada, manejadorErrores };
