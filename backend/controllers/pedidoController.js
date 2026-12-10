const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

// Devuelve al inventario el stock que ya se había descontado
const devolverStock = (descontados) =>
  Promise.all(
    descontados.map(({ id, cantidad }) => Producto.updateOne({ _id: id }, { $inc: { stock: cantidad } }))
  );

// POST /pedidos  (cliente) — body: { items: [{ producto, cantidad }] }
// Los precios y el total se calculan con la base de datos, nunca con lo que envía el navegador.
const crear = async (req, res, next) => {
  try {
    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido debe tener al menos un producto' });
    }

    // 1. Validar cada item y juntar cantidades si el mismo producto viene repetido
    const cantidades = new Map();
    for (const item of items) {
      const id = item && item.producto;
      const cantidad = Number(item && item.cantidad);

      if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(404).json({ mensaje: 'Uno de los productos del carrito ya no existe' });
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'La cantidad de cada producto debe ser un número entero mayor que 0' });
      }
      cantidades.set(String(id), (cantidades.get(String(id)) || 0) + cantidad);
    }

    // 2. Buscar todos los productos en la base de datos
    const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } });
    const porId = new Map(productos.map((p) => [String(p._id), p]));

    // 3. Comprobar existencia y stock de TODOS antes de descontar nada
    for (const [id, cantidad] of cantidades) {
      const producto = porId.get(id);
      if (!producto) {
        return res.status(404).json({ mensaje: 'Uno de los productos del carrito ya no existe' });
      }
      if (producto.stock < cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${producto.nombre}": disponibles ${producto.stock}, solicitados ${cantidad}`,
        });
      }
    }

    // 4. Descontar stock de forma segura: solo si todavía alcanza en ese instante.
    //    Si otro pedido se llevó el stock mientras tanto, se devuelve lo ya descontado.
    const descontados = [];
    for (const [id, cantidad] of cantidades) {
      const actualizado = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } }
      );

      if (!actualizado) {
        await devolverStock(descontados);
        const actual = await Producto.findById(id);
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${porId.get(id).nombre}": disponibles ${actual ? actual.stock : 0}, solicitados ${cantidad}`,
        });
      }
      descontados.push({ id, cantidad });
    }

    // 5. Armar los items con nombre y precio copiados de la base de datos y calcular el total
    const itemsPedido = [...cantidades].map(([id, cantidad]) => {
      const producto = porId.get(id);
      return { producto: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad };
    });
    const total = itemsPedido.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

    // 6. Guardar el pedido (si fallara, se devuelve el stock)
    try {
      const pedido = await Pedido.create({
        usuario: req.usuario.id,
        items: itemsPedido,
        total: Math.round(total * 100) / 100,
      });
      res.status(201).json(pedido);
    } catch (error) {
      await devolverStock(descontados);
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

// GET /pedidos/mis-pedidos  (cliente) — filtra por el id del token, nunca por uno enviado por el navegador
const misPedidos = async (req, res, next) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
    res.json(pedidos);
  } catch (error) {
    next(error);
  }
};

// GET /pedidos  (admin) — todos los pedidos con el nombre y email del cliente
const listar = async (req, res, next) => {
  try {
    const pedidos = await Pedido.find().populate('usuario', 'nombre email').sort({ createdAt: -1 });
    res.json(pedidos);
  } catch (error) {
    next(error);
  }
};

// PUT /pedidos/:id/estado  (admin) — body: { estado }
const cambiarEstado = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body || {};

    if (!Pedido.ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: `Estado no válido. Usa uno de: ${Pedido.ESTADOS.join(', ')}` });
    }

    const pedido = mongoose.isObjectIdOrHexString(id) ? await Pedido.findById(id) : null;
    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }

    pedido.estado = estado;
    await pedido.save();
    await pedido.populate('usuario', 'nombre email');

    res.json(pedido);
  } catch (error) {
    next(error);
  }
};

module.exports = { crear, misPedidos, listar, cambiarEstado };
