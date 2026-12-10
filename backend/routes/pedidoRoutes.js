const express = require('express');
const { crear, misPedidos, listar, cambiarEstado } = require('../controllers/pedidoController');
const { verificarToken, permitirRoles } = require('../middlewares/auth');

const router = express.Router();

// Cliente
router.post('/', verificarToken, permitirRoles('cliente'), crear);
router.get('/mis-pedidos', verificarToken, permitirRoles('cliente'), misPedidos);

// Admin
router.get('/', verificarToken, permitirRoles('admin'), listar);
router.put('/:id/estado', verificarToken, permitirRoles('admin'), cambiarEstado);

module.exports = router;
