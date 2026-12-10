const fs = require('fs');
const path = require('path');
const multer = require('multer');

const CARPETA_UPLOADS = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(CARPETA_UPLOADS, { recursive: true });

// Formatos aceptados y la extensión con la que se guarda cada uno
const EXTENSIONES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CARPETA_UPLOADS),
  // Nombre único: marca de tiempo + extensión, por ejemplo "1718000000000.jpg"
  filename: (req, file, cb) => cb(null, Date.now() + EXTENSIONES[file.mimetype]),
});

const fileFilter = (req, file, cb) => {
  if (EXTENSIONES[file.mimetype]) return cb(null, true);
  const error = new Error('Formato de imagen no permitido: usa JPG, PNG o WEBP');
  error.status = 400;
  cb(error);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});

// Borra una foto guardada como "uploads/archivo.ext".
// Las fotos del seed viven en "uploads/seed/" y nunca se borran,
// así "npm run seed" siempre las encuentra.
const borrarImagen = (ruta) => {
  if (!ruta || path.posix.dirname(ruta) !== 'uploads') return;
  fs.unlink(path.join(CARPETA_UPLOADS, path.basename(ruta)), (error) => {
    if (error && error.code !== 'ENOENT') {
      console.error(`No se pudo borrar la imagen ${ruta}:`, error.message);
    }
  });
};

module.exports = { upload, borrarImagen };
