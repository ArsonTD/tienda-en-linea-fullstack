const express = require('express');
const { crear, misPedidos } = require('../controllers/pedidoController');
const { verificarToken, permitirRoles } = require('../middlewares/auth');

const router = express.Router();

// Cliente
router.post('/', verificarToken, permitirRoles('cliente'), crear);
router.get('/mis-pedidos', verificarToken, permitirRoles('cliente'), misPedidos);

module.exports = router;
