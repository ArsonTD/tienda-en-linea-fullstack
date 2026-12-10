const express = require('express');
const { listar, obtener, crear, actualizar, eliminar } = require('../controllers/productoController');
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');

const router = express.Router();

// Públicas
router.get('/', listar);
router.get('/:id', obtener);

// Solo admin. El token y el rol se revisan ANTES de multer, así nadie sin permiso sube archivos.
router.post('/', verificarToken, permitirRoles('admin'), upload.single('imagen'), crear);
router.put('/:id', verificarToken, permitirRoles('admin'), upload.single('imagen'), actualizar);
router.delete('/:id', verificarToken, permitirRoles('admin'), eliminar);

module.exports = router;
